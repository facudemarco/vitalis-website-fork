"use client";

import {Bell, UserRoundPlus} from "lucide-react";
import {useRouter} from "next/navigation";
import {useCallback, useEffect, useRef, useState} from "react";

import type {EmployeeNotification, NotificationInbox} from "@/types";
import {dataService} from "@/services/dataService";

const POLL_INTERVAL = 15_000;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("es-AR", {dateStyle: "short", timeStyle: "short"});
}

export default function NotificationBell() {
  const router = useRouter();
  const [inbox, setInbox] = useState<NotificationInbox | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const requestVersion = useRef(0);
  const updating = useRef(false);

  const refresh = useCallback(async () => {
    if (updating.current) return;
    const version = ++requestVersion.current;
    try {
      const result = await dataService.getNotifications();
      if (version === requestVersion.current) {
        setInbox(result);
        setError(null);
      }
    } catch {
      if (version === requestVersion.current) {
        setError("No se pudieron cargar las notificaciones.");
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_INTERVAL);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);

    return () => {
      ++requestVersion.current;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
    };
  }, [refresh]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openEmployee = async (notification: EmployeeNotification) => {
    if (updating.current) return;
    if (!notification.read) {
      updating.current = true;
      ++requestVersion.current;
      setBusy(true);
      setError(null);
      try {
        await dataService.markNotificationRead(notification.id);
        setInbox((previous) => previous && {
          unread_count: Math.max(0, previous.unread_count - 1),
          notifications: previous.notifications.map((item) =>
            item.id === notification.id ? {...item, read: true} : item,
          ),
        });
      } catch {
        setError("No se pudo marcar la notificación como leída. Volvé a intentar.");
        return;
      } finally {
        updating.current = false;
        setBusy(false);
      }
    }

    setOpen(false);
    void refresh();
    router.push(`/system/clientes/${encodeURIComponent(notification.patient_id)}`);
  };

  const markAll = async () => {
    if (updating.current) return;
    updating.current = true;
    ++requestVersion.current;
    setBusy(true);
    setError(null);
    try {
      await dataService.markAllNotificationsRead();
      setInbox((previous) => previous && {
        unread_count: 0,
        notifications: previous.notifications.map((item) => ({...item, read: true})),
      });
      updating.current = false;
      await refresh();
    } catch {
      setError("No se pudieron marcar las notificaciones como leídas.");
    } finally {
      updating.current = false;
      setBusy(false);
    }
  };

  const unreadCount = inbox?.unread_count ?? 0;
  return (
    <div ref={root} className="shrink-0 md:relative">
      <button
        ref={trigger}
        type="button"
        aria-label={`Notificaciones (${unreadCount} sin leer)`}
        aria-expanded={open}
        className="relative flex size-9 items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#3286b1]"
        onClick={() => {
          setOpen(!open);
          if (!open) void refresh();
        }}
      >
        <Bell size={19} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-[#267caa] px-1 text-[10px] font-bold leading-5 text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Bandeja de notificaciones"
          className="absolute right-0 top-full z-50 mt-2 w-full max-w-sm rounded-xl border border-gray-200 bg-white text-left text-black shadow-xl md:w-88"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
            <h2 className="text-sm font-semibold">Notificaciones</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                disabled={busy}
                className="text-xs font-semibold text-[#267caa] hover:underline disabled:opacity-50"
                onClick={() => void markAll()}
              >
                Marcar todas como leídas
              </button>
            )}
          </div>
          {error && (
            <div role="alert" className="px-4 py-3 text-xs text-red-700">
              {error}{" "}
              <button type="button" className="font-semibold underline" onClick={() => void refresh()}>
                Reintentar
              </button>
            </div>
          )}
          {!inbox && !error && <p className="px-4 py-6 text-center text-sm text-gray-500">Cargando...</p>}
          {inbox?.notifications.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-gray-500">No tenés notificaciones.</p>
          )}
          <div className="max-h-80 overflow-y-auto rounded-b-xl">
            {inbox?.notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                disabled={busy}
                className={`flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-gray-100 disabled:opacity-60 ${notification.read ? "bg-white" : "bg-[#eaf5fb]"}`}
                onClick={() => void openEmployee(notification)}
              >
                <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#dceef7] text-[#267caa]">
                  <UserRoundPlus size={17} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">Nuevo empleado registrado</span>
                  <span className="mt-1 block break-words text-xs text-gray-700">
                    {notification.company_name?.trim() || "Una empresa"} incorporó a {notification.employee_name || "un nuevo empleado"}.
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">{formatDate(notification.created_at)}</span>
                  <span className="mt-1 block text-xs font-semibold text-[#267caa]">Ver empleado</span>
                </span>
                {!notification.read && (
                  <span aria-label="Sin leer" className="mt-2 size-2 shrink-0 rounded-full bg-[#267caa]" />
                )}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
