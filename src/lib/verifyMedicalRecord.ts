// Compare only values actually sent. IDs are managed by the server.
function sameValue(sent: unknown, saved: unknown, section: string, field: string): boolean {
  if (sent == null || (typeof sent === "string" && !sent.trim())) return saved == null || saved === "";
  if (saved == null) return false;
  if (section === "medical_record_data" && field === "age" && typeof sent === "string") {
    const age = sent.trim().match(/^([1-9][0-9]?|1[0-4][0-9]|150)(?:\s*años?)?$/i);
    if (age) return age[1] === String(saved);
  }
  if (typeof saved === "boolean") {
    if (sent === true || sent === 1 || sent === "1" || sent === "true") return saved;
    if (sent === false || sent === 0 || sent === "0" || sent === "false") return !saved;
    return false;
  }
  if (typeof saved === "number") {
    if (typeof sent === "number") return sent === saved;
    if (typeof sent !== "string") return false;
    let raw = sent.trim();
    if (section === "medical_record_clinical_exam") {
      const units: Record<string, string> = {talla: "cm", peso: "kg", saturacion: "%", imc: "", ta_min: "mmhg", ta_max: "mmhg"};
      const unit = units[field];
      if (unit && raw.toLowerCase().endsWith(unit)) raw = raw.slice(0, -unit.length).trim();
    }
    if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(raw)) return false;
    return Number(raw.replace(",", ".")) === saved;
  }
  return typeof sent === "string" && typeof saved === "string" && sent === saved;
}

export function medicalRecordMatches(sent: Record<string, unknown>, saved: Record<string, unknown>): boolean {
  for (const [section, fields] of Object.entries(sent)) {
    if (!section.startsWith("medical_record_") || !fields || typeof fields !== "object" || Array.isArray(fields)) continue;
    const persisted = saved[section];
    const row = persisted && typeof persisted === "object" && !Array.isArray(persisted) ? persisted as Record<string, unknown> : {};
    for (const [field, value] of Object.entries(fields)) {
      if (field === "id" || field === "medical_record_id") continue;
      if (!sameValue(value, row[field], section, field)) return false;
    }
  }
  return true;
}