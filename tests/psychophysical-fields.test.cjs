const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const modulePath = path.join(__dirname, "../src/app/system/medical-history-psychophysical/fields.ts");
const compiled = ts.transpileModule(fs.readFileSync(modulePath, "utf8"), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const m = {exports:{}};
new Function("module", "exports", compiled)(m,m.exports);
const {psychophysicalSections, getSubsections, vehicleAdaptationSelection, toggleVehicleAdaptation, signatureGroups, resolveSignature, setGroupSignature} = m.exports;

test("specialty subsections include every existing field exactly once", () => {
  for (const index of [3,8]) {
    const section = psychophysicalSections[index];
    const actual = getSubsections(section).flatMap(s => s.fields.map(f => f.key));
    assert.deepEqual(actual.sort(), section.fields.map(f => f.key).sort());
    assert.equal(new Set(actual).size, actual.length);
  }
});

test("adaptation selections support the old single value and multiple numbers", () => {
  const two = "2. Transmisión automática";
  const four = "4. Acelerador para pie izquierdo";
  assert.deepEqual(vehicleAdaptationSelection(two), [two]);
  assert.deepEqual(vehicleAdaptationSelection("2,4"), [two,four]);
  assert.deepEqual(vehicleAdaptationSelection(toggleVehicleAdaptation(two,four)),[two,four]);
  assert.deepEqual(vehicleAdaptationSelection(toggleVehicleAdaptation("[\""+two+"\",\""+four+"\"]","No requiere")),["No requiere"]);
  assert.deepEqual(vehicleAdaptationSelection(toggleVehicleAdaptation("No requiere",two)),[two]);
});

test("signature reuse keeps distinct historical signatures and never guesses a missing signer", () => {
  const patient = signatureGroups.find(g => g.key === "patient_signature");
  const historical = {clinical_patient_signature:"signature-A", declaration_signature:"signature-B"};
  assert.equal(resolveSignature(historical,"clinical_patient_signature"),"signature-A");
  assert.equal(resolveSignature(historical,"declaration_signature"),"signature-B");
  assert.equal(resolveSignature(historical,"patient_signature"),"");
  assert.equal(resolveSignature({clinical_patient_signature:"signature-A"},"declaration_signature"),"signature-A");
  const unified = setGroupSignature(historical,patient,"signature-C");
  assert.ok(patient.slots.every(key => resolveSignature(unified,key) === "signature-C"));
  assert.equal(resolveSignature(unified,"clinical_signature"),"");
});
