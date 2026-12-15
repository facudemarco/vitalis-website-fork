"use client";

import { use, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Plus, Printer, Save } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { useRouter } from "next/navigation";

import { useAuth } from "@/contexts/AuthContext";
import {
  dataService,
  type PsychophysicalMedicalRecord,
} from "@/services/dataService";
import type { UserPatient } from "@/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MedicalHistoryHeader } from "@/app/system/medical-history/components/MedicalHistoryHeader";

import { PsychophysicalMedicalHistoryPDF } from "../PsychophysicalMedicalHistoryPDF";
import { psychophysicalSections, riskVisionRows, riskVisionColumns } from "../fields";

type Props = { params: Promise<{ id: string }> };
const allowedRoles = ["admin", "secretary", "professional"];

export default function PsychophysicalMedicalHistoryPage({ params }: Props) {
  const patientId = use(params).id;
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [patient, setPatient] = useState<UserPatient | null>(null);
  const [records, setRecords] = useState<PsychophysicalMedicalRecord[]>([]);
  const [activeId, setActiveId] = useState("");
  const [data, setData] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"draft" | "completed">("draft");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [printUrl, setPrintUrl] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user || !allowedRoles.includes(user.role)) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [patientData, rows] = await Promise.all([
          dataService.getPatientById(patientId),
          dataService.getPsychophysicalMedicalRecords(patientId),
        ]);
        if (cancelled) return;
        setPatient(patientData);
        setRecords(rows);
        const selected = rows[0];
        if (selected) {
          setActiveId(selected.id);
          setData(selected.record_data || {});
          setStatus(selected.status);
        } else {
          setActiveId("");
          setData({
            first_names: patientData.first_name || "",
            last_name: patientData.last_name || "",
            dni: patientData.dni || "",
            birth_date: patientData.date_of_birth || "",
            phone: patientData.phone || "",
            company: patientData.company_name || "",
          });
          setStatus("draft");
        }
      } catch (e: unknown) {
        const code = (e as { response?: { status?: number } })?.response
          ?.status;
        setError(
          code === 403
            ? "Esta ficha es de uso interno y solo está disponible para el personal de Vitalis autorizado."
            : "No se pudo cargar la ficha psicofísica. Verificá tu acceso e intentá nuevamente.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, patientId]);

  const selectRecord = (recordId: string) => {
    const selected = records.find((record) => record.id === recordId);
    if (!selected) return;
    setActiveId(selected.id);
    setData(selected.record_data || {});
    setStatus(selected.status);
    setNotice("");
    setError(null);
    setSaved(false);
  };

  const createRecord = async () => {
    if (!patient) return;
    setSaving(true);
    setError(null);
    setNotice("");
    setSaved(false);
    try {
      const initialData = {
        first_names: patient.first_name || "",
        last_name: patient.last_name || "",
        dni: patient.dni || "",
        birth_date: patient.date_of_birth || "",
        phone: patient.phone || "",
        company: patient.company_name || "",
      };
      const created = await dataService.createPsychophysicalMedicalRecord(
        patientId,
        initialData,
      );
      setRecords((current) => [created, ...current]);
      setActiveId(created.id);
      setData(created.record_data || initialData);
      setStatus(created.status);
      setNotice("Se creó un borrador de la ficha psicofísica.");
    } catch (e: unknown) {
      const code = (e as { response?: { status?: number } })?.response?.status;
      setError(
        code === 403
          ? "No tenés permisos para crear esta ficha."
          : "No se pudo crear la ficha psicofísica.",
      );
    } finally {
      setSaving(false);
    }
  };

  const save = async (nextStatus: "draft" | "completed") => {
    if (!patient) return;
    setSaving(true);
    setError(null);
    setNotice("");
    setSaved(false);
    try {
      const updated = activeId
        ? await dataService.updatePsychophysicalMedicalRecord(activeId, data, nextStatus)
        : await dataService.createPsychophysicalMedicalRecord(patientId, data, nextStatus);
      setRecords((current) => activeId
        ? current.map((record) => (record.id === activeId ? updated : record))
        : [updated, ...current]);
      setActiveId(updated.id);
      if (Object.entries(data).some(([key, value]) => (updated.record_data?.[key] ?? "") !== value)) {
        setError("No se pudo confirmar que se guardaron todos los datos. El formulario sigue disponible para reintentar.");
        return;
      }
      setStatus(updated.status);
      setSaved(true);
      setNotice(
        nextStatus === "completed"
          ? "Ficha psicofísica marcada como completada."
          : "Borrador guardado.",
      );
    } catch (e: unknown) {
      const code = (e as { response?: { status?: number } })?.response?.status;
      setError(
        code === 403
          ? "No tenés permisos para modificar esta ficha."
          : "No se pudo guardar la ficha psicofísica. Los datos siguen en pantalla.",
      );
    } finally {
      setSaving(false);
    }
  };

  const print = async () => {
    if (!patient) return;
    const printWindow = window.open("about:blank", "_blank");
    setError(null);
    setNotice("");
    try {
      const blob = await pdf(
        <PsychophysicalMedicalHistoryPDF
          data={data}
          patientName={`${data.first_names || ""} ${data.last_name || ""}`.trim()}
          patientDni={data.dni}
        />,
      ).toBlob();
      if (!blob || blob.size === 0) throw new Error("El PDF generado está vacío.");
      const url = URL.createObjectURL(blob);
      setPrintUrl(url);
      if (printWindow) {
        printWindow.location.href = url;
      } else {
        setNotice("El navegador bloqueó la ventana emergente. Usá el enlace para abrir el PDF.");
      }
    } catch (e) {
      printWindow?.close();
      console.error("Error generando la ficha psicofísica", e);
      setError("No se pudo generar la impresión de la ficha psicofísica.");
    }
  };

  if (authLoading || loading)
    return (
      <div className="mt-20 flex justify-center">
        <div className="size-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
      </div>
    );
  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <main className="mx-auto mt-12 max-w-2xl rounded-xl border border-amber-300 bg-amber-50 p-6 text-center text-sm text-amber-900">
        La ficha psicofísica es de uso interno y solo está disponible para el
        personal de Vitalis.
      </main>
    );
  }

  return (
    <main className="mx-5 my-8 md:mx-10 xl:mx-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          className="inline-flex items-center gap-1 font-bold hover:underline"
          type="button"
          onClick={() => router.back()}
        >
          <ArrowLeft size={18} /> Volver al portal
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#225887]">
            Ficha de examen psicofísico
          </span>
          <button
            className="inline-flex items-center gap-2 font-bold text-[#225887] hover:underline"
            type="button"
            onClick={() => void print()}
          >
            <Printer size={18} /> Imprimir
          </button>
        </div>
      </div>

      <MedicalHistoryHeader
        error={error}
        saved={saved}
        saving={saving}
        onSave={() => save("draft")}
      />

      <form
        className="mt-4 rounded-xl bg-white"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="px-4 pb-5 md:px-8">
          <section className="border-b border-slate-200 py-4">
            <h2 className="mb-3 text-xl font-bold text-[#225887]">
              Datos del paciente
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                ["first_names", "Nombre"],
                ["last_name", "Apellido"],
                ["dni", "DNI"],
                ["birth_date", "Fecha de nacimiento"],
                ["company", "Empresa"],
                ["phone", "Teléfono"],
              ].map(([key, label]) => (
                <label key={key} className="text-sm font-medium text-slate-700">
                  {label}
                  <input
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-normal"
                    type={key === "birth_date" ? "date" : "text"}
                    value={data[key] || ""}
                    onChange={(event) =>
                      setData((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </section>
          <Accordion type="multiple" className="w-full">
            {psychophysicalSections.slice(0, 1).map((section) => (
              <AccordionItem key={section.title} value={section.title}>
                <AccordionTrigger className="text-left text-base font-semibold text-[#225887]">
                  {section.title}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {section.fields
                      .filter(
                        (field) =>
                          ![
                            "first_names",
                            "last_name",
                            "dni",
                            "birth_date",
                            "company",
                            "phone",
                          ].includes(field.key),
                      )
                      .map((field) => (
                        <label
                          key={field.key}
                          className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}
                        >
                          <span className="mb-1 block font-medium text-slate-700">
                            {field.label}
                          </span>
                          {field.options ? (
                            <select
                              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
                              value={data[field.key] || ""}
                              onChange={(event) =>
                                setData((current) => ({
                                  ...current,
                                  [field.key]: event.target.value,
                                }))
                              }
                            >
                              <option value="">Seleccionar</option>
                              {field.options.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : field.multiline ? (
                            <textarea
                              className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2"
                              value={data[field.key] || ""}
                              onChange={(event) =>
                                setData((current) => ({
                                  ...current,
                                  [field.key]: event.target.value,
                                }))
                              }
                            />
                          ) : (
                            <input
                              className="w-full rounded-md border border-slate-300 px-3 py-2"
                              type={
                                field.key.endsWith("_date") ? "date" : "text"
                              }
                              value={data[field.key] || ""}
                              onChange={(event) =>
                                setData((current) => ({
                                  ...current,
                                  [field.key]: event.target.value,
                                }))
                              }
                            />
                          )}
                        </label>
                      ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
            {psychophysicalSections.slice(1).map((section) => (
              <AccordionItem key={section.title} value={section.title}>
                <AccordionTrigger className="text-left text-base font-semibold text-[#225887]">
                  {section.title}
                </AccordionTrigger>
                <AccordionContent>
                  {section.layout === "risk-vision" && (
                    <div className="mb-4 overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr>
                            <th className="border border-slate-300 p-2 text-left">Examen</th>
                            {riskVisionColumns.map((column) => (
                              <th key={column} className="border border-slate-300 p-2">
                                {column === "binocular" ? "Binocular" : column.toUpperCase()}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {riskVisionRows.map((row) => (
                            <tr key={row.key}>
                              <th scope="row" className="border border-slate-300 p-2 text-left font-medium">{row.label}</th>
                              {riskVisionColumns.map((column) => {
                                const key = `risk_${row.key}_${column}`;
                                return (
                                  <td key={column} className="border border-slate-300 p-1">
                                    <input
                                      aria-label={`${row.label} · ${column}`}
                                      className="w-full min-w-16 rounded border border-slate-300 px-2 py-1"
                                      value={data[key] || ""}
                                      onChange={(event) => setData((current) => ({ ...current, [key]: event.target.value }))}
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {section.fields.filter((field) => section.layout !== "risk-vision" || field.key === "risk_vision_dictamen").map((field) => (
                      <label
                        key={field.key}
                        className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}
                      >
                        <span className="mb-1 block font-medium text-slate-700">
                          {field.label}
                        </span>
                        {field.options ? (
                          <select
                            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
                            value={data[field.key] || ""}
                            onChange={(event) =>
                              setData((current) => ({
                                ...current,
                                [field.key]: event.target.value,
                              }))
                            }
                          >
                            <option value="">Seleccionar</option>
                            {field.options.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : field.multiline ? (
                          <textarea
                            className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2"
                            value={data[field.key] || ""}
                            onChange={(event) =>
                              setData((current) => ({
                                ...current,
                                [field.key]: event.target.value,
                              }))
                            }
                          />
                        ) : (
                          <input
                            className="w-full rounded-md border border-slate-300 px-3 py-2"
                            type={field.key.endsWith("_date") ? "date" : "text"}
                            value={data[field.key] || ""}
                            onChange={(event) =>
                              setData((current) => ({
                                ...current,
                                [field.key]: event.target.value,
                              }))
                            }
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mt-3 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="psychophysical-record"
            className="text-sm font-medium"
          >
            Ficha:
          </label>
          <select
            id="psychophysical-record"
            className="rounded-md border px-3 py-2 text-sm"
            value={activeId}
            onChange={(event) => {
              const selected = records.find(
                (record) => record.id === event.target.value,
              );
              if (selected) {
                setActiveId(selected.id);
                setData(selected.record_data || {});
                setStatus(selected.status);
                setNotice("");
                setSaved(false);
              }
            }}
          >
            {!records.length && <option value="">Sin fichas guardadas</option>}
            {records.map((record) => (
              <option key={record.id} value={record.id}>
                {new Date(record.created_at).toLocaleDateString("es-AR")} ·{" "}
                {record.status === "completed" ? "Completada" : "Borrador"}
              </option>
            ))}
          </select>
          <span
            className={
              status === "completed"
                ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
                : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
            }
          >
            {status === "completed" ? "Completada" : "Borrador"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void createRecord()}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus size={16} /> Nueva ficha
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save("draft")}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <Save size={16} /> Guardar borrador
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save("completed")}
            className="inline-flex items-center gap-2 rounded-md bg-[#2e8b57] px-3 py-2 text-sm font-semibold text-white hover:bg-[#26764a] disabled:opacity-50"
          >
            <CheckCircle2 size={16} /> Completar
          </button>
          <button
            type="button"
            onClick={() => void print()}
            className="inline-flex items-center gap-2 rounded-md bg-[#225887] px-3 py-2 text-sm font-semibold text-white hover:bg-[#19456a]"
          >
            <Printer size={16} /> Imprimir
          </button>
        </div>
      </section>
      {printUrl && (
        <p className="mt-2 text-right text-sm">
          <a className="font-semibold text-[#225887] underline" href={printUrl} target="_blank" rel="noreferrer">
            Abrir impresión de la ficha psicofísica
          </a>
        </p>
      )}
    </main>
  );
}
