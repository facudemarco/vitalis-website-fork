import {expect, test, type Page} from "@playwright/test";
import {PDFDocument} from "pdf-lib";

// Markers in the reference PDF are examples, not visible labels.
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

test("emphasizes actual template labels, hides example codes, preserves values and prints", async ({page}) => {
  const records = await mockRecords(page);
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto("/system/medical-history-psychophysical/patient-a");
  await expect(page.getByRole("heading", {name: "Normativa de referencia"})).toBeVisible();
  await expect(page.getByText("(Ley 19.587 y 7.229) (Dcto. 658/96) (Res. SRT 37/2010)", {exact: true})).toHaveCount(0);

  const provider = page.getByLabel("Código de prestador", {exact: true});
  await expect(provider).toHaveValue("PRE123");
  await expect(page.getByLabel("Fecha del examen", {exact: true})).toHaveValue("2026-12-23");
  await expect(page.getByRole("combobox", {name: "Sexo", exact: true})).toHaveValue("F");

  const checkBold = async (label: string) => {
    const item = page.locator("strong:visible").and(page.getByText(label, {exact: true})).first();
    await expect(item).toBeVisible();
    await expect(item).toHaveCSS("font-weight", "700");
  };
  for (const label of ["Código de prestador", "Fecha del examen", "Apellido", "Nombres", "DNI", "Sexo"]) {
    await checkBold(label);
  }
  await expect(page.locator("strong").and(page.getByText("Empresa", {exact: true}))).toHaveCount(0);

  const sections: [string, string[]][] = [
    ["1. Datos personales y del examen", ["Adaptación vehicular"]],
    ["2. Examen clínico y antecedentes", ["Diagnóstico cardiológico"]],
    ["9. Evaluación final y resolución", [
      "Diagnóstico clínico", "Detalle diagnóstico clínico",
      "Diagnóstico cardiológico", "Detalle diagnóstico cardiológico",
      "Diagnóstico de enfermedades sistémicas", "Detalle de enfermedades sistémicas",
      "Patología de fondo de ojo", "Patología de campo visual",
      "Diagnóstico oftalmológico", "Detalle diagnóstico oftalmológico",
      "Uso de audífonos", "Diagnóstico auditivo", "Detalle diagnóstico auditivo",
      "Diagnóstico neurológico", "Detalle diagnóstico neurológico",
      "Diagnóstico psicológico", "Detalle diagnóstico psicológico",
      "Fecha del dictamen médico", "Dictamen final", "Descripción del estado",
      "Corrección visual final", "Días de vigencia",
    ]],
  ];
  for (const [title, labels] of sections) {
    await page.getByRole("button", {name: title, exact: true}).click();
    for (const label of labels) await checkBold(label);
    if (title.startsWith("1.")) {
      await expect(page.locator("strong").and(page.getByText("Lugar de nacimiento", {exact: true}))).toHaveCount(0);
    }
  }
  for (const label of ["Firma profesional", "Sello y matrícula", "Psicólogo", "Psiquiatra",
    "Sello y matrícula (psicólogo)", "Sello y matrícula (psiquiatra)", "Firma director médico", "Firma médico laboral"]) {
    await checkBold(label);
  }
  for (const label of ["Firma y sello del profesional clínico", "Firma y sello del oftalmólogo",
    "Firma y sello del audiólogo", "Firma y sello del neurólogo", "Firma y sello del psicólogo / psiquiatra",
    "Firma y sello del director médico", "Firma y sello del médico laboral"]) {
    await expect(page.getByRole("heading", {name: label, exact: true}).last()).toHaveCSS("font-weight", "700");
  }
  const form = page.locator("form");
  for (const code of expectedCodes) {
    await expect(form.getByText(`[${code}]`, {exact: false})).toHaveCount(0);
  }
  await expect(form.getByText("FCDIAGCARD", {exact: false})).toHaveCount(0);
  await expect(page.getByRole("combobox", {name: "Dictamen final", exact: true})).toHaveValue("Apto");
  await expect(page.getByRole("combobox", {name: "Dictamen final", exact: true})).toHaveCSS("font-weight", "700");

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
