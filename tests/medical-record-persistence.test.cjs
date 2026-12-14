const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const output = {};
const source = fs.readFileSync("src/lib/verifyMedicalRecord.ts", "utf8");
new Function("exports", ts.transpile(source, {module: ts.ModuleKind.CommonJS}))(output);
const matches = output.medicalRecordMatches;
test("all submitted sections, text, dates, numbers, boolean and empty values survive", () => {
  const input = {medical_record_data: {complete_name:"Prueba",dni:"12345",date_of_birthday:"01/02/1990",civil_status:"",age:"28 años",sons:0}, medical_record_clinical_exam:{peso:"80 kg",imc:"20,15"},medical_record_family_history:{diabetes:"false"}};
  const saved = {medical_record_data: {complete_name:"Prueba",dni:12345,date_of_birthday:"01/02/1990",civil_status:null,age:"28",sons:0}, medical_record_clinical_exam:{peso:80,imc:20.15},medical_record_family_history:{diabetes:false}};
  assert.equal(matches(input,saved),true);
  saved.medical_record_family_history.diabetes = true;
  assert.equal(matches(input,saved),false);
  saved.medical_record_family_history.diabetes = false;
  saved.medical_record_data.complete_name = null;
  assert.equal(matches(input,saved),false);
});
test("missing sections or changed nonblank text never confirm success", () => {
  assert.equal(matches({medical_record_habits:{drugs_type:"Prueba"}},{}),false);
  assert.equal(matches({medical_record_data:{complete_name:" texto "}}, {medical_record_data:{complete_name:"texto"}}),false);
  assert.equal(matches({medical_record_data:{dni:""}}, {medical_record_data:{dni:null}}),true);
});