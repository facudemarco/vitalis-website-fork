"use client";

import {useCallback, useEffect, useState} from "react";
import {Settings} from "lucide-react";

import Panel from "@/app/system/components/Panel";
import {useAuth} from "@/contexts/AuthContext";
import {dataService} from "@/services/dataService";
import type {PaymentSettings} from "@/types";

const methods = ["transferencia", "efectivo", "echeq"] as const;

export default function ExamPaymentSettingsPage() {
  const {user, isLoading} = useAuth();
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await dataService.getPaymentSettings());
    } catch {
      setError("No se pudo cargar la configuración de pagos. Revisá la conexión con el servidor e intentá nuevamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") void load();
  }, [user?.role, load]);

  const save = async () => {
    if (!settings || saving) return;
    setError("");
    setNotice("");
    if (settings.show_prices && methods.some(method => !settings[method] || Number(settings[method]) <= 0)) {
      setError("Completá los tres precios antes de habilitarlos.");
      return;
    }
    setSaving(true);
    try {
      setSettings(await dataService.updatePaymentSettings(settings));
      setNotice("Configuración guardada.");
    } catch (err) {
      const detail = (err as {response?: {data?: {detail?: unknown}}})?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "No se pudo guardar la configuración.");
    } finally {
      setSaving(false);
    }
  };

  return <Panel pageIcon={<Settings className="size-5" />} pageTitle="Configuración de exámenes">
    {isLoading ? <p>Cargando…</p> : user?.role !== "admin" ? <p>Solo administración puede acceder a esta sección.</p> :
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#225887]">Precios y pagos</h2>
          <p className="text-sm text-gray-600">Configurá los importes para psicofísicos y psicotécnicos. Los estudios complementarios se cobran aparte.</p>
          {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {notice && <p role="status" className="rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
          {loading ? <p>Cargando configuración…</p> : !settings ? <button type="button" onClick={() => void load()} className="rounded bg-[#168EAC] px-4 py-2 text-white">Reintentar</button> :
            <form className="space-y-4" onSubmit={e => {e.preventDefault(); void save();}}>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={settings.show_prices} onChange={e => setSettings({...settings, show_prices: e.target.checked})} />
                Mostrar precios en la web
              </label>
              <p className="text-xs text-gray-600">Podés guardar los valores con esta opción desactivada.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {methods.map(method => <label key={method} className="text-sm font-medium capitalize">{method} (ARS)
                  <input type="number" min="0.01" step="0.01" className="mt-1 w-full rounded-lg border p-2" value={settings[method] ?? ""} onChange={e => setSettings({...settings, [method]: e.target.value || null})} />
                </label>)}
              </div>
              <label className="block text-sm font-medium">Alias de transferencia
                <input className="mt-1 w-full rounded-lg border p-2" value={settings.alias} onChange={e => setSettings({...settings, alias: e.target.value})} />
              </label>
              <label className="block text-sm font-medium">WhatsApp para comprobantes
                <input type="tel" className="mt-1 w-full rounded-lg border p-2" value={settings.whatsapp} onChange={e => setSettings({...settings, whatsapp: e.target.value})} />
              </label>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#168EAC] px-4 py-2 font-semibold text-white disabled:opacity-50">{saving ? "Guardando…" : "Guardar configuración"}</button>
            </form>}
        </section>
      </div>}
  </Panel>;
}
