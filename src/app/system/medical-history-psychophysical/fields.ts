// Institutional identifier; preserve leading zeros and do not read from patient data.
export const VITALIS_PROVIDER_CODE = "00269";

export type Field = {
  key: string;
  label: string;
  options?: string[];
  multiline?: boolean;
};
export type Section = { title: string; fields: Field[] };
const yesNo = ["Sí", "No"];
const options = (...values: string[]) => values;
const text = (key: string, label: string, multiline = false): Field => ({
  key,
  label,
  multiline,
});
const choice = (key: string, label: string, values = yesNo): Field => ({
  key,
  label,
  options: values,
});

export const psychophysicalSections: Section[] = [
  {
    title: "1. Datos personales y del examen",
    fields: [
      text("provider_code", "Código Prestador"),
      text("review_date", "Fecha del examen"),
      text("company", "Empresa"),
      text("last_name", "Apellido"),
      text("first_names", "Nombres"),
      text("birth_date", "Fecha de nacimiento"),
      text("birth_place", "Lugar de nacimiento"),
      text("nationality", "Nacionalidad"),
      text("dni", "DNI"),
      choice("sex", "Sexo", options("M", "F", "X")),
      text("age", "Edad"),
      text("street", "Calle"),
      text("locality", "Localidad"),
      text("phone", "Teléfono"),
      text("email", "Correo electrónico"),
      text("children", "Hijos"),
      choice(
        "education",
        "Estudios alcanzados",
        options("Primario", "Secundario", "Terciario", "Universitario"),
      ),
      text("tasks", "Tareas que realiza o realizará", true),
      choice("psychophysical_exam", "Examen psicofísico"),
      choice(
        "vehicle_adaptation",
        "Adaptación vehicular",
        options(
          "No requiere",
          "1. Pomo o perilla en el volante",
          "2. Transmisión automática",
          "3. Palanca de embrague manual",
          "4. Acelerador para pie izquierdo",
          "5. Comandos manuales de acelerador y freno",
          "6. Adaptación o reubicación de pedales",
          "Otra / varias (detallar)",
        ),
      ),
      text(
        "vehicle_adaptation_details",
        "Detalle de adaptación vehicular",
        true,
      ),
    ],
  },
  {
    title: "2. Examen clínico y antecedentes",
    fields: [
      choice(
        "clinical_anamnesis",
        "Anamnesis clínica",
        options("Normal", "Alterada"),
      ),
      text(
        "clinical_anamnesis_observations",
        "Observaciones de anamnesis",
        true,
      ),
      text("blood_pressure_max", "Presión arterial máxima"),
      text("blood_pressure_min", "Presión arterial mínima"),
      text("pulse", "Pulso"),
      text("peripheral_pulse", "Pulso periférico"),
      text("oximetry", "Oximetría (%)"),
      text("weight", "Peso (kg)"),
      text("height", "Talla (cm)"),
      text("bmi", "IMC"),
      choice("smoking", "Tabaquismo"),
      choice("alcohol", "Alcohol"),
      choice("drugs", "Drogas"),
      text("medications", "Medicamentos"),
      text("malformations", "Malformaciones"),
      choice("father_alive", "¿Vive el padre?"),
      choice("mother_alive", "¿Vive la madre?"),
      choice("siblings_alive", "¿Viven los hermanos?"),
      text("family_observations", "Observaciones familiares", true),
      text("head_neck_positive", "Cabeza y cuello: datos positivos", true),
      text("neck_circumference", "Perímetro del cuello (cm)"),
      choice("mallampati", "Mallampati", options("1", "2", "3", "4")),
      text(
        "respiratory_positive",
        "Aparato respiratorio: datos positivos",
        true,
      ),
      text(
        "cardiovascular_positive",
        "Aparato cardiovascular: datos positivos",
        true,
      ),
      choice("varicose_veins", "Várices"),
      text("cardiology_diagnosis", "Diagnóstico cardiológico", true),
      text(
        "gastrointestinal_positive",
        "Aparato gastrointestinal: datos positivos",
        true,
      ),
      text("abdomen", "Abdomen"),
      text("abdominal_perimeter", "Perímetro abdominal (cm)"),
      choice("hernias", "Hernias"),
      choice("eventrations", "Eventraciones"),
      text("upper_limbs", "Miembros superiores"),
      text("lower_limbs", "Miembros inferiores"),
      text("spine", "Columna vertebral"),
      text("auditory_positive", "Aparato auditivo: datos positivos", true),
      text(
        "nervous_system_positive",
        "Sistema nervioso: datos positivos",
        true,
      ),
    ],
  },
  {
    title: "3. Trastornos del sueño y evaluación clínica",
    fields: [
      choice("sleep_snoring", "Ronquido"),
      choice("sleep_smoking", "Tabaquismo"),
      choice("sleep_hypertension", "Hipertensión arterial"),
      choice("sleep_obesity", "Obesidad tipo II o superior"),
      choice("sleep_short_neck", "Cuello corto"),
      choice("sleep_mallampati", "Mallampati 3 o 4"),
      choice("sleep_stop_bang", "Cuestionario STOP-BANG"),
      choice("stop_bang_snoring", "¿Ronca fuertemente?"),
      choice("stop_bang_tired", "¿Se siente cansado durante el día?"),
      choice("stop_bang_observed", "¿Le observaron pausas o ahogos al dormir?"),
      choice("stop_bang_pressure", "¿Tiene tratamiento para presión alta?"),
      choice("stop_bang_bmi", "¿IMC mayor a 35?"),
      choice("stop_bang_age", "¿Tiene más de 50 años?"),
      choice("stop_bang_neck", "¿Tiene circunferencia de cuello grande?"),
      choice("stop_bang_neck_male", "Cuello en hombres: 43 cm o más"),
      choice("stop_bang_neck_female", "Cuello en mujeres: 41 cm o más"),
      choice("stop_bang_gender", "¿Sexo masculino?"),
      choice(
        "sleep_risk",
        "Valoración de riesgo",
        options("Alto riesgo de SAHOS", "Bajo riesgo de SAHOS"),
      ),
      choice(
        "clinical_result",
        "Resultado de evaluación clínica",
        options("Apto", "Retenido", "No apto"),
      ),
      text("systemic_pathology", "Patología sistémica", true),
      text("clinical_pathology", "Patología clínica", true),
      text("clinical_professional_name", "Nombre y apellido del profesional"),
    ],
  },
  {
    title: "4. Estudios e informes",
    fields: [
      choice(
        "ecg_result",
        "Electrocardiograma (ECG)",
        options("Normal", "Anormal"),
      ),
      text("ecg_date", "Fecha del ECG"),
      text("ecg_report", "Informe ECG", true),
      text("ecg_observations", "Observaciones ECG", true),
      choice(
        "chest_xray_result",
        "Radiografía de tórax",
        options("Normal", "Anormal"),
      ),
      text("chest_xray_date", "Fecha de radiografía"),
      text("chest_xray_report", "Informe radiológico", true),
      choice(
        "other_xray_result",
        "Otras radiografías",
        options("Normal", "Anormal"),
      ),
      text("other_xray_report", "Informe de otras radiografías", true),
      choice(
        "eeg_result",
        "Electroencefalograma (EEG)",
        options("Normal", "Anormal"),
      ),
      text("eeg_date", "Fecha del EEG"),
      text("eeg_report", "Informe EEG", true),
      choice("laboratory_result", "Laboratorio", options("Normal", "Alterado")),
      text("laboratory_date", "Fecha de laboratorio"),
      choice(
        "substance_test_result",
        "Test de sustancias",
        options("Normal", "Alterado"),
      ),
      text("substance_test_date", "Fecha del test de sustancias"),
      text("laboratory_observations", "Observaciones de laboratorio", true),
      text("other_xray_date", "Fecha de otras radiografías"),
      text("chest_xray_observations", "Observaciones radiológicas", true),
      text("eeg_observations", "Observaciones EEG", true),
      text("laboratory_report", "Informe de laboratorio", true),
      text("substance_test_report", "Informe del test de sustancias", true),
      choice("thc", "THC - Marihuana", options("Sí", "No", "Retest")),
      choice("cocaine", "COC - Cocaína", options("Sí", "No", "Retest")),
      choice("benzodiazepines", "BZP - Benzodiacepinas", options("Sí", "No", "Retest")),
      choice("amphetamines", "A - Anfetaminas", options("Sí", "No", "Retest")),
      choice("barbiturates", "B - Barbitúricos", options("Sí", "No", "Retest")),
      choice(
        "polysomnography",
        "Polisomnografía",
        options("Normal", "Anormal"),
      ),
      text(
        "polysomnography_observations",
        "Observaciones de polisomnografía",
        true,
      ),
      choice(
        "echocardiogram",
        "Ecocardiograma con FEY",
        options("Normal", "Anormal"),
      ),
      text(
        "echocardiogram_observations",
        "Observaciones del ecocardiograma",
        true,
      ),
      text("other_studies_1", "Otros estudios e informes 1", true),
      text("other_studies_2", "Otros estudios e informes 2", true),
    ],
  },
  {
    title: "5. Oftalmología",
    fields: [
      choice(
        "eye_doctor_2y",
        "¿Consultó un oftalmólogo en los últimos 2 años?",
      ),
      choice("eye_disease", "¿Tiene o tuvo alguna enfermedad visual?"),
      choice("eye_treatment", "¿Realiza tratamiento para la vista?"),
      choice("eye_surgery", "¿Fue operado/a de la vista?"),
      text("eye_surgery_details", "¿De qué y cuándo?", true),
      choice("glasses", "¿Usa anteojos o lentes de contacto?"),
      choice("eye_medication", "¿Toma medicamentos para la vista?"),
      text("eye_medication_details", "Detalle de medicamentos", true),
      text(
        "visual_acuity_left_uncorrected",
        "Agudeza visual OI sin corrección",
      ),
      text(
        "visual_acuity_right_uncorrected",
        "Agudeza visual OD sin corrección",
      ),
      text("visual_acuity_binocular", "Agudeza visual binocular"),
      text("visual_acuity_left_corrected", "Agudeza visual OI con corrección"),
      text("visual_acuity_right_corrected", "Agudeza visual OD con corrección"),
      text("visual_correction", "Corrección / visión"),
      choice("monocular_vision", "Visión monocular"),
      choice("anisometropia", "Anisometropía"),
      text("night_vision", "Visión nocturna (%)"),
      text("twilight_vision", "Visión crepuscular (%)"),
      choice("strabismus", "Movimientos oculares extrínsecos (estrabismo)"),
      choice("anisocoria", "Movimientos oculares intrínsecos (anisocoria)"),
      text(
        "glare_recovery",
        "Deslumbramiento: tiempo de readaptación (segundos)",
      ),
      choice(
        "visual_field_od",
        "Campo visual OD",
        options("Normal", "Patológico"),
      ),
      choice(
        "visual_field_oi",
        "Campo visual OI",
        options("Normal", "Patológico"),
      ),
      text("visual_field_pathology", "Patología de campo visual", true),
      choice("biomicroscopy_result", "Biomicroscopia", options("Normal", "Patológico", "No realizado")),
      text("biomicroscopy_anterior", "Biomicroscopia - Cámara anterior"),
      choice("ocular_tension", "Tensión ocular", options("Normal", "Patológico", "No realizado")),
      choice("fundus", "Fondo de ojo", options("Normal", "Alterado", "No realizado")),
      text("biomicroscopy_conjunctiva", "Conjuntivas"),
      text("biomicroscopy_cornea", "Córneas"),
      text("biomicroscopy_lens", "Cristalino"),
      choice("pupil_dilation", "Dilatación"),
      choice(
        "ishi_hara",
        "Ishi Hara",
        options("Normal", "Discromatopsia", "No realizado"),
      ),
      choice("trcs", "T.R.C.S.", options("Normal", "Anormal", "No realizado")),
      choice(
        "farnsworth",
        "Farnsworth",
        options("Normal", "Anormal", "No realizado"),
      ),
      text("ophthalmology_clinical_data", "Datos clínicos", true),
      text(
        "ophthalmology_studies",
        "Estudios complementarios solicitados",
        true,
      ),
      text("ophthalmology_diagnosis", "Diagnóstico oftalmológico", true),
      choice(
        "ophthalmology_final_result",
        "Dictamen final oftalmológico",
        options("Apto", "Retenido", "No apto"),
      ),
    ],
  },
  {
    title: "6. Fonoaudiología",
    fields: [
      choice("hearing_difficulty", "¿Presenta dificultades para oír?"),
      choice("ear_disease", "¿Tiene o tuvo enfermedades del oído?"),
      choice("hearing_treatment", "¿Realiza tratamiento para los oídos?"),
      choice("vertigo", "¿Presenta o presentó vértigos o mareos?"),
      choice("hearing_aid", "¿Usa audífonos o implante coclear?"),
      choice("ear_surgery", "¿Fue operado/a de los oídos?"),
      text("ear_surgery_details", "¿De qué y cuándo?", true),
      choice("audio_medication", "¿Toma medicamentos?"),
      text("audio_medication_details", "Detalle de medicamentos", true),
      choice("hearing_acuity_left", "Agudeza auditiva OI"),
      choice("hearing_acuity_right", "Agudeza auditiva OD"),
      choice("acoustic_trauma_left", "Trauma acústico OI"),
      choice("acoustic_trauma_right", "Trauma acústico OD"),
      choice("tinnitus_left", "Acúfenos OI"),
      choice("tinnitus_right", "Acúfenos OD"),
      choice("tympanic_perforation", "Perforación timpánica"),
      choice("suppuration", "Supuración"),
      choice("earwax_plug", "Tapón de cera"),
      choice("audiometry_result", "Audiometría", options("Normal", "Anormal")),
      text("audiometry_date", "Fecha de audiometría"),
      choice(
        "logo_audiometry_result",
        "Logoaudiometría",
        options("Normal", "Anormal"),
      ),
      text("logo_audiometry_date", "Fecha de logoaudiometría"),
      choice("hearing_loss_left", "Hipoacusia OI"),
      choice("hearing_loss_right", "Hipoacusia OD"),
      choice("hearing_loss_type_left", "Tipo de hipoacusia OI", options("Conductiva", "Perceptiva", "Mixta")),
      choice("hearing_loss_type_right", "Tipo de hipoacusia OD", options("Conductiva", "Perceptiva", "Mixta")),
      choice("hearing_loss_laterality", "Lateralidad", options("Unilateral", "Bilateral")),
      choice("hearing_loss_degree", "Grado", options("Leve", "Moderada", "Severa", "Profunda")),
      text("hearing_diagnosis", "Diagnóstico auditivo / observaciones", true),
      choice(
        "hearing_result",
        "Resultado de evaluación",
        options("Apto", "Retenido", "No apto"),
      ),
      text("hearing_criteria", "Criterio y códigos", true),
    ],
  },
  {
    title: "7. Entrevista psicológica",
    fields: [
      text("psych_interview_name", "Apellido y nombre"),
      text("psych_interview_dni", "DNI"),
      text("psych_interview_age", "Edad"),
      text("psych_interview_nationality", "Nacionalidad"),
      text("psych_interview_marital_status", "Estado civil"),
      text("psych_interview_children", "Hijos"),
      text("psych_interview_household", "Grupo conviviente"),
      choice(
        "education_primary",
        "Estudios primarios",
        options("Incompleto", "Completo", "En curso"),
      ),
      choice(
        "education_secondary",
        "Estudios secundarios",
        options("Incompleto", "Completo", "En curso"),
      ),
      choice(
        "education_tertiary",
        "Estudios terciarios",
        options("Incompleto", "Completo", "En curso"),
      ),
      choice(
        "education_university",
        "Estudios universitarios",
        options("Incompleto", "Completo", "En curso"),
      ),
      choice("interview_father_alive", "¿Vive el padre?"),
      choice("interview_mother_alive", "¿Vive la madre?"),
      choice("interview_siblings_alive", "¿Viven los hermanos?"),
      text("psych_diseases", "Enfermedades", true),
      text("psych_operations", "Operaciones", true),
      text(
        "psych_treatments",
        "Tratamientos psicológicos / psiquiátricos e internaciones",
        true,
      ),
      text("psych_medication", "Medicación", true),
      choice("psych_alcohol", "Alcohol"),
      choice("psych_smoking", "Tabaquismo"),
      choice("psych_drugs", "Drogas"),
      choice("psych_coca_leaves", "Hojas de coca"),
      text("psych_habits_quantity", "Cantidad / frecuencia de hábitos", true),
      text("psych_alcohol_quantity", "Cantidad de alcohol"),
      text("psych_smoking_quantity", "Cantidad de tabaco"),
      text("psych_drugs_quantity", "Cantidad de drogas"),
      text("psych_coca_quantity", "Cantidad de hojas de coca"),
      text("free_time", "Tiempo libre / actividades", true),
      text("employment_history", "Empleos: estabilidad y cambios", true),
      text("driving_seniority", "Antigüedad en la conducción"),
      choice("traffic_accidents", "Accidentes de tránsito"),
      choice("criminal_cases", "Antecedentes penales / causas"),
      text(
        "psych_interview_assessment",
        "Apreciaciones cualitativas y observaciones psicológicas",
        true,
      ),
    ],
  },
  {
    title: "8. Informe psicológico",
    fields: [
      choice("appearance", "Adecuada presentación / aspecto físico"),
      choice(
        "interview_attitude",
        "Actitud durante la entrevista",
        options(
          "Colaborador",
          "Agresivo",
          "Seductor",
          "Desconfiado",
          "Ansioso",
        ),
      ),
      choice(
        "indicator_visuomotor",
        "Indicadores de fallas en coordinación visomotora",
      ),
      choice("indicator_anxiety", "Indicadores de ansiedad"),
      choice("indicator_aggression", "Indicadores de agresividad"),
      choice("indicator_impulsivity", "Indicadores de impulsividad"),
      choice("indicator_emotional_tension", "Tensión emocional"),
      choice("indicator_emotional_lability", "Labilidad emocional"),
      choice("indicator_ego_lability", "Labilidad yoica"),
      choice("indicator_addictive_personality", "Personalidad adictiva"),
      choice("reality_criterion", "Adecuado criterio de realidad"),
      choice("thought_course", "Curso y contenido del pensamiento normal"),
      choice("attention", "Atención dentro de parámetros esperables"),
      choice("concentration", "Concentración dentro de parámetros esperables"),
      choice("intelligence", "Inteligencia dentro de parámetros esperables"),
      text(
        "toulouse_test",
        "Test de Toulouse: atención, concentración, aciertos y errores",
        true,
      ),
      text("raven_test", "Test de Raven: puntaje directo, PC y rango", true),
      text("toulouse_attention", "Toulouse: ST atención"),
      text("toulouse_concentration", "Toulouse: ST concentración"),
      text("toulouse_correct", "Toulouse: aciertos"),
      text("toulouse_errors", "Toulouse: errores"),
      text("raven_score", "Raven: puntaje directo"),
      text("raven_pc", "Raven: PC"),
      text("raven_range", "Raven: rango"),
      text("bender_test", "Test de Bender: indicadores"),
      text("desiderative_questionnaire", "Cuestionario desiderativo", true),
      text(
        "rain_person_test",
        "Persona bajo la lluvia: defensas y estructura",
        true,
      ),
      text("other_psych_tests", "Otros tests", true),
      text("psych_report_observations", "Observaciones", true),
      choice(
        "psychological_conclusion",
        "Conclusión psicológica",
        options("Apto", "Retenido", "No apto"),
      ),
    ],
  },
  {
    title: "9. Evaluación final y resolución",
    fields: [
      text("final_weight", "Peso"),
      text("final_height", "Talla"),
      text("final_bmi", "IMC"),
      text("final_systolic", "TA máxima"),
      text("final_diastolic", "TA mínima"),
      text("final_oximetry", "Oximetría"),
      choice(
        "final_cardiovascular",
        "Aparato cardiovascular",
        options("Normal", "Anormal"),
      ),
      choice(
        "final_respiratory",
        "Aparato respiratorio",
        options("Normal", "Anormal"),
      ),
      choice(
        "final_osteoarticular",
        "Aparato osteoarticular",
        options("Normal", "Anormal"),
      ),
      choice(
        "final_gastrointestinal",
        "Aparato gastrointestinal",
        options("Normal", "Anormal"),
      ),
      choice(
        "final_genitourinary",
        "Aparato genitourinario",
        options("Normal", "Anormal"),
      ),
      choice("final_ecg", "ECG", options("Normal", "Anormal")),
      choice("final_hematocrit", "Hematocrito", options("Normal", "Anormal")),
      choice("final_esr", "Eritrosedimentación", options("Normal", "Anormal")),
      choice("final_glucose", "Glucemia", options("Normal", "Anormal")),
      choice("final_uremia", "Uremia", options("Normal", "Anormal")),
      text("final_clinical_diagnosis_detail", "Detalle diagnóstico clínico", true),
      choice(
        "final_clinical_diagnosis",
        "Diagnóstico clínico",
        options("Apto", "No apto"),
      ),
      text("final_cardiology_diagnosis_detail", "Detalle diagnóstico cardiológico", true),
      choice(
        "final_cardiology_diagnosis",
        "Diagnóstico cardiológico",
        options("Apto", "No apto"),
      ),
      text("final_systemic_diagnosis_detail", "Detalle de enfermedades sistémicas", true),
      choice(
        "final_systemic_diagnosis",
        "Diagnóstico de enfermedades sistémicas",
        options("Apto", "No apto"),
      ),
      text("final_eye_acuity_left", "Agudeza visual OI"),
      text("final_eye_pressure_left", "Tensión ocular OI (mmHg)"),
      text("final_eye_acuity_right", "Agudeza visual OD"),
      text("final_eye_pressure_right", "Tensión ocular OD (mmHg)"),
      choice("final_eye_correction", "Corrección visual"),
      choice("final_strabismus", "Estrabismo"),
      choice(
        "final_color_vision",
        "Visión cromática",
        options("Normal", "Alterada"),
      ),
      choice(
        "final_night_vision",
        "Visión nocturna",
        options("Normal", "Alterada"),
      ),
      choice("final_fundus", "Fondo de ojo", options("Normal", "Alterado")),
      text("final_fundus_pathology", "Patología de fondo de ojo", true),
      choice(
        "final_visual_field",
        "Campo visual",
        options("Normal", "Alterado"),
      ),
      text("final_visual_field_pathology", "Patología de campo visual", true),
      text("final_ophthalmology_detail", "Detalle diagnóstico oftalmológico", true),
      choice(
        "final_ophthalmology",
        "Diagnóstico oftalmológico",
        options("Apto", "No apto"),
      ),
      choice("final_hearing_loss_left", "Hipoacusia OI"),
      choice("final_hearing_loss_right", "Hipoacusia OD"),
      choice("final_acoustic_trauma", "Trauma acústico"),
      choice("final_tinnitus", "Zumbidos"),
      choice(
        "final_logo_audiometry",
        "Logoaudiometría",
        options("Normal", "Alterada"),
      ),
      choice("final_audiometry", "Audiometría", options("Normal", "Alterada")),
      choice(
        "final_hearing_aids",
        "Uso de audífonos",
        options("No informa / no usa", "Usa audífonos"),
      ),
      text("final_audiology_detail", "Detalle diagnóstico auditivo", true),
      choice(
        "final_audiology",
        "Diagnóstico auditivo",
        options("Apto", "No apto"),
      ),
      choice("final_neurological_signs", "Alteraciones semiológicas"),
      choice(
        "final_sensitivity",
        "Sensibilidad",
        options("Normal", "Alterada"),
      ),
      choice("final_motricity", "Motricidad", options("Normal", "Alterada")),
      choice("final_eeg", "EEG", options("Normal", "Alterado")),
      text("final_neurology_detail", "Detalle diagnóstico neurológico", true),
      choice(
        "final_neurology",
        "Diagnóstico neurológico",
        options("Apto", "No apto"),
      ),
      text(
        "final_psych_attention",
        "Atención y concentración: ST atención / ST concentración",
        true,
      ),
      text("final_psych_scores", "Aciertos, errores y omisiones", true),
      text("final_psychomotor", "Coordinación visomotora"),
      text("final_psych_intelligence", "Inteligencia PC y rango"),
      text("final_other_tests", "Otros tests"),
      text("final_st_attention", "ST atención"),
      text("final_st_concentration", "ST concentración"),
      text("final_correct", "Aciertos"),
      text("final_errors", "Errores"),
      text("final_omissions", "Omisiones"),
      text("final_intelligence_pc", "Inteligencia PC"),
      text("final_intelligence_range", "Inteligencia: rango"),
      text("final_psychology_detail", "Detalle diagnóstico psicológico", true),
      choice(
        "final_psychology",
        "Diagnóstico psicológico",
        options("Apto", "No apto"),
      ),
      text("medical_opinion_date", "Fecha del dictamen médico"),
      choice(
        "final_opinion",
        "Dictamen final",
        options("Apto", "No apto", "Retenido"),
      ),
      text("final_status_description", "Descripción del estado", true),
      choice(
        "vision_correction_final",
        "Corrección visual final",
        options(
          "Lentes de contacto",
          "Anteojos",
          "Lentes y anteojos",
          "No usa nada",
        ),
      ),
      text("clinical_diagnosis", "Diagnóstico clínico", true),
      text("psychological_report", "Diagnóstico o informe psicológico", true),
      text("other_diagnoses", "Otros diagnósticos", true),
      text("limitation_days", "Días de limitación"),
      text("validity_days", "Días de vigencia"),
    ],
  },
  {
    title: "10. Declaración jurada",
    fields: [
      choice("ddjj_glasses", "¿Usa anteojos o lentes de contacto?"),
      choice("ddjj_color_confusion", "¿Confunde colores?"),
      choice("ddjj_deafness", "¿Padece sordera?"),
      choice("ddjj_mobility", "¿Disminución de fuerza o movilidad?"),
      choice("ddjj_tremors", "¿Tiene temblores?"),
      text("ddjj_tremors_since", "Desde cuándo"),
      choice("ddjj_seizures", "¿Padece convulsiones?"),
      text("ddjj_seizures_since", "Desde cuándo"),
      choice("ddjj_fainting", "¿Tiene desmayos?"),
      choice("ddjj_memory", "¿Olvida las cosas con facilidad?"),
      choice("ddjj_accidents", "¿Tuvo accidentes de tránsito?"),
      text("ddjj_accident_count", "Cantidad de accidentes"),
      choice("ddjj_fatal_accidents", "¿Hubo personas fallecidas?"),
      text("ddjj_fatal_accident_count", "Cantidad"),
      choice(
        "ddjj_judicial_disqualification",
        "¿Fue inhabilitado judicialmente?",
      ),
      choice("ddjj_not_fit", "¿Fue declarado no apto?"),
      text("ddjj_not_fit_reason", "Motivo"),
      choice("ddjj_heart_disease", "¿Padece enfermedades del corazón?"),
      choice("ddjj_palpitations", "¿Tiene palpitaciones?"),
      choice("ddjj_arrhythmia", "¿Tiene arritmias?"),
      choice("ddjj_hypertension", "¿Tiene hipertensión arterial?"),
      choice("ddjj_diabetes", "¿Tiene diabetes?"),
      text(
        "ddjj_regular_medication",
        "Medicamentos que toma regularmente",
        true,
      ),
      choice(
        "ddjj_psych_treatment",
        "¿Realizó tratamiento psicológico o psiquiátrico?",
      ),
      text("ddjj_psych_treatment_since", "Desde cuándo"),
      choice(
        "ddjj_sleep_meds",
        "¿Toma pastillas para nervios, dormir o depresión?",
      ),
      choice(
        "ddjj_worries",
        "¿Tiene una situación laboral o familiar que le preocupe?",
      ),
      choice("ddjj_alcohol", "¿Consume alcohol más de 3 veces por semana?"),
      choice("ddjj_smoking", "¿Fuma?"),
      text("ddjj_smoking_quantity", "Cuánto fuma por día"),
      choice("ddjj_drugs", "¿Consume drogas?"),
      text("ddjj_drugs_details", "Cuáles"),
      choice(
        "ddjj_health_declaration",
        "¿Quiere declarar algo más sobre su salud?",
      ),
      choice("ddjj_medical_leave", "¿Está en uso de licencia médica?"),
      choice("ddjj_coca_leaves", "¿Tiene hábito de coqueo?"),
      text(
        "ddjj_additional_declaration",
        "Observaciones / declaración adicional",
        true,
      ),
    ],
  },
];

