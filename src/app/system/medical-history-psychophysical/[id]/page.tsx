"use client";

import { use, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Plus, Printer, Save } from "lucide-react";
import { createPsychophysicalPrint } from "../createPsychophysicalPrint";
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


import { fieldCode, finalOpinionCodes, psychophysicalSections, signatureSlots, type Field } from "../fields";
import CanvasFirm from "@/app/system/medical-history/components/CanvasFirm";

type Props = { params: Promise<{ id: string }> };
const allowedRoles = ["admin", "secretary", "professional"];

const patientFieldKeys = [
  "provider_code", "review_date", "first_names", "last_name", "dni",
  "sex", "birth_date", "company", "phone",
];
const patientFields = patientFieldKeys.map(key =>
  psychophysicalSections[0].fields.find(field => field.key === key)!,
);

function FieldLabel({field}: {field: Field}) {
  const code = fieldCode(field);
  return (
    <>
      {field.label}
      {code && <> <strong className="font-bold">[{code}]</strong></>}
    </>
  );
}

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
      const blob = await createPsychophysicalPrint(data);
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
        showLegalNotice={false}
        onSave={() => save("draft")}
      />

      <div className="mx-auto mb-4 max-w-5xl rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
        <h2 className="mb-2 font-bold text-[#225887]">Normativa de referencia</h2>
        <ul className="list-disc space-y-1 pl-5">
          {["Ley 24.449 (Tránsito)", "Ley 26.363 (ANSV)", "Decreto 196/2025",
            "Disposiciones ANSV 54/2025, 219/2025, 300/2025 y 207/2009",
            "Ley 19.587 y Ley 7.229", "Decreto 658/96", "Resolución SRT 37/2010"].map((law) => <li key={law}>{law}</li>)}
        </ul>
      </div>
      <form
        className="mt-4 rounded-xl bg-white"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="pb-5">
          <section className="px-5 pb-5 pt-7">
            <h2 className="mb-5 text-xl font-bold md:text-2xl">
              Datos del paciente
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {patientFields.map(field => (
                <label key={field.key} className="text-sm font-medium text-gray-900">
                  <FieldLabel field={field} />
                  {field.options ? (
                    <select
                      className="mt-1 w-full border border-gray-500 bg-white p-2 font-normal"
                      value={data[field.key] || ""}
                      onChange={event => setData(current => ({...current, [field.key]: event.target.value}))}
                    >
                      <option value="">Seleccionar</option>
                      {field.options.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input
                      className="mt-1 w-full border border-gray-500 p-2 font-normal"
                      type={field.key.endsWith("_date") ? "date" : "text"}
                      value={data[field.key] || ""}
                      onChange={event => setData(current => ({...current, [field.key]: event.target.value}))}
                    />
                  )}
                </label>
              ))}
            </div>
          </section>
          <Accordion collapsible type="single" className="w-full">
            {psychophysicalSections.slice(0, 1).map((section) => (
              <AccordionItem key={section.title} value={section.title}>
                <AccordionTrigger>
                  {section.title}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-1 gap-4 bg-white py-3 md:grid-cols-2">
                    {section.fields
                      .filter(
                        (field) =>
                          !patientFieldKeys.includes(field.key),
                      )
                      .map((field) => (
                        <label
                          key={field.key}
                          className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}
                        >
                          <span className="mb-1 block text-lg font-normal text-gray-900">
                            <FieldLabel field={field} />
                          </span>
                          {field.options ? (
                            <select
                              className="w-full border border-gray-500 bg-white p-2"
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
                              className="min-h-20 w-full border border-gray-500 p-2"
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
                              className="w-full border border-gray-500 p-2"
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
                <AccordionTrigger>
                  {section.title}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-1 gap-4 rounded-b-lg border border-slate-300 bg-white p-4 md:grid-cols-2">
                    {section.fields.map((field) => (
                      <label
                        key={field.key}
                        className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}
                      >
                        <span className="mb-1 block text-lg font-normal text-gray-900">
                          <FieldLabel field={field} />
                        </span>
                        {field.key === "final_opinion" && (
                          <span className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
                            {finalOpinionCodes.map(({value, code}) => (
                              <span key={code}><strong className="font-bold">[{code}]</strong> {value}</span>
                            ))}
                          </span>
                        )}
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
          <section className="mt-6 overflow-hidden rounded-lg border border-slate-300">
            <h2 className="border-b border-gray-300 px-5 py-3 text-xl font-bold">Firmas y sellos</h2>
            <div className="grid gap-4 p-4 md:grid-cols-2">
              {signatureSlots.map(({key, label, codeLabels}) => (
                <div key={key} className="rounded-lg border border-slate-300 p-3">
                  <h3 className="mb-2 font-semibold">{label}</h3>
                  {!!codeLabels?.length && (
                    <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-gray-700">
                      {codeLabels.map(({label: codeLabel, code}) => (
                        <span key={code}>{codeLabel} <strong className="font-bold">[{code}]</strong></span>
                      ))}
                    </div>
                  )}
                  {["declaration_name", "declaration_dni", "applicant_name", "applicant_dni"].includes(key) ? (
                    <input
                      aria-label={label}
                      className="w-full rounded-md border border-slate-300 px-3 py-2"
                      value={data[key] || ""}
                      onChange={event => setData(current => ({...current, [key]: event.target.value}))}
                    />
                  ) : data[key] ? <div className="space-y-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={label} src={data[key]} className="max-h-40 max-w-full object-contain" />
                    <button type="button" className="text-sm text-red-700 underline" onClick={() => setData(current => ({...current, [key]: ""}))}>Quitar imagen</button>
                  </div> : <CanvasFirm uploadOnSave={false} onSave={(blob) => {
                    const reader = new FileReader();
                    reader.onload = () => { if (typeof reader.result === "string") { const image = reader.result; setData(current => ({...current, [key]: image})); } };
                    reader.readAsDataURL(blob);
                  }} />}
                </div>
              ))}
            </div>
          </section>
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

