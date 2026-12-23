import React from "react";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { fieldCode, finalOpinionCodes, getSubsections, psychophysicalSections, resolveSignature, signatureGroups, vehicleAdaptationSelection } from "./fields";

const styles = StyleSheet.create({
  page: {
    paddingTop: 24,
    paddingBottom: 34,
    paddingHorizontal: 28,
    fontSize: 8,
    color: "#1f2937",
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#225887",
    paddingBottom: 8,
    marginBottom: 12,
  },
  logo: { width: 44, height: 44, marginRight: 12 },
  brand: { flex: 1 },
  brandName: { fontSize: 18, color: "#134173", fontWeight: "bold" },
  subtitle: { fontSize: 9, marginTop: 2 },
  docTitle: {
    fontSize: 12,
    color: "#225887",
    textAlign: "right",
    fontWeight: "bold",
  },
  section: {
    marginBottom: 9,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 4,
    overflow: "hidden",
  },
  sectionTitle: {
    backgroundColor: "#a9d66b",
    color: "#225887",
    fontSize: 9,
    fontWeight: "bold",
    paddingVertical: 5,
    paddingHorizontal: 7,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  field: {
    width: "50%",
    paddingHorizontal: 3,
    paddingVertical: 3,
    minHeight: 25,
  },
  fieldWide: { width: "100%" },
  label: { fontSize: 7, fontWeight: "normal", color: "#475569", marginBottom: 2 },
  value: {
    fontSize: 8,
    minHeight: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#94a3b8",
    paddingBottom: 2,
  },
  footer: {
    position: "absolute",
    bottom: 14,
    left: 28,
    right: 28,
    textAlign: "center",
    fontSize: 7,
    color: "#64748b",
  },
});

type Props = {
  data: Record<string, unknown> | null | undefined;
  patientName: string;
  patientDni?: string;
};

function getDisplayValue(data: Props["data"], key: string): string {
  const value = data?.[key];
  if (value === null || value === undefined || value === "") return " ";
  if (typeof value === "string") return key === "vehicle_adaptation" ? vehicleAdaptationSelection(value).join(", ") : value.trim() || " ";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function PsychophysicalMedicalHistoryPDF({
  data,
  patientName,
  patientDni,
}: Props) {
  const signatureData = Object.fromEntries(Object.entries(data || {}).filter(([, value]) => typeof value === "string")) as Record<string, string>;
  return (
    <Document title={`Ficha de examen psicofísico - ${patientName}`}>
      {psychophysicalSections.map((section, index) => (
        <Page key={section.title} size="A4" style={styles.page} wrap>
          <View style={styles.header} fixed>
            <Image src="/logo.png" style={styles.logo} />
            <View style={styles.brand}>
              <Text style={styles.brandName}>VITALIS</Text>
              <Text style={styles.subtitle}>
                Centro de salud integral · Salud Ocupacional
              </Text>
              <Text style={styles.subtitle}>MEDICINA LABORAL</Text>
            </View>
            <View>
              <Text style={styles.docTitle}>Ficha de examen psicofísico</Text>
              <Text style={{ fontSize: 8, marginTop: 3, textAlign: "right" }}>
                {patientName}
              </Text>
              <Text style={{ fontSize: 8, marginTop: 2, textAlign: "right" }}>
                DNI: {patientDni || ""}
              </Text>
            </View>
          </View>
          {index === 0 && <View style={{marginBottom: 10}}>
            <Text style={[styles.label, {textAlign:"right"}]}>Código Prestador <Text style={{fontWeight:"bold"}}>[CODPRESTA]</Text>: {process.env.NEXT_PUBLIC_VITALIS_PROVIDER_CODE || "__________________"}</Text>
            <Text style={[styles.label, {fontWeight: "bold"}]}>Normativa de referencia</Text>
            <Text>Leyes 24.449, 26.363, 19.587 y 7.229. Decreto 196/2025. Disposiciones ANSV 54/2025, 219/2025, 300/2025 y 207/2009. Decreto 658/96. Resolución SRT 37/2010.</Text>
          </View>}
          <View style={styles.section} wrap>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {getSubsections(section).map(subsection => <View key={subsection.title || section.title}>
              {subsection.title && <Text style={[styles.sectionTitle,{fontSize:8,backgroundColor:"#e4f1d2"}]}>{subsection.title}</Text>}
            <View style={styles.grid}>
              {subsection.fields.filter(field => field.key !== "provider_code").map((field) => (
                <View
                  key={field.key}
                  style={[
                    styles.field,
                    field.multiline ? styles.fieldWide : {},
                  ]}
                  wrap={false}
                >
                  <Text style={styles.label}>{field.label}{fieldCode(field) && <Text style={{fontWeight:"bold"}}> [{fieldCode(field)}]</Text>}</Text>
                  {field.key === "final_opinion" && <Text style={styles.label}>{finalOpinionCodes.map(({value,code}) => <Text key={code}><Text style={{fontWeight:"bold"}}>[{code}]</Text> {value}  </Text>)}</Text>}
                  <Text style={styles.value}>
                    {getDisplayValue(data, field.key)}
                  </Text>
                </View>
              ))}
            </View>
            </View>)}
          </View>
          {index === psychophysicalSections.length - 1 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Firmas y sellos</Text>
              {signatureGroups.map(group => (
                <View key={group.key} style={{padding: 6, borderBottomWidth: 0.5, borderBottomColor: "#cbd5e1"}} wrap={false}>
                  <Text style={[styles.label, {fontWeight: "bold"}]}>{group.label}</Text>
                  {!!group.codeLabels?.length && <Text style={styles.label}>{group.codeLabels.map(({label,code}) => <Text key={code}>{label} <Text style={{fontWeight:"bold"}}>[{code}]</Text>  </Text>)}</Text>}
                  {[...new Set(group.slots.map(key => resolveSignature(signatureData,key)).filter(Boolean))].map((image, i) => <Image key={i} src={image} style={{width: 150,height:55,objectFit:"contain"}} />)}
                  {!group.slots.some(key => resolveSignature(signatureData,key)) && <Text>________________________________</Text>}
                </View>
              ))}
              <Text style={styles.label}>Aclaración del postulante: {signatureData.applicant_name || signatureData.declaration_name || ""}</Text>
              <Text style={styles.label}>DNI del postulante: {signatureData.applicant_dni || signatureData.declaration_dni || ""}</Text>
            </View>
          )}
          <Text
            style={styles.footer}
            fixed
            render={({ pageNumber, totalPages }) =>
              `Vitalis · Ficha de examen psicofísico · ${pageNumber} / ${totalPages}`
            }
          />
        </Page>
      ))}
    </Document>
  );
}

