"use client";

import {use, useEffect, useState} from "react";
import {ArrowLeft, Printer, Save, CheckCircle2, Plus} from "lucide-react";
import {useRouter} from "next/navigation";
import {dataService, type PsychotechnicalMedicalRecord} from "@/services/dataService";
import type {UserPatient} from "@/types";

type Field = {key: string; label: string; options?: string[]; multiline?: boolean};
type Section = {title: string; fields: Field[]};
const yesNo = ["Sí", "No"];
const options = (...values: string[]) => values;
const text = (key: string, label: string, multiline = false): Field => ({key, label, multiline});
const choice = (key: string, label: string, values = yesNo): Field => ({key, label, options: values});

const sections: Section[] = [
  {title: "1. Datos personales y del examen", fields: [
    text("provider_code", "Código de prestador"), text("review_date", "Fecha del examen"),
    text("company", "Empresa"), text("last_name", "Apellido"), text("first_names", "Nombres"),
    text("birth_date", "Fecha de nacimiento"), text("birth_place", "Lugar de nacimiento"),
    text("nationality", "Nacionalidad"), text("dni", "DNI"), choice("sex", "Sexo", options("M", "F", "X")),
    text("age", "Edad"), text("street", "Calle"), text("locality", "Localidad"),
    text("phone", "Teléfono"), text("email", "Correo electrónico"), text("children", "Hijos"),
    choice("education", "Estudios alcanzados", options("Primario", "Secundario", "Terciario", "Universitario")),
    text("tasks", "Tareas que realiza o realizará", true), choice("psychophysical_exam", "Examen psicofísico"),
    choice("vehicle_adaptation", "Adaptación vehicular", options(
      "No requiere", "1. Pomo o perilla en el volante", "2. Transmisión automática",
      "3. Palanca de embrague manual", "4. Acelerador para pie izquierdo",
      "5. Comandos manuales de acelerador y freno", "6. Adaptación o reubicación de pedales",
      "Otra / varias (detallar)",
    )),
    text("vehicle_adaptation_details", "Detalle de adaptación vehicular", true),
  ]},
  {title: "2. Examen clínico y antecedentes", fields: [
    choice("clinical_anamnesis", "Anamnesis clínica", options("Normal", "Alterada")),
    text("clinical_anamnesis_observations", "Observaciones de anamnesis", true),
    text("blood_pressure_max", "Presión arterial máxima"), text("blood_pressure_min", "Presión arterial mínima"),
    text("pulse", "Pulso"), text("oximetry", "Oximetría (%)"), text("weight", "Peso (kg)"),
    text("height", "Talla (cm)"), text("bmi", "IMC"),
    choice("smoking", "Tabaquismo"), choice("alcohol", "Alcohol"), choice("drugs", "Drogas"),
    text("medications", "Medicamentos"), text("malformations", "Malformaciones"),
    choice("father_alive", "¿Vive el padre?"), choice("mother_alive", "¿Vive la madre?"),
    choice("siblings_alive", "¿Viven los hermanos?"), text("family_observations", "Observaciones familiares", true),
    text("head_neck_positive", "Cabeza y cuello: datos positivos", true),
    text("neck_circumference", "Perímetro del cuello (cm)"),
    choice("mallampati", "Mallampati", options("1", "2", "3", "4")),
    text("respiratory_positive", "Aparato respiratorio: datos positivos", true),
    text("cardiovascular_positive", "Aparato cardiovascular: datos positivos", true),
    choice("varicose_veins", "Várices"), text("cardiology_diagnosis", "Diagnóstico cardiológico", true),
    text("gastrointestinal_positive", "Aparato gastrointestinal: datos positivos", true),
    text("abdomen", "Abdomen"), text("abdominal_perimeter", "Perímetro abdominal (cm)"),
    choice("hernias", "Hernias"), choice("eventrations", "Eventraciones"),
    text("upper_limbs", "Miembros superiores"), text("lower_limbs", "Miembros inferiores"),
    text("spine", "Columna vertebral"), text("auditory_positive", "Aparato auditivo: datos positivos", true),
    text("nervous_system_positive", "Sistema nervioso: datos positivos", true),
  ]},
  {title: "3. Trastornos del sueño y evaluación clínica", fields: [
    choice("sleep_snoring", "Ronquido"), choice("sleep_smoking", "Tabaquismo"),
    choice("sleep_hypertension", "Hipertensión arterial"), choice("sleep_obesity", "Obesidad tipo II o superior"),
    choice("sleep_short_neck", "Cuello corto"), choice("sleep_mallampati", "Mallampati 3 o 4"),
    choice("sleep_stop_bang", "Cuestionario STOP-BANG"),
    choice("stop_bang_snoring", "¿Ronca fuertemente?"), choice("stop_bang_tired", "¿Se siente cansado durante el día?"),
    choice("stop_bang_observed", "¿Le observaron pausas o ahogos al dormir?"),
    choice("stop_bang_pressure", "¿Tiene tratamiento para presión alta?"),
    choice("stop_bang_bmi", "¿IMC mayor a 35?"), choice("stop_bang_age", "¿Tiene más de 50 años?"),
    choice("stop_bang_neck", "¿Tiene circunferencia de cuello grande?"),
    choice("stop_bang_gender", "¿Sexo masculino?"),
    choice("sleep_risk", "Valoración de riesgo", options("Alto riesgo de SAHOS", "Bajo riesgo de SAHOS")),
    choice("clinical_result", "Resultado de evaluación clínica", options("Apto", "Retenido", "No apto")),
    text("systemic_pathology", "Patología sistémica", true),
    text("clinical_pathology", "Patología clínica", true),
    text("clinical_professional_name", "Nombre y apellido del profesional"),
  ]},
  {title: "4. Estudios e informes", fields: [
    choice("ecg_result", "Electrocardiograma (ECG)", options("Normal", "Anormal")),
    text("ecg_date", "Fecha del ECG"), text("ecg_report", "Informe ECG", true),
    text("ecg_observations", "Observaciones ECG", true),
    choice("chest_xray_result", "Radiografía de tórax", options("Normal", "Anormal")),
    text("chest_xray_date", "Fecha de radiografía"), text("chest_xray_report", "Informe radiológico", true),
    choice("other_xray_result", "Otras radiografías", options("Normal", "Anormal")),
    text("other_xray_report", "Informe de otras radiografías", true),
    choice("eeg_result", "Electroencefalograma (EEG)", options("Normal", "Anormal")),
    text("eeg_date", "Fecha del EEG"), text("eeg_report", "Informe EEG", true),
    choice("laboratory_result", "Laboratorio", options("Normal", "Alterado")),
    text("laboratory_date", "Fecha de laboratorio"),
    choice("substance_test_result", "Test de sustancias", options("Normal", "Alterado")),
    text("substance_test_date", "Fecha del test de sustancias"),
    text("laboratory_observations", "Observaciones de laboratorio", true),
    choice("thc", "THC - Marihuana"), choice("cocaine", "COC - Cocaína"),
    choice("benzodiazepines", "BZP - Benzodiacepinas"), choice("amphetamines", "A - Anfetaminas"),
    choice("barbiturates", "B - Barbitúricos"),
    choice("polysomnography", "Polisomnografía", options("Normal", "Anormal")),
    text("polysomnography_observations", "Observaciones de polisomnografía", true),
    choice("echocardiogram", "Ecocardiograma con FEY", options("Normal", "Anormal")),
    text("echocardiogram_observations", "Observaciones del ecocardiograma", true),
    text("other_studies_1", "Otros estudios e informes 1", true),
    text("other_studies_2", "Otros estudios e informes 2", true),
  ]},
  {title: "5. Oftalmología", fields: [
    choice("eye_doctor_2y", "¿Consultó un oftalmólogo en los últimos 2 años?"),
    choice("eye_disease", "¿Tiene o tuvo alguna enfermedad visual?"),
    choice("eye_treatment", "¿Realiza tratamiento para la vista?"),
    choice("eye_surgery", "¿Fue operado/a de la vista?"),
    text("eye_surgery_details", "¿De qué y cuándo?", true),
    choice("glasses", "¿Usa anteojos o lentes de contacto?"),
    choice("eye_medication", "¿Toma medicamentos para la vista?"),
    text("eye_medication_details", "Detalle de medicamentos", true),
    text("visual_acuity_left_uncorrected", "Agudeza visual OI sin corrección"),
    text("visual_acuity_right_uncorrected", "Agudeza visual OD sin corrección"),
    text("visual_acuity_binocular", "Agudeza visual binocular"),
    text("visual_acuity_left_corrected", "Agudeza visual OI con corrección"),
    text("visual_acuity_right_corrected", "Agudeza visual OD con corrección"),
    text("visual_correction", "Corrección / visión"),
    choice("monocular_vision", "Visión monocular"), choice("anisometropia", "Anisometropía"),
    text("night_vision", "Visión nocturna (%)"), text("twilight_vision", "Visión crepuscular (%)"),
    choice("strabismus", "Movimientos oculares extrínsecos (estrabismo)"),
    choice("anisocoria", "Movimientos oculares intrínsecos (anisocoria)"),
    text("glare_recovery", "Deslumbramiento: tiempo de readaptación (segundos)"),
    choice("visual_field_od", "Campo visual OD", options("Normal", "Patológico")),
    choice("visual_field_oi", "Campo visual OI", options("Normal", "Patológico")),
    text("visual_field_pathology", "Patología de campo visual", true),
    choice("biomicroscopy_conjunctiva", "BMC - Conjuntivas", options("Normal", "Patológico", "No realizada")),
    choice("biomicroscopy_cornea", "BMC - Córneas", options("Normal", "Patológico", "No realizada")),
    choice("biomicroscopy_lens", "BMC - Cristalino", options("Normal", "Patológico", "No realizada")),
    choice("ocular_tension_od", "Tensión ocular OD", options("Normal", "Patológico", "No realizado")),
    choice("ocular_tension_oi", "Tensión ocular OI", options("Normal", "Patológico", "No realizado")),
    choice("fundus_od", "Fondo de ojo OD", options("Normal", "Patológico", "No realizado")),
    choice("fundus_oi", "Fondo de ojo OI", options("Normal", "Patológico", "No realizado")),
    choice("pupil_dilation", "Dilatación"), choice("ishi_hara", "Ishi Hara", options("Normal", "Discromatopsia", "No realizado")),
    choice("trcs", "T.R.C.S.", options("Normal", "Anormal", "No realizado")),
    choice("farnsworth", "Farnsworth", options("Normal", "Anormal", "No realizado")),
    text("ophthalmology_clinical_data", "Datos clínicos", true),
    text("ophthalmology_studies", "Estudios complementarios solicitados", true),
    text("ophthalmology_diagnosis", "Diagnóstico oftalmológico", true),
    choice("ophthalmology_final_result", "Dictamen final oftalmológico", options("Apto", "Retenido", "No apto")),
  ]},
  {title: "6. Fonoaudiología", fields: [
    choice("hearing_difficulty", "¿Presenta dificultades para oír?"),
    choice("ear_disease", "¿Tiene o tuvo enfermedades del oído?"),
    choice("hearing_treatment", "¿Realiza tratamiento para los oídos?"),
    choice("vertigo", "¿Presenta o presentó vértigos o mareos?"),
    choice("hearing_aid", "¿Usa audífonos o implante coclear?"),
    choice("ear_surgery", "¿Fue operado/a de los oídos?"),
    text("ear_surgery_details", "¿De qué y cuándo?", true),
    choice("audio_medication", "¿Toma medicamentos?"), text("audio_medication_details", "Detalle de medicamentos", true),
    choice("hearing_acuity_left", "Agudeza auditiva OI"), choice("hearing_acuity_right", "Agudeza auditiva OD"),
    choice("acoustic_trauma_left", "Trauma acústico OI"), choice("acoustic_trauma_right", "Trauma acústico OD"),
    choice("tinnitus_left", "Acúfenos OI"), choice("tinnitus_right", "Acúfenos OD"),
    choice("tympanic_perforation", "Perforación timpánica"), choice("suppuration", "Supuración"),
    choice("earwax_plug", "Tapón de cera"),
    choice("audiometry_result", "Audiometría", options("Normal", "Anormal")),
    text("audiometry_date", "Fecha de audiometría"),
    choice("logo_audiometry_result", "Logoaudiometría", options("Normal", "Anormal")),
    text("logo_audiometry_date", "Fecha de logoaudiometría"),
    text("hearing_diagnosis", "Diagnóstico auditivo / observaciones", true),
    choice("hearing_result", "Resultado de evaluación", options("Apto", "Retenido", "No apto")),
    text("hearing_criteria", "Criterio y códigos", true),
  ]},
  {title: "7. Entrevista psicológica", fields: [
    text("psych_interview_name", "Apellido y nombre"), text("psych_interview_dni", "DNI"),
    text("psych_interview_age", "Edad"), text("psych_interview_nationality", "Nacionalidad"),
    text("psych_interview_marital_status", "Estado civil"), text("psych_interview_children", "Hijos"),
    text("psych_interview_household", "Grupo conviviente"),
    choice("education_primary", "Estudios primarios", options("Incompleto", "Completo", "En curso")),
    choice("education_secondary", "Estudios secundarios", options("Incompleto", "Completo", "En curso")),
    choice("education_tertiary", "Estudios terciarios", options("Incompleto", "Completo", "En curso")),
    choice("education_university", "Estudios universitarios", options("Incompleto", "Completo", "En curso")),
    choice("interview_father_alive", "¿Vive el padre?"), choice("interview_mother_alive", "¿Vive la madre?"),
    choice("interview_siblings_alive", "¿Viven los hermanos?"),
    text("psych_diseases", "Enfermedades", true), text("psych_operations", "Operaciones", true),
    text("psych_treatments", "Tratamientos psicológicos / psiquiátricos e internaciones", true),
    text("psych_medication", "Medicación", true),
    choice("psych_alcohol", "Alcohol"), choice("psych_smoking", "Tabaquismo"),
    choice("psych_drugs", "Drogas"), choice("psych_coca_leaves", "Hojas de coca"),
    text("psych_habits_quantity", "Cantidad / frecuencia de hábitos", true),
    text("free_time", "Tiempo libre / actividades", true), text("employment_history", "Empleos: estabilidad y cambios", true),
    text("driving_seniority", "Antigüedad en la conducción"),
    choice("traffic_accidents", "Accidentes de tránsito"), choice("criminal_cases", "Antecedentes penales / causas"),
    text("psych_interview_assessment", "Apreciaciones cualitativas y observaciones psicológicas", true),
  ]},
  {title: "8. Informe psicológico", fields: [
    choice("appearance", "Adecuada presentación / aspecto físico"),
    choice("interview_attitude", "Actitud durante la entrevista", options("Colaborador", "Agresivo", "Seductor", "Desconfiado", "Ansioso")),
    choice("indicator_visuomotor", "Indicadores de fallas en coordinación visomotora"),
    choice("indicator_anxiety", "Indicadores de ansiedad"), choice("indicator_aggression", "Indicadores de agresividad"),
    choice("indicator_impulsivity", "Indicadores de impulsividad"), choice("indicator_emotional_tension", "Tensión emocional"),
    choice("indicator_emotional_lability", "Labilidad emocional"), choice("indicator_ego_lability", "Labilidad yoica"),
    choice("indicator_addictive_personality", "Personalidad adictiva"),
    choice("reality_criterion", "Adecuado criterio de realidad"),
    choice("thought_course", "Curso y contenido del pensamiento normal"),
    choice("attention", "Atención dentro de parámetros esperables"),
    choice("concentration", "Concentración dentro de parámetros esperables"),
    choice("intelligence", "Inteligencia dentro de parámetros esperables"),
    text("toulouse_test", "Test de Toulouse: atención, concentración, aciertos y errores", true),
    text("raven_test", "Test de Raven: puntaje directo, PC y rango", true),
    text("bender_test", "Test de Bender: indicadores"),
    text("desiderative_questionnaire", "Cuestionario desiderativo", true),
    text("rain_person_test", "Persona bajo la lluvia: defensas y estructura", true),
    text("other_psych_tests", "Otros tests", true), text("psych_report_observations", "Observaciones", true),
    choice("psychological_conclusion", "Conclusión psicológica", options("Apto", "Retenido", "No apto")),
  ]},
  {title: "9. Evaluación final y resolución", fields: [
    text("final_weight", "Peso"), text("final_height", "Talla"), text("final_bmi", "IMC"),
    text("final_systolic", "TA máxima"), text("final_diastolic", "TA mínima"), text("final_oximetry", "Oximetría"),
    choice("final_cardiovascular", "Aparato cardiovascular", options("Normal", "Anormal")),
    choice("final_respiratory", "Aparato respiratorio", options("Normal", "Anormal")),
    choice("final_osteoarticular", "Aparato osteoarticular", options("Normal", "Anormal")),
    choice("final_gastrointestinal", "Aparato gastrointestinal", options("Normal", "Anormal")),
    choice("final_genitourinary", "Aparato genitourinario", options("Normal", "Anormal")),
    choice("final_ecg", "ECG", options("Normal", "Anormal")), choice("final_hematocrit", "Hematocrito", options("Normal", "Anormal")),
    choice("final_esr", "Eritrosedimentación", options("Normal", "Anormal")),
    choice("final_glucose", "Glucemia", options("Normal", "Anormal")), choice("final_uremia", "Uremia", options("Normal", "Anormal")),
    choice("final_clinical_diagnosis", "Diagnóstico clínico", options("Apto", "No apto")),
    choice("final_cardiology_diagnosis", "Diagnóstico cardiológico", options("Apto", "No apto")),
    choice("final_systemic_diagnosis", "Diagnóstico de enfermedades sistémicas", options("Apto", "No apto")),
    text("final_eye_acuity_left", "Agudeza visual OI"), text("final_eye_pressure_left", "Tensión ocular OI (mmHg)"),
    text("final_eye_acuity_right", "Agudeza visual OD"), text("final_eye_pressure_right", "Tensión ocular OD (mmHg)"),
    choice("final_eye_correction", "Corrección visual"), choice("final_strabismus", "Estrabismo"),
    choice("final_color_vision", "Visión cromática", options("Normal", "Alterada")),
    choice("final_night_vision", "Visión nocturna", options("Normal", "Alterada")),
    choice("final_fundus", "Fondo de ojo", options("Normal", "Alterado")),
    text("final_fundus_pathology", "Patología de fondo de ojo", true),
    choice("final_visual_field", "Campo visual", options("Normal", "Alterado")),
    text("final_visual_field_pathology", "Patología de campo visual", true),
    choice("final_ophthalmology", "Diagnóstico oftalmológico", options("Apto", "No apto")),
    choice("final_hearing_loss_left", "Hipoacusia OI"), choice("final_hearing_loss_right", "Hipoacusia OD"),
    choice("final_acoustic_trauma", "Trauma acústico"), choice("final_tinnitus", "Zumbidos"),
    choice("final_logo_audiometry", "Logoaudiometría", options("Normal", "Alterada")),
    choice("final_audiometry", "Audiometría", options("Normal", "Alterada")),
    choice("final_hearing_aids", "Uso de audífonos", options("No informa / no usa", "Usa audífonos")),
    choice("final_audiology", "Diagnóstico auditivo", options("Apto", "No apto")),
    choice("final_neurological_signs", "Alteraciones semiológicas"),
    choice("final_sensitivity", "Sensibilidad", options("Normal", "Alterada")),
    choice("final_motricity", "Motricidad", options("Normal", "Alterada")),
    choice("final_eeg", "EEG", options("Normal", "Alterado")),
    choice("final_neurology", "Diagnóstico neurológico", options("Apto", "No apto")),
    text("final_psych_attention", "Atención y concentración: ST atención / ST concentración", true),
    text("final_psych_scores", "Aciertos, errores y omisiones", true),
    text("final_psychomotor", "Coordinación visomotora"), text("final_psych_intelligence", "Inteligencia PC y rango"),
    text("final_other_tests", "Otros tests"), choice("final_psychology", "Diagnóstico psicológico", options("Apto", "No apto")),
    text("medical_opinion_date", "Fecha del dictamen médico"),
    choice("final_opinion", "Dictamen final", options("Apto", "No apto", "Retenido")),
    text("final_status_description", "Descripción del estado", true),
    choice("vision_correction_final", "Corrección visual final", options("Lentes de contacto", "Anteojos", "Lentes y anteojos", "No usa nada")),
    text("clinical_diagnosis", "Diagnóstico clínico", true), text("psychological_report", "Diagnóstico o informe psicológico", true),
    text("other_diagnoses", "Otros diagnósticos", true), text("limitation_days", "Días de limitación"),
    text("validity_days", "Días de vigencia"),
  ]},
  {title: "10. Declaración jurada", fields: [
    choice("ddjj_glasses", "¿Usa anteojos o lentes de contacto?"), choice("ddjj_color_confusion", "¿Confunde colores?"),
    choice("ddjj_deafness", "¿Padece sordera?"), choice("ddjj_mobility", "¿Disminución de fuerza o movilidad?"),
    choice("ddjj_tremors", "¿Tiene temblores?"), text("ddjj_tremors_since", "Desde cuándo"),
    choice("ddjj_seizures", "¿Padece convulsiones?"), text("ddjj_seizures_since", "Desde cuándo"),
    choice("ddjj_fainting", "¿Tiene desmayos?"), choice("ddjj_memory", "¿Olvida las cosas con facilidad?"),
    choice("ddjj_accidents", "¿Tuvo accidentes de tránsito?"), text("ddjj_accident_count", "Cantidad de accidentes"),
    choice("ddjj_fatal_accidents", "¿Hubo personas fallecidas?"), text("ddjj_fatal_accident_count", "Cantidad"),
    choice("ddjj_judicial_disqualification", "¿Fue inhabilitado judicialmente?"),
    choice("ddjj_not_fit", "¿Fue declarado no apto?"), text("ddjj_not_fit_reason", "Motivo"),
    choice("ddjj_heart_disease", "¿Padece enfermedades del corazón?"), choice("ddjj_palpitations", "¿Tiene palpitaciones?"),
    choice("ddjj_arrhythmia", "¿Tiene arritmias?"), choice("ddjj_hypertension", "¿Tiene hipertensión arterial?"),
    choice("ddjj_diabetes", "¿Tiene diabetes?"), text("ddjj_regular_medication", "Medicamentos que toma regularmente", true),
    choice("ddjj_psych_treatment", "¿Realizó tratamiento psicológico o psiquiátrico?"),
    text("ddjj_psych_treatment_since", "Desde cuándo"),
    choice("ddjj_sleep_meds", "¿Toma pastillas para nervios, dormir o depresión?"),
    choice("ddjj_worries", "¿Tiene una situación laboral o familiar que le preocupe?"),
    choice("ddjj_alcohol", "¿Consume alcohol más de 3 veces por semana?"),
    choice("ddjj_smoking", "¿Fuma?"), text("ddjj_smoking_quantity", "Cuánto fuma por día"),
    choice("ddjj_drugs", "¿Consume drogas?"), text("ddjj_drugs_details", "Cuáles"),
    choice("ddjj_health_declaration", "¿Quiere declarar algo más sobre su salud?"),
    choice("ddjj_medical_leave", "¿Está en uso de licencia médica?"),
    choice("ddjj_coca_leaves", "¿Tiene hábito de coqueo?"),
    text("ddjj_additional_declaration", "Observaciones / declaración adicional", true),
  ]},
];

