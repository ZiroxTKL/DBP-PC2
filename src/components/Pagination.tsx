interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Paginación" className="mt-6 flex items-center justify-center gap-4">
      <button
        type="button"
        className="rounded bg-black px-3 py-1 text-white disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </button>

      <span className="text-sm">
        Página {totalPages === 0 ? 0 : page} de {totalPages}
      </span>

      <button
        type="button"
        className="rounded bg-black px-3 py-1 text-white disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}