// The identifiers belong to the printed labels, never to the stored values.
const templateCodes: Record<string, string> = {
  provider_code: "CODPRESTA", review_date: "Fechrevori", last_name: "Apellido",
  first_names: "Nombre", dni: "Doc", sex: "Sexo", vehicle_adaptation: "Adavehi",
  cardiology_diagnosis: "FCDIAGCARD", final_clinical_diagnosis: "FCDIAGCLIN",
  final_clinical_diagnosis_detail: "FCDIAGCLIN", final_cardiology_diagnosis_detail: "FCDIAGCARD",
  final_systemic_diagnosis_detail: "FCDIAGESIS",
  final_cardiology_diagnosis: "FCDIAGCARD", final_systemic_diagnosis: "FCDIAGESIS",
  final_fundus_pathology: "OPATFONDO", final_visual_field_pathology: "OCAMPVIPAT",
  final_ophthalmology: "ODIAGOFTAL", final_ophthalmology_detail: "ODIAGOFTAL", final_hearing_aids: "AUDICI",
  final_audiology: "ADIAGAUDIT", final_audiology_detail: "ADIAGAUDIT",
  final_neurology: "NDIAGNEURO", final_neurology_detail: "NDIAGNEURO",
  final_psychology: "PPSICOPATO", final_psychology_detail: "PPSICOPATO", medical_opinion_date: "FECHREVMED",
  final_opinion: "ESTADOMED", final_status_description: "DESESTADO",
  vision_correction_final: "VISION", validity_days: "DIASVIG",
};
export const fieldCode = (field: Field): string | undefined => templateCodes[field.key];
export const finalOpinionCodes = [{value: "Apto", code: "A"}, {value: "No apto", code: "N"}, {value: "Retenido", code: "R"}] as const;

