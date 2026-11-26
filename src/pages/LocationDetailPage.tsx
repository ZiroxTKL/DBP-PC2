import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { api, apiError } from "../api";
import type { LocationResource, Ticket } from "../api";
import { LocationCard } from "../components/LocationCard";

const minDesc = 10;
const maxDesc = 200;

function validateDescription(value: string): string {
  const len = value.trim().length;
  if (len === 0) {
    return "La descripción del problema es obligatoria.";
  }
  if (len < minDesc) {
    return (
      "La descripción del problema debe tener al menos " +
      minDesc +
      " caracteres tras recortar espacios."
    );
  }
  if (len > maxDesc) {
    return (
      "La descripción del problema no puede superar los " +
      maxDesc +
      " caracteres tras recortar espacios."
    );
  }
  return "";
}

async function fetchDetailData(locationId: string) {
  const [locRes, ticketsRes] = await Promise.all([
    api.get<LocationResource>("/locations/" + locationId),
    api.get<Ticket[]>("/me/tickets"),
  ]);
  return {
    location: locRes.data,
    tickets: ticketsRes.data.filter((t) => t.resourceId === locRes.data.id),
  };
}

export function LocationDetailPage() {
  const { id } = useParams();
  const [location, setLocation] = useState<LocationResource | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  const [description, setDescription] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    fetchDetailData(id)
      .then((result) => {
        if (!active) return;
        setLocation(result.location);
        setTickets(result.tickets);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setLocation(null);
        setTickets([]);
        setLoadError(apiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, retry]);

  const refreshDetail = async (locationId: string) => {
    try {
      const result = await fetchDetailData(locationId);
      setLocation(result.location);
      setTickets(result.tickets);
      setLoadError("");
    } catch (err) {
      setLoadError(apiError(err).message);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setLoadError("");
    setRetry((r) => r + 1);
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setFieldError(validateDescription(value));
    setSubmitError("");
    setSubmitSuccess("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    const validationMsg = validateDescription(description);
    setFieldError(validationMsg);
    if (validationMsg || !id) {
      return;
    }

    setSending(true);
    try {
      await api.post<Ticket>("/locations/" + id + "/tickets", {
        description: description.trim(),
      });
      setDescription("");
      setFieldError("");
      setSubmitSuccess("Solicitud de soporte registrada correctamente.");
      await refreshDetail(id);
    } catch (err) {
      const { status, code, message } = apiError(err);
      if (status === 409 && code === "LOCATION_CLOSED") {
        setSubmitError("El espacio está cerrado y no admite solicitudes.");
        await refreshDetail(id);
      } else {
        setSubmitError(message);
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-600">Cargando detalle del espacio...</p>;
  }

  if (loadError && !location) {
    return (
      <section className="flex flex-col items-start gap-2 rounded border p-4">
        <p className="text-sm text-red-600">{loadError}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRetry}
            className="rounded bg-black px-3 py-1 text-sm text-white"
          >
            Reintentar
          </button>
          <Link to="/dashboard" className="rounded border px-3 py-1 text-sm">
            Volver al dashboard
          </Link>
        </div>
      </section>
    );
  }

  if (!location) {
    return (
      <p className="text-sm text-gray-600">
        Espacio no encontrado.{" "}
        <Link to="/dashboard" className="underline">
          Volver al dashboard
        </Link>
      </p>
    );
  }

  const trimmedLength = description.trim().length;

  return (
    <section className="flex flex-col gap-6">
      <div>
        <Link to="/dashboard" className="text-sm underline">
          Volver al dashboard
        </Link>
      </div>

      <LocationCard location={location} />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2 rounded border p-4"
      >
        <h2 className="text-lg font-semibold">Nueva solicitud de soporte</h2>

        <label htmlFor="description" className="text-sm font-medium">
          Descripción del problema
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="Describe el problema entre 10 y 200 caracteres..."
          className="rounded border p-2"
        />

        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>Texto de 10 a 200 caracteres tras recortar espacios.</span>
          <span>
            {trimmedLength}/{maxDesc}
          </span>
        </div>

        {fieldError && <p className="text-sm text-red-600">{fieldError}</p>}
        {submitError && <p className="text-sm text-red-600">{submitError}</p>}
        {submitSuccess && <p className="text-sm text-green-700">{submitSuccess}</p>}

        <div>
          <button
            type="submit"
            disabled={sending}
            className="mt-1 rounded bg-black px-3 py-1 text-white disabled:opacity-40"
          >
            {sending ? "Enviando..." : "Enviar solicitud"}
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-2 rounded border p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Mis solicitudes en este espacio ({tickets.length})
          </h2>
          <Link to="/my-tickets" className="text-sm underline">
            Ver todas mis solicitudes
          </Link>
        </div>

        {tickets.length === 0 ? (
          <p className="text-sm text-gray-600">
            Aun no has creado solicitudes para este espacio.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="flex items-start justify-between gap-2 rounded border p-3"
              >
                <p className="text-sm">
                  #{ticket.id} - {ticket.description}
                </p>
                <span
                  className={
                    "shrink-0 rounded px-2 py-0.5 text-xs font-medium " +
                    (ticket.status === "OPEN"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-200 text-gray-700")
                  }
                >
                  {ticket.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
