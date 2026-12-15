import React from "react";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { psychophysicalSections, riskVisionRows, riskVisionColumns } from "./fields";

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
    backgroundColor: "#e7f4fa",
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
  label: { fontSize: 7, fontWeight: "bold", color: "#475569", marginBottom: 2 },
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
  if (typeof value === "string") return value.trim() || " ";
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
          <View style={styles.section} wrap>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.layout === "risk-vision" && (
              <View style={{ padding: 7 }}>
                <View style={{ flexDirection: "row" }}>
                  <Text style={{ width: "40%", fontWeight: "bold" }}>Agudeza visual</Text>
                  {riskVisionColumns.map((column) => (
                    <Text key={column} style={{ width: "20%", fontWeight: "bold" }}>
                      {column === "binocular" ? "Binocular" : column.toUpperCase()}
                    </Text>
                  ))}
                </View>
                {riskVisionRows.map((row) => (
                  <View key={row.key} style={{ flexDirection: "row", minHeight: 20 }} wrap={false}>
                    <Text style={{ width: "40%" }}>{row.label}</Text>
                    {riskVisionColumns.map((column) => (
                      <Text key={column} style={{ width: "20%", borderBottomWidth: 0.5, borderBottomColor: "#94a3b8" }}>
                        {getDisplayValue(data, `risk_${row.key}_${column}`)}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            )}
            <View style={styles.grid}>
              {section.fields.filter((field) => section.layout !== "risk-vision" || field.key === "risk_vision_dictamen").map((field) => (
                <View
                  key={field.key}
                  style={[
                    styles.field,
                    field.multiline ? styles.fieldWide : {},
                  ]}
                  wrap={false}
                >
                  <Text style={styles.label}>{field.label}</Text>
                  <Text style={styles.value}>
                    {getDisplayValue(data, field.key)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          {index === psychophysicalSections.length - 1 && (
            <View
              style={{ flexDirection: "row", gap: 36, marginTop: 55 }}
              wrap={false}
            >
              <View
                style={{
                  flex: 1,
                  borderTopWidth: 1,
                  borderTopColor: "#475569",
                  paddingTop: 5,
                }}
              >
                <Text>Firma y matrícula del médico responsable</Text>
              </View>
              <View
                style={{
                  flex: 1,
                  borderTopWidth: 1,
                  borderTopColor: "#475569",
                  paddingTop: 5,
                }}
              >
                <Text>Firma y declaración del trabajador</Text>
              </View>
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
