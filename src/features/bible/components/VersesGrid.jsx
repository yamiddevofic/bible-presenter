import { useMemo } from "react";
import { Check, Plus, PlusCircle } from "lucide-react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import {
  buildVerseHtml,
  parseVerseIds,
} from "../utils/verseIds";

function verseHtml(verse) {
  const html = buildVerseHtml(verse);
  return html || "<p></p>";
}

export default function VersesGrid({
  verses,
  title,
  subtitle,
  onAdd,
  onAddAll,
  addedIds,
  pendingIds,
  loading,
  error,
  addingAll,
  isReference,
  emptyMessage,
}) {
  const addedSet = useMemo(() => new Set(addedIds), [addedIds]);
  const pendingSet = useMemo(() => new Set(pendingIds), [pendingIds]);
  const verseIdsList = useMemo(
    () => verses.map((verse) => parseVerseIds(verse)),
    [verses],
  );
  const allAdded =
    verseIdsList.length > 0 &&
    verseIdsList.every(
      (ids) => ids.length > 0 && ids.every((id) => addedSet.has(id)),
    );

  return (
    <Card as="section" className="animate-slide-up p-4 sm:p-5 lg:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
          {isReference && (
            <p className="mt-2 inline-flex rounded-full bg-icc-yellow/15 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-icc-yellow/10 dark:text-amber-300">
              Pasaje directo
            </p>
          )}
        </div>

        {onAddAll && !loading && !error && verses.length > 1 && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onAddAll(verses)}
            disabled={addingAll || allAdded}
            className="shrink-0 self-start"
          >
            {addingAll ? (
              <Spinner className="h-4 w-4" label="Añadiendo" />
            ) : allAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <PlusCircle className="h-4 w-4" />
            )}
            <span>
              {addingAll
                ? "Añadiendo..."
                : allAdded
                  ? "Todo añadido"
                  : "Añadir todo"}
            </span>
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3" aria-label="Cargando versículos">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800"
            >
              <div className="mb-3 h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-icc-red/25 bg-icc-red/5 p-4 text-sm text-icc-red dark:border-icc-red/30 dark:bg-icc-red/10 dark:text-red-300"
        >
          {error}
        </div>
      ) : verses.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {emptyMessage || "No hay versículos para mostrar."}
        </p>
      ) : (
        <div className="space-y-3">
          {verses.map((verse, index) => {
            const ids = verseIdsList[index];
            const isAdded =
              ids.length > 0 && ids.every((id) => addedSet.has(id));
            const isPending = ids.some((id) => pendingSet.has(id));
            const disabled = isAdded || isPending || ids.length === 0;
            const reference =
              verse.reference || verse.id || `Versículo ${index + 1}`;

            return (
              <article
                key={verse.id || `${reference}-${index}`}
                className="animate-verse-in rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm transition-colors hover:border-icc-blue/30 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-icc-blue/40 sm:p-5"
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-icc-blue dark:text-sky-300">
                      {reference}
                    </p>
                    <div
                      className="verse-html font-serif text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base"
                      dangerouslySetInnerHTML={{ __html: verseHtml(verse) }}
                    />
                  </div>

                  <Button
                    type="button"
                    variant={isAdded ? "outline" : "primary"}
                    size="sm"
                    onClick={() => onAdd(verse)}
                    disabled={disabled}
                    aria-label={
                      isAdded
                        ? `${reference} ya está en la lista`
                        : `Añadir ${reference} a la lista`
                    }
                    className="shrink-0"
                  >
                    {isPending ? (
                      <Spinner className="h-3.5 w-3.5" label="Añadiendo" />
                    ) : isAdded ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {isPending
                        ? "Añadiendo..."
                        : isAdded
                          ? "Añadido"
                          : "Añadir"}
                    </span>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}
