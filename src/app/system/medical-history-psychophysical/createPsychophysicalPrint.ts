import {PDFDocument, StandardFonts, rgb, type PDFFont} from "pdf-lib";

import positions from "./print-positions.json";
import {psychophysicalSections, signatureSlots} from "./fields";

type Position = {p: number; x?: number; y: number; w?: number; points?: number[][]};
const locations: Record<string, Position> = positions;
const fields = psychophysicalSections.flatMap(section => section.fields);
const signaturePositions: Record<string, [number, number, number, number, number]> = {
  clinical_signature: [2, 85, 755, 180, 62],
  clinical_patient_signature: [2, 395, 755, 150, 60],
  complementary_director_signature: [4, 95, 640, 425, 38],
  director_patient_signature: [4, 65, 742, 130, 34],
  ophthalmology_patient_signature: [6, 65, 245, 130, 33],
  audiology_patient_signature: [8, 65, 405, 130, 33],
  psychology_patient_signature: [9, 95, 745, 165, 58],
  psychology_interview_signature: [9, 365, 745, 155, 58],
  declaration_signature: [13, 65, 445, 130, 30],
  ecg_signature: [3, 95, 235, 425, 40],
  radiology_signature: [3, 95, 515, 425, 40],
  eeg_signature: [3, 95, 727, 425, 40],
  ophthalmology_signature: [6, 95, 145, 425, 40],
  audiology_signature: [8, 95, 305, 425, 40],
  psychologist_signature: [10, 195, 680, 225, 35],
  final_clinical_signature: [11, 95, 360, 425, 38],
  final_ophthalmology_signature: [11, 95, 568, 425, 38],
  final_audiology_signature: [11, 95, 754, 425, 38],
  final_neurology_signature: [12, 95, 174, 425, 38],
  final_psychology_signature: [12, 95, 367, 425, 38],
  director_signature: [12, 95, 627, 425, 38],
  laboral_signature: [12, 95, 699, 425, 38],
  patient_signature: [12, 65, 770, 130, 38],
};
const safeText = (s: string) => s.replace(/[\r\n\t]/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/[^\x20-\x7E\xA0-\xFF]/g, "-");
function writeText(page: ReturnType<PDFDocument["getPages"]>[number], font: PDFFont, value: string, x: number, y: number, width: number) {
  let text = safeText(value);
  const size = Math.min(8, Math.max(5, 8 * width / Math.max(width, font.widthOfTextAtSize(text, 8))));
  while (text.length && font.widthOfTextAtSize(text, size) > width) text = text.slice(0, -1);
  const box = page.getCropBox();
  page.drawText(text, {x: box.x + x, y: box.y + box.height - y, size, font, color: rgb(0, 0, 0)});
}

export async function createPsychophysicalPrint(data: Record<string, string>): Promise<Blob> {
  const response = await fetch("/forms/psychophysical-template.pdf");
  if (!response.ok) throw new Error("No se pudo cargar la plantilla de impresión.");
  const doc = await PDFDocument.load(await response.arrayBuffer());
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const supplementary: [string, string][] = [];
  for (const field of fields) {
    const value = data[field.key];
    if (!value) continue;
    const pos = locations[field.key];
    if (!pos) { supplementary.push([field.label, value]); continue; }
    const page = pages[pos.p - 1];
    if (!page) continue;
    if (field.key === "review_date" && pos.p === 1) {
      const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (iso) {
        writeText(page, font, iso[3], 362, 418, 17);
        writeText(page, font, iso[2], 397, 418, 17);
        writeText(page, font, iso[1], 424, 418, 30);
      } else {
        writeText(page, font, value, 354, 418, 98);
      }
    } else if (pos.points && field.options) {
      const options = field.options;
      const aliases: Record<string, string> = {"Alterada": "Anormal", "Alterado": "Anormal", "Patológico": "Anormal"};
      let index = options.findIndex(option => option.toLocaleLowerCase() === value.toLocaleLowerCase());
      if (index < 0 && value === "Si") index = 0;
      if (index < 0 && aliases[value]) index = options.indexOf(aliases[value]);
      if (index < 0 || !pos.points[index]) {
        if (field.key === "vehicle_adaptation") {
          const numbers = value.match(/[1-6]/g);
          if (numbers) writeText(page, font, numbers.join(","), 220, 623, 300);
          else supplementary.push([field.label, value]);
        } else supplementary.push([field.label, value]);
        continue;
      }
      const [x,y] = pos.points[index];
      const box = page.getCropBox(), h = box.y + box.height, left = box.x + x;
      page.drawLine({start: {x: left-3, y: h-y-3}, end: {x: left+3, y: h-y+3}, thickness: 1, color: rgb(0,0,0)});
      page.drawLine({start: {x: left-3, y: h-y+3}, end: {x: left+3, y: h-y-3}, thickness: 1, color: rgb(0,0,0)});
    } else if (pos.x !== undefined && pos.w) {
      const clean = safeText(value);
      if (font.widthOfTextAtSize(clean, 5) > pos.w || clean !== value.replace(/[\r\n\t]/g, " ")) {
        supplementary.push([field.label, value]);
        continue;
      }
      writeText(page, font, value, pos.x, pos.y, pos.w);
    }
  }
  // Preserve values from earlier versions of the form when a field was replaced.
  const known = new Set([...fields.map(field => field.key), ...signatureSlots.map(slot => slot.key)]);
  const legacyLabels: Record<string, string> = {
    ocular_tension_od: "Tensión ocular OD", ocular_tension_oi: "Tensión ocular OI",
    fundus_od: "Fondo de ojo OD", fundus_oi: "Fondo de ojo OI",
  };
  for (const [key, value] of Object.entries(data)) {
    if (!known.has(key) && value && legacyLabels[key]) supplementary.push([legacyLabels[key], value]);
  }
  for (const {key, label} of signatureSlots) {
    const image = data[key], pos = signaturePositions[key];
    if (!image) continue;
    if (!pos) {
      const textPositions: Record<string, [number, number, number, number]> = {
        declaration_name: [13, 247, 478, 120], declaration_dni: [13, 424, 478, 120],
        applicant_name: [12, 247, 815, 120], applicant_dni: [12, 424, 815, 120],
      };
      const t = textPositions[key];
      if (t) writeText(pages[t[0]-1], font, image, t[1], t[2], t[3]);
      continue;
    }
    try {
      const embedded = image.startsWith("data:image/png") ? await doc.embedPng(image) : await doc.embedJpg(image);
      const [p,x,y,w,h] = pos;
      const scale = Math.min(w / embedded.width, h / embedded.height);
      const box = pages[p-1].getCropBox();
      pages[p-1].drawImage(embedded, {x: box.x+x+(w-embedded.width*scale)/2, y: box.y+box.height-y-embedded.height*scale, width: embedded.width*scale, height: embedded.height*scale});
    } catch { throw new Error("No se pudo incluir una firma: " + label); }
  }
  if (supplementary.length) {
    let page = doc.addPage([613.276, 859.89]); let y = 55;
    writeText(page, font, "Datos complementarios", 42, y, 500); y += 24;
    for (const [label, value] of supplementary) {
      const chunks = safeText(label + ": " + value).match(/.{1,105}(?:\s|$)|.{1,105}/g) || [];
      for (const chunk of chunks) {
        if (y > 820) { page = doc.addPage([613.276, 859.89]); y = 45; }
        writeText(page, font, chunk, 42, y, 525); y += 13;
      }
      y += 6;
    }
  }
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], {type: "application/pdf"});
}

