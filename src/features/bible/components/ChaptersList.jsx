import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";

const PAGE_SIZE = 20;

function chapterLabel(chapter) {
  return chapter?.number ?? chapter?.reference ?? chapter?.id ?? "";
}

export default function ChaptersList({
  chapters,
  currentId,
  onSelect,
  loading,
  error,
}) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(chapters.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(page, 0), totalPages - 1);
  const start = safePage * PAGE_SIZE;
  const visibleChapters = chapters.slice(start, start + PAGE_SIZE);

  return (
    <Card as="section" className="animate-slide-up p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-icc-blue/10 text-icc-blue dark:bg-icc-blue/20 dark:text-sky-300">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Capítulos
            </h2>
            {!loading && !error && chapters.length > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chapters.length} en total
              </p>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-5 gap-2" aria-label="Cargando capítulos">
          {Array.from({ length: 15 }).map((_, index) => (
            <div
              key={index}
              className="h-9 animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-icc-red/25 bg-icc-red/5 p-3 text-sm text-icc-red dark:border-icc-red/30 dark:bg-icc-red/10 dark:text-red-300"
        >
          <X className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      ) : chapters.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No hay capítulos disponibles.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-5 gap-2">
            {visibleChapters.map((chapter) => {
              const active = chapter.id === currentId;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelect(chapter.id)}
                  aria-current={active ? "true" : undefined}
                  title={chapter.reference || chapter.id}
                  className={`flex h-9 items-center justify-center rounded-xl border text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-icc-blue/50 ${
                    active
                      ? "border-icc-blue bg-icc-blue text-white shadow-sm shadow-icc-blue/25"
                      : "border-slate-200 bg-white/70 text-slate-700 hover:border-icc-blue/40 hover:bg-icc-blue/5 hover:text-icc-blue dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-icc-blue/50 dark:hover:bg-icc-blue/10 dark:hover:text-sky-300"
                  }`}
                >
                  {chapterLabel(chapter)}
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPage(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
                aria-label="Capítulos anteriores"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Página {safePage + 1} de {totalPages}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPage(Math.min(totalPages - 1, safePage + 1))}
                disabled={safePage >= totalPages - 1}
                aria-label="Capítulos siguientes"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