export type Subsection = { title: string; fields: Field[] };
const selectFields = (section: Section, keys: string[]) => keys.map(key => {
  const field = section.fields.find(field => field.key === key);
  if (!field) throw new Error("Unknown psychophysical field: " + key);
  return field;
});
const studySection = psychophysicalSections[3];
const finalSection = psychophysicalSections[8];

const studySubsections: Subsection[] = [
  {title: "Informe electrocardiograma (ECG)", fields: selectFields(studySection, ["ecg_result", "ecg_date", "ecg_report", "ecg_observations"])},
  {title: "Informe radiológico", fields: selectFields(studySection, ["chest_xray_result", "chest_xray_date", "chest_xray_report", "other_xray_result", "other_xray_date", "other_xray_report", "chest_xray_observations"])},
  {title: "Informe electroencefalograma (EEG)", fields: selectFields(studySection, ["eeg_result", "eeg_date", "eeg_report", "eeg_observations"])},
  {title: "Informe laboratorio", fields: selectFields(studySection, ["laboratory_result", "laboratory_date", "laboratory_report", "substance_test_result", "substance_test_date", "laboratory_observations"])},
  {title: "Test de sustancias", fields: selectFields(studySection, ["thc", "cocaine", "benzodiazepines", "amphetamines", "barbiturates", "substance_test_report"])},
  {title: "Estudios complementarios", fields: selectFields(studySection, ["polysomnography", "polysomnography_observations", "echocardiogram", "echocardiogram_observations", "other_studies_1", "other_studies_2"])},
];
const finalSubsections: Subsection[] = [
  {title: "Examen clínico", fields: finalSection.fields.slice(0, finalSection.fields.findIndex(f => f.key === "final_eye_acuity_left"))},
  {title: "Examen oftalmológico", fields: finalSection.fields.slice(finalSection.fields.findIndex(f => f.key === "final_eye_acuity_left"), finalSection.fields.findIndex(f => f.key === "final_hearing_loss_left"))},
  {title: "Examen audiológico", fields: finalSection.fields.slice(finalSection.fields.findIndex(f => f.key === "final_hearing_loss_left"), finalSection.fields.findIndex(f => f.key === "final_neurological_signs"))},
  {title: "Examen neurológico", fields: finalSection.fields.slice(finalSection.fields.findIndex(f => f.key === "final_neurological_signs"), finalSection.fields.findIndex(f => f.key === "final_psych_attention"))},
  {title: "Examen psicológico", fields: finalSection.fields.slice(finalSection.fields.findIndex(f => f.key === "final_psych_attention"), finalSection.fields.findIndex(f => f.key === "medical_opinion_date"))},
  {title: "Resolución definitiva", fields: finalSection.fields.slice(finalSection.fields.findIndex(f => f.key === "medical_opinion_date"))},
];
export const getSubsections = (section: Section): Subsection[] =>
  section === studySection ? studySubsections : section === finalSection ? finalSubsections : [{title: "", fields: section.fields}];

