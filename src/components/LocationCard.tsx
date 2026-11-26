import { Link } from "react-router-dom";
import type { LocationResource } from "../api";

interface LocationCardProps {
  location: LocationResource;
  showLink?: boolean;
}

export function LocationCard({ location, showLink = false }: LocationCardProps) {
  const isOpen = location.status === "OPEN";
  const statusLabel =
    location.status === "OPEN"
      ? "Abierto (OPEN)"
      : location.status === "CLOSED"
        ? "Cerrado (CLOSED)"
        : location.status;

  return (
    <article className="flex flex-col gap-2 rounded border p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{location.name}</h2>
        <span
          className={
            "shrink-0 rounded px-2 py-0.5 text-xs font-medium " +
            (isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")
          }
        >
          {statusLabel}
        </span>
      </div>

      <p className="text-sm text-gray-600">
        Edificio: {location.building} · Piso: {location.floor}
      </p>

      <p className="text-sm text-gray-800">{location.description}</p>

      {showLink && (
        <div className="mt-2">
          <Link
            to={"/location/" + location.id}
            className="inline-block rounded bg-black px-3 py-1 text-sm text-white"
          >
            Ver detallee
          </Link>
        </div>
      )}
    </article>
  );
}
