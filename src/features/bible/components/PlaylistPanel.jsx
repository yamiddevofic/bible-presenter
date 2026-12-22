import {
  Eye,
  EyeOff,
  List,
  Play,
  Square,
  Trash2,
  X,
} from "lucide-react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import { stripHtml } from "../utils/verseIds";

export default function PlaylistPanel({
  playlist,
  currentIndex,
  setCurrentIndex,
  onRemove,
  onClear,
  onStart,
  onStop,
  presenting,
  showRef,
  onToggleShowRef,
}) {
  return (
    <Card as="section" className="animate-slide-up p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-icc-purple/10 text-icc-purple dark:bg-icc-purple/25 dark:text-violet-300">
            <List className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Lista de presentación
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {playlist.length} {playlist.length === 1 ? "versículo" : "versículos"}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          disabled={playlist.length === 0 || presenting}
          aria-label="Vaciar lista"
          title="Vaciar lista"
          className="px-2.5 text-icc-red hover:bg-icc-red/10 hover:text-icc-red dark:text-red-300 dark:hover:bg-icc-red/15"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={showRef}
        onClick={() => onToggleShowRef(!showRef)}
        className="mb-4 flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/60 px-3 py-2.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:bg-slate-900"
      >
        <span className="flex items-center gap-2">
          {showRef ? (
            <Eye className="h-4 w-4 text-icc-blue dark:text-sky-300" />
          ) : (
            <EyeOff className="h-4 w-4 text-slate-400" />
          )}
          Mostrar referencia
        </span>
        <span
          className={`relative h-5 w-9 rounded-full transition-colors ${
            showRef ? "bg-icc-blue" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
              showRef ? "translate-x-[18px]" : "translate-x-0.5"
            }`}
          />
        </span>
      </button>

      {playlist.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Añade versículos para preparar tu presentación.
        </p>
      ) : (
        <ul className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-1">
          {playlist.map((item, index) => {
            const active = index === currentIndex;
            const snippet = item.text?.trim() || stripHtml(item.html);
            return (
              <li
                key={item.id}
                className={`flex items-stretch gap-1 rounded-xl border transition-colors ${
                  active
                    ? "border-icc-blue/50 bg-icc-blue/5 dark:border-icc-blue/60 dark:bg-icc-blue/15"
                    : "border-slate-200 bg-white/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/30 dark:hover:border-slate-700"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  disabled={presenting}
                  aria-current={active ? "true" : undefined}
                  className="flex min-w-0 flex-1 items-start gap-3 rounded-l-xl px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-icc-blue/50 disabled:cursor-default"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      active
                        ? "bg-icc-blue text-white"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.reference || item.id}
                    </span>
                    {snippet && (
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                        {snippet}
                      </span>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Quitar ${item.reference || item.id} de la lista`}
                  title="Quitar"
                  className="flex w-9 shrink-0 items-center justify-center rounded-r-xl text-slate-400 transition-colors hover:bg-icc-red/10 hover:text-icc-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-icc-red/40 dark:hover:bg-icc-red/15 dark:hover:text-red-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4 flex items-center gap-2">
        {presenting ? (
          <Button
            type="button"
            variant="danger"
            onClick={onStop}
            className="flex-1"
          >
            <Square className="h-4 w-4" />
            Detener presentación
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onStart}
            disabled={playlist.length === 0}
            className="flex-1"
          >
            <Play className="h-4 w-4" />
            Presentar
          </Button>
        )}
      </div>
    </Card>
  );
}
