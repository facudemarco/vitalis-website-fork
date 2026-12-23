import {expect, test, type Page} from "@playwright/test";
import {decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream} from "pdf-lib";

// The codes are bold parts of field prompts, never input values.
const expectedCodes = [
  "Apellido", "Nombre", "Doc", "Sexo", "Fechrevori", "CODPRESTA", "Adavehi",
  "FCDIAGCLIN", "FCDIAGCARD", "OPATFONDO", "OCAMPVIPAT", "ODIAGOFTAL", "ADIAGAUDIT",
  "FCPROFE", "FCMEDICO", "OPROFE", "OMEDICO", "APROFE", "AMEDICO", "FCDIAGESIS",
  "AUDICI", "NDIAGNEURO", "PPSICOPATO", "NPROFE", "NMEDICO", "PPROFE", "PPSIPROFE",
  "PMEDICO", "PPSIQUIATRA", "A", "N", "R", "DIRPROFE", "DIRMED", "DIASVIG",
  "MEDPROFE", "MEDLABO", "FECHREVMED", "ESTADOMED", "DESESTADO", "VISION",
];

const signatureImage = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==";

async function mockRecords(page: Page) {
  let recordData = {
    first_names: "Ana", last_name: "Pérez", dni: "12345678",
    company: "Empresa Ejemplo", birth_date: "1990-01-01", phone: "123",
    provider_code: "PRE123", review_date: "2026-12-23", sex: "F",
    final_opinion: "Apto", legacy_test_value: "Preservar", vehicle_adaptation: "2. Transmisión automática",
    final_clinical_signature: signatureImage, clinical_patient_signature: signatureImage,
  } as Record<string, string>;
  const original = {...recordData};

  await page.route("http://127.0.0.1:8000/**", async route => {
    const {pathname} = new URL(route.request().url());
    const method = route.request().method();
    const headers = {
      "access-control-allow-origin": "http://127.0.0.1:3107",
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,OPTIONS",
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
    else if (pathname === "/medical-records-psychophysical/record-a" && method === "PATCH") {
      const payload = route.request().postDataJSON();
      for (const key of Object.keys(payload.changes)) {
        if ((recordData[key] ?? null) !== payload.original_values[key] && recordData[key] !== payload.changes[key]) {
          return route.fulfill({status:409,headers,json:{detail:{fields:[key]}}});
        }
      }
      recordData = {...recordData, ...payload.changes};
      json = record();
    }
    await route.fulfill({status: 200, headers, json});
  });
  return {original, current: () => recordData, colleagueEdit: (key:string,value:string) => {recordData = {...recordData,[key]:value};}};
}

test("restores prompt codes, groups specialties, supports multi-select and reuses signatures", async ({page}) => {
  const records = await mockRecords(page);
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto("/system/medical-history-psychophysical/patient-a");
  await expect(page.getByRole("heading", {name: "Normativa de referencia"})).toBeVisible();
  await expect(page.getByText("(Ley 19.587 y 7.229) (Dcto. 658/96) (Res. SRT 37/2010)", {exact: true})).toHaveCount(0);
  await expect(page.getByText("Código Prestador", {exact:false}).first()).toBeVisible();
  await expect(page.locator("form").getByText("[CODPRESTA]", {exact:true})).toHaveCount(0);
  await expect(page.getByLabel(/Código Prestador/)).toHaveCount(0);
  await expect(page.getByText("PRE123", {exact:true})).toHaveCount(0);
  await expect(page.getByText("00269", {exact:true})).toBeVisible();
  await expect(page.getByLabel(/Fecha del examen/)).toHaveValue("2026-12-23");
  await expect(page.getByRole("combobox", {name: /^Sexo/})).toHaveValue("F");
  await expect(page.getByLabel(/^DNI \[/)).toHaveValue("12345678");

  const seen = new Set<string>();
  const collect = async () => {
    const bold = page.locator("strong:visible");
    for (const txt of await bold.allTextContents()) {
      const match = /^\[([A-Za-z0-9]+)\]$/.exec(txt.trim());
      if (match) seen.add(match[1]);
    }
  };
  await collect();
  await page.getByRole("button", {name:"1. Datos personales y del examen",exact:true}).click();
  await collect();
  const two = page.getByRole("checkbox",{name:"2. Transmisión automática"});
  const four = page.getByRole("checkbox",{name:"4. Acelerador para pie izquierdo"});
  const none = page.getByRole("checkbox",{name:"No requiere"});
  await expect(two).toBeChecked();
  await four.check();
  await expect(two).toBeChecked();
  await none.check();
  await expect(two).not.toBeChecked();
  await expect(four).not.toBeChecked();
  await two.check(); await four.check();
  await expect(none).not.toBeChecked();
  await expect(two).toBeChecked(); await expect(four).toBeChecked();

  await page.getByRole("button", {name:"2. Examen clínico y antecedentes",exact:true}).click();
  await collect();
  await page.getByRole("button", {name:"4. Estudios e informes",exact:true}).click();
  for(const title of ["Informe electrocardiograma (ECG)","Informe radiológico","Informe electroencefalograma (EEG)","Informe laboratorio","Test de sustancias","Estudios complementarios"]) {
    await expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible();
  }
  await page.getByRole("button", {name:"9. Evaluación final y resolución",exact:true}).click();
  for(const title of ["Examen clínico","Examen oftalmológico","Examen audiológico","Examen neurológico","Examen psicológico","Resolución definitiva"]) {
    await expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible();
  }
  await collect();
  expect([...seen].sort()).toEqual([...expectedCodes].sort());
  await expect(page.getByRole("combobox", {name:/^Dictamen final/})).toHaveValue("Apto");
  await expect(page.getByRole("heading",{name:"Profesional clínico",exact:true})).toHaveCount(1);
  await expect(page.getByRole("heading",{name:"Postulante",exact:true})).toHaveCount(1);
  await expect(page.getByAltText("Firma de Profesional clínico")).toBeVisible();
  await expect(page.getByAltText("Firma de Postulante")).toBeVisible();
  await page.getByLabel("Reutilizar firma para Profesional de EEG",{exact:true}).selectOption("clinical_signature");
  await expect(page.getByAltText("Firma de Profesional de EEG")).toBeVisible();

  records.colleagueEdit("final_weight", "73");
  await page.getByRole("button", {name: "Guardar", exact: true}).click();
  await expect(page.getByText("Borrador guardado.", {exact: true})).toBeVisible();
  expect(records.current()).toEqual({...records.original, final_weight:"73", eeg_signature:signatureImage,
    vehicle_adaptation: JSON.stringify(["2. Transmisión automática","4. Acelerador para pie izquierdo"])});
  await expect(page.getByLabel("Peso",{exact:true})).toHaveValue("73");

  await page.getByRole("button", {name: "Imprimir", exact: true}).first().click();
  const pdfLink = page.getByRole("link", {name: "Abrir impresión de la ficha psicofísica"});
  await expect(pdfLink).toBeVisible({timeout: 30_000});
  const pdfBytes = await pdfLink.evaluate(async el => Array.from(new Uint8Array(await (await fetch((el as HTMLAnchorElement).href)).arrayBuffer())));
  const originalBytes = await page.evaluate(async () => Array.from(new Uint8Array(await (await fetch("/forms/psychophysical-template.pdf")).arrayBuffer())));
  const pdf = await PDFDocument.load(Uint8Array.from(pdfBytes));
  const original = await PDFDocument.load(Uint8Array.from(originalBytes));
  expect(pdf.getPageCount()).toBeGreaterThanOrEqual(13);
  const contents = pdf.getPage(0).node.Contents();
  expect(contents).toBeInstanceOf(PDFArray);
  const streams = (contents as PDFArray).asArray().map(ref => pdf.context.lookup(ref))
    .filter((stream): stream is PDFRawStream => stream instanceof PDFRawStream);
  const operators = streams.map(stream => Buffer.from(decodePDFRawStream(stream).decode()).toString("latin1")).join("\n");
  expect(operators).toContain("<3030323639> Tj"); // 00269, including both leading zeros
  expect(operators).not.toContain("<505245313233> Tj"); // historical PRE123 must not print
  const imageCount = (doc:PDFDocument,index:number) => doc.getPage(index).node.Resources()?.lookupMaybe(PDFName.of("XObject"), PDFDict)?.keys().length || 0;
  // A single historical applicant signature is printed in each applicant slot.
  // The clinical signature is printed on pages 2 and 11; EEG reuses it on page 3.
  for (const pageIndex of [1,2,3,5,7,8,10,11,12]) {
    expect(imageCount(pdf,pageIndex)).toBeGreaterThan(imageCount(original,pageIndex));
  }
});

test("conflicting field save preserves the local input and does not overwrite the colleague", async ({page}) => {
  const records = await mockRecords(page);
  await page.goto("/system/medical-history-psychophysical/patient-a");
  await page.getByRole("button",{name:"9. Evaluación final y resolución",exact:true}).click();
  const weight = page.getByLabel("Peso",{exact:true});
  await weight.fill("75");
  records.colleagueEdit("final_weight","73");
  await page.getByRole("button",{name:"Guardar",exact:true}).click();
  await expect(page.getByRole("alert").filter({hasText:"Otro profesional modificó"})).toBeVisible();
  await expect(weight).toHaveValue("75");
  expect(records.current().final_weight).toBe("73");
});