export function vehicleAdaptationSelection(value: string | undefined): string[] {
  if (!value) return [];
  const field = psychophysicalSections[0].fields.find(f => f.key === "vehicle_adaptation")!;
  const choices = field.options!;
  // Keep old single-option records, comma-separated numeric values and the new JSON-array encoding.
  try { const parsed: unknown = JSON.parse(value); if (Array.isArray(parsed)) return choices.filter(option => parsed.includes(option)); } catch { /* legacy string */ }
  if (choices.includes(value)) return [value];
  const codes = value.split(",").map(part => part.trim()).filter(part => /^[1-6]$/.test(part));
  if (codes.length) return choices.filter(option => codes.includes(option.charAt(0)));
  return [choices[choices.length - 1]];
}
export function toggleVehicleAdaptation(value: string | undefined, option: string): string {
  const selected = vehicleAdaptationSelection(value);
  const next = selected.includes(option) ? selected.filter(v => v !== option)
    : option === "No requiere" ? [option] : [...selected.filter(v => v !== "No requiere"), option];
  return next.length ? JSON.stringify(next) : "";
}

export type SignatureLabel = { label: string; code: string };
export type SignatureGroup = { key: string; label: string; slots: string[]; placement: string; codeLabels?: SignatureLabel[] };
const signatureLabels = (a: string, b: string, first = "Firma profesional"): SignatureLabel[] => [
  {label: first, code: a}, {label: "Sello y matrícula", code: b}
];
// Only duplicate locations explicitly associated with the same professional are grouped.
// Separate specialties can optionally reuse a signature when the actual signer is the same.
export const signatureGroups: SignatureGroup[] = [
  {key: "clinical_signature", label: "Profesional clínico", slots: ["clinical_signature", "final_clinical_signature"], placement: "Examen clínico y evaluación final", codeLabels: signatureLabels("FCPROFE", "FCMEDICO")},
  {key: "ecg_signature", label: "Profesional de ECG", slots: ["ecg_signature"], placement: "Informe electrocardiograma"},
  {key: "radiology_signature", label: "Profesional de radiología", slots: ["radiology_signature"], placement: "Informe radiológico"},
  {key: "eeg_signature", label: "Profesional de EEG", slots: ["eeg_signature"], placement: "Informe electroencefalograma"},
  {key: "ophthalmology_signature", label: "Profesional de oftalmología", slots: ["ophthalmology_signature", "final_ophthalmology_signature"], placement: "Oftalmología y evaluación final", codeLabels: signatureLabels("OPROFE", "OMEDICO")},
  {key: "audiology_signature", label: "Profesional de fonoaudiología", slots: ["audiology_signature", "final_audiology_signature"], placement: "Fonoaudiología y evaluación final", codeLabels: signatureLabels("APROFE", "AMEDICO")},
  {key: "final_neurology_signature", label: "Profesional de neurología", slots: ["final_neurology_signature"], placement: "Evaluación final neurológica", codeLabels: signatureLabels("NPROFE", "NMEDICO")},
  {key: "psychologist_signature", label: "Profesional de psicología / psiquiatría", slots: ["psychologist_signature", "psychology_interview_signature", "final_psychology_signature"], placement: "Entrevista, informe y evaluación final", codeLabels: [{label:"Psicólogo", code:"PPROFE"}, {label:"Psiquiatra", code:"PPSIPROFE"}, {label:"Sello y matrícula (psicólogo)", code:"PMEDICO"}, {label:"Sello y matrícula (psiquiatra)", code:"PPSIQUIATRA"}]},
  {key: "director_signature", label: "Director médico", slots: ["director_signature", "complementary_director_signature"], placement: "Estudios complementarios y resolución definitiva", codeLabels: signatureLabels("DIRPROFE", "DIRMED", "Firma director médico")},
  {key: "laboral_signature", label: "Médico laboral", slots: ["laboral_signature"], placement: "Resolución definitiva", codeLabels: signatureLabels("MEDPROFE", "MEDLABO", "Firma médico laboral")},
  {key: "patient_signature", label: "Postulante", slots: ["patient_signature", "clinical_patient_signature", "director_patient_signature", "ophthalmology_patient_signature", "audiology_patient_signature", "psychology_patient_signature", "declaration_signature"], placement: "Todas las firmas del postulante y declaración jurada"},
];
export const signatureSlots = signatureGroups.flatMap(group => group.slots.map(key => ({key, label: group.label}))).concat([
  {key: "declaration_name", label: "Aclaración · Declaración jurada"},
  {key: "declaration_dni", label: "DNI · Declaración jurada"},
  {key: "applicant_name", label: "Aclaración del postulante"},
  {key: "applicant_dni", label: "DNI del postulante"},
]);

export function groupSignatures(data: Record<string, string>, group: SignatureGroup): string[] {
  return [...new Set(group.slots.map(key => data[key]).filter(Boolean))];
}
export function resolveSignature(data: Record<string, string>, key: string): string {
  // Historical slot-specific signatures stay intact; only fill vacant slots from a
  // single unambiguous existing image. Never guess when multiple images disagree.
  if (data[key]) return data[key];
  const group = signatureGroups.find(group => group.slots.includes(key));
  const images = group ? groupSignatures(data, group) : [];
  return images.length === 1 ? images[0] : "";
}
export function setGroupSignature(data: Record<string, string>, group: SignatureGroup, image: string): Record<string, string> {
  // A deliberate new signature replaces the group's old slot overrides.
  const result = {...data, [group.key]: image};
  for (const key of group.slots) if (key !== group.key && key in result) result[key] = "";
  return result;
}