type Props = {params: Promise<{id: string}>};
export default function PsychophysicalMedicalHistoryPage({params}: Props) {
  const patientId = use(params).id;
  const router = useRouter();
  const [patient, setPatient] = useState<UserPatient | null>(null);
  const [records, setRecords] = useState<PsychotechnicalMedicalRecord[]>([]);
  const [activeId, setActiveId] = useState("");
  const [data, setData] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"draft" | "completed">("draft");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [patientData, rows] = await Promise.all([
        dataService.getPatientById(patientId),
        dataService.getPsychotechnicalMedicalRecords(patientId),
      ]);
      setPatient(patientData);
      setRecords(rows);
      const selected = rows[0];
      if (selected) {
        setActiveId(selected.id);
        setData(selected.record_data || {});
        setStatus(selected.status);
      } else {
        setActiveId("");
        setData({});
        setStatus("draft");
      }
    } catch (e: unknown) {
      const code = (e as {response?: {status?: number}})?.response?.status;
      setError(code === 403
        ? "Esta ficha es de uso interno y solo está disponible para el personal de Vitalis autorizado."
        : "No se pudo cargar la ficha psicofísica. Verificá tu acceso e intentá nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [patientId]);

  const selectRecord = (recordId: string) => {
    const selected = records.find((record) => record.id === recordId);
    if (!selected) return;
    setActiveId(selected.id);
    setData(selected.record_data || {});
    setStatus(selected.status);
    setNotice("");
    setError("");
  };

  const createRecord = async () => {
    setSaving(true); setError(""); setNotice("");
    try {
      const created = await dataService.createPsychotechnicalMedicalRecord(patientId, {});
      const next = [created, ...records];
      setRecords(next); setActiveId(created.id); setData(created.record_data || {}); setStatus(created.status);
      setNotice("Se creó un borrador de la ficha psicofísica.");
    } catch (e: unknown) {
      const code = (e as {response?: {status?: number}})?.response?.status;
      setError(code === 403 ? "No tenés permisos para crear esta ficha." : "No se pudo crear la ficha psicofísica.");
    } finally { setSaving(false); }
  };

  const save = async (nextStatus: "draft" | "completed") => {
    if (!activeId) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const updated = await dataService.updatePsychotechnicalMedicalRecord(activeId, data, nextStatus);
      setRecords((current) => current.map((record) => record.id === activeId ? updated : record));
      setStatus(updated.status);
      setNotice(nextStatus === "completed" ? "Ficha psicofísica marcada como completada." : "Borrador guardado.");
    } catch (e: unknown) {
      const code = (e as {response?: {status?: number}})?.response?.status;
      setError(code === 403 ? "No tenés permisos para modificar esta ficha." : "No se pudo guardar la ficha psicofísica. Los datos siguen en pantalla.");
    } finally { setSaving(false); }
  };

  if (loading) return <main className="p-8 text-center">Cargando ficha psicofísica…</main>;
  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <style>{`
        @page { size: A4; margin: 12mm; }
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .print-hidden { display: none !important; }
          .print-section { break-inside: avoid-page; border: 1px solid #777 !important; box-shadow: none !important; }
          .print-field { border: 0 !important; border-bottom: 1px solid #999 !important; border-radius: 0 !important; background: transparent !important; padding-left: 0 !important; padding-right: 0 !important; }
          .print-title { color: #000 !important; }
        }
      `}</style>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <button className="print-hidden inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:underline" onClick={() => router.back()}>
          <ArrowLeft size={18}/> Volver
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="print-title text-xl font-bold text-[#225887]">Ficha de examen psicofísico</h1>
          {patient && <p className="text-sm text-slate-600">{patient.first_name} {patient.last_name} · DNI {patient.dni || "—"}</p>}
        </div>
      </header>

      {error && <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      <section className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="psychophysical-record" className="text-sm font-medium">Ficha:</label>
          <select id="psychophysical-record" className="rounded-md border px-3 py-2 text-sm" value={activeId} onChange={(event) => selectRecord(event.target.value)}>
            {!records.length && <option value="">Sin fichas</option>}
            {records.map((record) => <option key={record.id} value={record.id}>
              {new Date(record.created_at).toLocaleDateString("es-AR")} · {record.status === "completed" ? "Completada" : "Borrador"}
            </option>)}
          </select>
          <span className={status === "completed" ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800" : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"}>
            {status === "completed" ? "Completada" : "Borrador"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} onClick={() => void createRecord()} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50">
            <Plus size={16}/> Nueva ficha
          </button>
          <button type="button" disabled={!activeId || saving} onClick={() => void save("draft")} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50">
            <Save size={16}/> Guardar borrador
          </button>
          <button type="button" disabled={!activeId || saving} onClick={() => void save("completed")} className="inline-flex items-center gap-2 rounded-md bg-[#2e8b57] px-3 py-2 text-sm font-semibold text-white hover:bg-[#26764a] disabled:opacity-50">
            <CheckCircle2 size={16}/> Completar
          </button>
          <button type="button" disabled={!activeId} onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md bg-[#225887] px-3 py-2 text-sm font-semibold text-white hover:bg-[#19456a] disabled:opacity-50">
            <Printer size={16}/> Imprimir
          </button>
        </div>
      </section>

      {!activeId ? (
        <section className="print-hidden rounded-lg border bg-white p-8 text-center">
          <h2 className="font-semibold">Todavía no hay una ficha psicofísica para este paciente</h2>
          <p className="mt-2 text-sm text-slate-600">Creá una ficha para cargar los datos del examen.</p>
          <button type="button" disabled={saving} onClick={() => void createRecord()} className="mt-4 rounded-md bg-[#225887] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Crear ficha</button>
        </section>
      ) : sections.map((section) => (
        <section key={section.title} className="print-section rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="mb-4 border-b border-slate-200 pb-2 text-lg font-semibold text-[#225887]">{section.title}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {section.fields.map((field) => (
              <label key={field.key} className={field.multiline ? "text-sm md:col-span-2" : "text-sm"}>
                <span className="mb-1 block font-medium text-slate-700">{field.label}</span>
                {field.options ? (
                  <select className="print-field w-full rounded-md border border-slate-300 bg-white px-3 py-2" value={data[field.key] || ""} onChange={(event) => setData((current) => ({...current, [field.key]: event.target.value}))}>
                    <option value="">Seleccionar</option>
                    {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : field.multiline ? (
                  <textarea className="print-field min-h-20 w-full rounded-md border border-slate-300 px-3 py-2" value={data[field.key] || ""} onChange={(event) => setData((current) => ({...current, [field.key]: event.target.value}))} />
                ) : (
                  <input className="print-field w-full rounded-md border border-slate-300 px-3 py-2" type={field.key.endsWith("_date") ? "date" : "text"} value={data[field.key] || ""} onChange={(event) => setData((current) => ({...current, [field.key]: event.target.value}))} />
                )}
              </label>
            ))}
          </div>
          {section.title.includes("evaluación") || section.title.includes("evaluación final") ? (
            <div className="mt-8 grid grid-cols-2 gap-10 text-center text-sm">
              <div className="border-t border-slate-500 pt-2">Firma del profesional / sello y matrícula</div>
              <div className="border-t border-slate-500 pt-2">Firma del postulante / aclaración / DNI</div>
            </div>
          ) : null}
        </section>
      ))}
    </main>
  );
}
