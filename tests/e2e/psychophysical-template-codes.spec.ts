import {expect, test, type Page} from "@playwright/test";
import {PDFDocument} from "pdf-lib";

// Exact bold bracketed codes checked against the 13-page Vitalis template.
const expectedCodes = [
  "Apellido", "Nombre", "Doc", "Sexo", "Fechrevori", "CODPRESTA", "Adavehi",
  "FCDIAGCLIN", "FCDIAGCARD", "OPATFONDO", "OCAMPVIPAT", "ODIAGOFTAL", "ADIAGAUDIT",
  "FCPROFE", "FCMEDICO", "OPROFE", "OMEDICO", "APROFE", "AMEDICO", "FCDIAGESIS",
  "AUDICI", "NDIAGNEURO", "PPSICOPATO", "NPROFE", "NMEDICO", "PPROFE", "PPSIPROFE",
  "PMEDICO", "PPSIQUIATRA", "A", "N", "R", "DIRPROFE", "DIRMED", "DIASVIG",
  "MEDPROFE", "MEDLABO", "FECHREVMED", "ESTADOMED", "DESESTADO", "VISION",
];

async function mockRecords(page: Page) {
  let recordData = {
    first_names: "Ana", last_name: "Pérez", dni: "12345678",
    company: "Empresa Ejemplo", birth_date: "1990-01-01", phone: "123",
    provider_code: "PRE123", review_date: "2026-12-23", sex: "F",
    final_opinion: "Apto", legacy_test_value: "Preservar",
  } as Record<string, string>;
  const original = {...recordData};

  await page.route("http://127.0.0.1:8000/**", async route => {
    const {pathname} = new URL(route.request().url());
    const method = route.request().method();
    const headers = {
      "access-control-allow-origin": "http://127.0.0.1:3107",
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
    };
    if (method === "OPTIONS") return route.fulfill({status: 204, headers});
    let json: unknown = {};
    const record = () => ({
      id: "record-a", patient_id: "patient-a", record_data: recordData, status: "draft",
      created_at: "2026-12-23T12:00:00Z", updated_at: "2026-12-23T12:00:00Z",
    });
    if (pathname === "/verify-token") json = {valid: true};
    else if (pathname === "/me") json = {
      user: {id: "test-secretary", first_name: "Test", last_name: "Vitalis", role: "secretary", is_active: true},
      profile: {},
    };
    else if (pathname === "/patients/patient-a") json = {
      id: "patient-a", first_name: "Ana", last_name: "Pérez", dni: "12345678",
      date_of_birth: "1990-01-01", phone: "123", company_name: "Empresa Ejemplo",
    };
    else if (pathname === "/medical-records-psychophysical/patient/patient-a") json = [record()];
    else if (pathname === "/medical-records-psychophysical/record-a" && method === "PUT") {
      recordData = route.request().postDataJSON().record_data;
      json = record();
    }
    await route.fulfill({status: 200, headers, json});
  });
  return {original, current: () => recordData};
}

test("shows every template code in bold, preserves record values and prints the template", async ({page}) => {
  const records = await mockRecords(page);
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto("/system/medical-history-psychophysical/patient-a");
  await expect(page.getByRole("heading", {name: "Normativa de referencia"})).toBeVisible();
  await expect(page.getByText("(Ley 19.587 y 7.229) (Dcto. 658/96) (Res. SRT 37/2010)", {exact: true})).toHaveCount(0);

  const provider = page.getByLabel(/Código de prestador \[CODPRESTA\]/);
  await expect(provider).toHaveValue("PRE123");
  await expect(page.getByLabel(/Fecha del examen \[Fechrevori\]/)).toHaveValue("2026-12-23");
  await expect(page.getByLabel(/Sexo \[Sexo\]/)).toHaveValue("F");

  const seen = new Set<string>();
  const collect = async () => {
    const codes = await page.locator("strong:visible").allTextContents();
    for (const text of codes) {
      const match = /^\[([A-Za-z0-9]+)\]$/.exec(text.trim());
      if (match) seen.add(match[1]);
    }
  };
  await collect();
  for (const [title, code] of [
    ["1. Datos personales y del examen", "Adavehi"],
    ["2. Examen clínico y antecedentes", "FCDIAGCARD"],
    ["9. Evaluación final y resolución", "ESTADOMED"],
  ]) {
    await page.getByRole("button", {name: title, exact: true}).click();
    await expect(page.locator("strong:visible").filter({hasText: `[${code}]`}).first()).toBeVisible();
    await collect();
  }
  expect([...seen].sort()).toEqual([...expectedCodes].sort());
  await expect(page.getByText("[provider_code]", {exact: true})).toHaveCount(0);

  await provider.fill("PRE456");
  await page.getByRole("button", {name: "Guardar", exact: true}).click();
  await expect(page.getByText("Borrador guardado.", {exact: true})).toBeVisible();
  expect(records.current()).toEqual({...records.original, provider_code: "PRE456"});

  await page.getByRole("button", {name: "Imprimir", exact: true}).first().click();
  const pdfLink = page.getByRole("link", {name: "Abrir impresión de la ficha psicofísica"});
  await expect(pdfLink).toBeVisible({timeout: 30_000});
  const pdfBytes = await pdfLink.evaluate(async el => {
    const url = (el as HTMLAnchorElement).href;
    return Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()));
  });
  const pdf = await PDFDocument.load(Uint8Array.from(pdfBytes));
  expect(pdf.getPageCount()).toBeGreaterThanOrEqual(13);
});
