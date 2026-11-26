import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, apiError } from "../api";
import type { Ticket } from "../api";

export function MyTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [closingId, setClosingId] = useState<number | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get<Ticket[]>("/me/tickets")
      .then((res) => {
        if (!active) return;
        setTickets(res.data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retry]);

  const refreshTickets = async () => {
    try {
      const res = await api.get<Ticket[]>("/me/tickets");
      setTickets(res.data);
      setError("");
    } catch (err) {
      setError(apiError(err).message);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetry((r) => r + 1);
  };

  const handleCloseTicket = async (ticketId: number) => {
    if (!window.confirm("¿Seguro que deseas cerrar esta solicitud?")) {
      return;
    }

    setClosingId(ticketId);
    setActionError("");
    setActionSuccess("");

    try {
      await api.patch<Ticket>("/tickets/" + ticketId + "/close");
      setActionSuccess("Solicitud cerrada correctamente.");
      await refreshTickets();
    } catch (err) {
      const { status, code, message } = apiError(err);
      if (status === 409 && code === "INVALID_STATE") {
        setActionError(
          "El registro cambió de estado (" +
            (message || "La solicitud ya no está abierta.") +
            "). Lista actualizada desde el servidor.",
        );
        await refreshTickets();
      } else {
        setActionError(message);
      }
    } finally {
      setClosingId(null);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mis solicitudes ({tickets.length})</h1>
        <Link to="/dashboard" className="text-sm underline">
          Volver al dashboard
        </Link>
      </div>

      {actionError && <p className="text-sm text-red-600">{actionError}</p>}
      {actionSuccess && <p className="text-sm text-green-700">{actionSuccess}</p>}

      {loading && <p className="text-sm text-gray-600">Cargando solicitudes...</p>}

      {!loading && error && (
        <div className="flex flex-col items-start gap-2 rounded border p-4">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded bg-black px-3 py-1 text-sm text-white"
          >
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && tickets.length === 0 && (
        <p className="rounded border p-4 text-sm text-gray-600">
          No tienes solicitudes registradas.
        </p>
      )}

      {!loading && !error && tickets.length > 0 && (
        <ul className="flex flex-col gap-3">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="flex flex-col gap-2 rounded border p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-gray-500">
                    ID: #{ticket.id}
                  </span>
                  <Link
                    to={"/location/" + ticket.resourceId}
                    className="font-semibold underline"
                  >
                    {ticket.resourceName}
                  </Link>
                </div>
                <span
                  className={
                    "shrink-0 rounded px-2 py-0.5 text-xs font-medium " +
                    (ticket.status === "OPEN"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-200 text-gray-700")
                  }
                >
                  {ticket.status === "OPEN" ? "Abierta (OPEN)" : "Cerrada (CLOSED)"}
                </span>
              </div>

              <p className="text-sm text-gray-800">
                <span className="font-medium">Descripción:</span> {ticket.description}
              </p>

              {ticket.status === "OPEN" && (
                <div>
                  <button
                    type="button"
                    disabled={closingId === ticket.id}
                    onClick={() => handleCloseTicket(ticket.id)}
                    className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-40"
                  >
                    {closingId === ticket.id ? "Cerrando..." : "Cerrar solicitud"}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
