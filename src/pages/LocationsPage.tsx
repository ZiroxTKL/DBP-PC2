import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, apiError } from "../api";
import type { LocationResource, PageResponse } from "../api";
import { LocationCard } from "../components/LocationCard";
import { Pagination } from "../components/Pagination";

const PAGE_SIZE = 5;

export function LocationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<PageResponse<LocationResource> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get<PageResponse<LocationResource>>("/locations", {
        params: { page, size: PAGE_SIZE },
      })
      .then((res) => {
        if (!active) return;
        setData(res.data);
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
  }, [page, retry]);

  const changePage = (next: number) => {
    setLoading(true);
    setError("");
    setSearchParams({ page: String(next) });
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetry((r) => r + 1);
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Espacios del campus</h1>
        {data && <span className="text-sm text-gray-600">Total: {data.totalItems}</span>}
      </div>

      {loading && <p className="text-sm text-gray-600">Cargando espacios...</p>}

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

      {!loading && !error && data && (
        <>
          {data.items.length === 0 ? (
            <p className="rounded border p-4 text-sm text-gray-600">
              No hay espacios disponibles.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.items.map((loc) => (
                <LocationCard key={loc.id} location={loc} showLink />
              ))}
            </div>
          )}

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={changePage}
          />
        </>
      )}
    </section>
  );
}
