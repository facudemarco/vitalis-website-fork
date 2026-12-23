import Link from "next/link";

import {Ticket} from "@/types";

export default function SoporteCard({ticket}: {ticket: Ticket}) {
  return (
    <div className="flex items-center justify-between rounded-xl border px-5 py-2">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-black">
          <p>Asunto: </p>
          <b>{ticket.subject}</b>
        </div>
        <small className="text-xs text-gray-500">
          Enviado por: {ticket.user_role === "company" ? ticket.company_name?.trim() || "Empresa" : "Paciente"}
          {ticket.created_at && ` · ${ticket.created_at.split(" ")[0]}`}
        </small>
      </div>
      <Link
        className="text-lg font-bold text-blue-600 underline hover:text-blue-800"
        href={`/system/soporte/${ticket.id}`}
      >
        Ver
      </Link>
    </div>
  );
}

