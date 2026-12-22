import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Keyboard,
  X,
} from "lucide-react";

const HIDE_DELAY_MS = 3000;

function isInteractiveTarget(target) {
  return (
    target instanceof HTMLElement &&
    Boolean(
      target.closest(
        "button, a, input, textarea, select, [contenteditable='true']",
      ),
    )
  );
}

function PresenterStage({
  slides,
  index,
  onPrev,
  onNext,
  showRef,
  onToggleShowRef,
  theme,
  onClose,
}) {
  const [controlsVisible, setControlsVisible] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [activityTick, setActivityTick] = useState(0);
  const lastPointerWake = useRef(0);
  const wasFullscreen = useRef(Boolean(document.fullscreenElement));

  const total = slides.length;
  const safeIndex = total > 0 ? Math.min(Math.max(index, 0), total - 1) : 0;
  const slide = slides[safeIndex] ?? null;
  const isDark = theme === "dark";

  const wakeControls = useCallback(() => {
    setControlsVisible(true);
    setActivityTick((tick) => tick + 1);
  }, []);

  const handlePointerActivity = useCallback(() => {
    const now = Date.now();
    if (now - lastPointerWake.current < 400) return;
    lastPointerWake.current = now;
    wakeControls();
  }, [wakeControls]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (helpOpen) return undefined;
    const timer = window.setTimeout(() => {
      setControlsVisible(false);
    }, HIDE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [activityTick, helpOpen, safeIndex]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        wasFullscreen.current = true;
      } else if (wasFullscreen.current) {
        wasFullscreen.current = false;
        onClose();
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key;
      const lowerKey = key.toLowerCase();

      if (key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (lowerKey === "b") {
        event.preventDefault();
        wakeControls();
        onToggleShowRef(!showRef);
        return;
      }

      if (key === "?" || lowerKey === "h") {
        event.preventDefault();
        wakeControls();
        setHelpOpen((open) => !open);
        return;
      }

      if (
        key === "ArrowRight" ||
        key === "PageDown" ||
        key === " "
      ) {
        if (key === " " && isInteractiveTarget(event.target)) return;
        event.preventDefault();
        wakeControls();
        onNext();
        return;
      }

      if (key === "ArrowLeft" || key === "PageUp") {
        event.preventDefault();
        wakeControls();
        onPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onNext, onPrev, onToggleShowRef, showRef, wakeControls]);

  const controlsVisibility = controlsVisible
    ? "opacity-100"
    : "pointer-events-none opacity-0";

  const chromeButton = `inline-flex h-10 items-center justify-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-icc-yellow/80 ${
    isDark
      ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
      : "border-slate-300/80 bg-white/70 text-slate-700 hover:bg-white"
  }`;

  const navButton = `inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-icc-yellow/80 disabled:pointer-events-none disabled:opacity-30 ${
    isDark
      ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
      : "border-slate-300/80 bg-white/70 text-slate-700 hover:bg-white"
  }`;

  const slideHtml = typeof slide?.html === "string" ? slide.html.trim() : "";
  const progress = total > 0 ? ((safeIndex + 1) / total) * 100 : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentación"
      onPointerMove={handlePointerActivity}
      onFocusCapture={wakeControls}
      className={`fixed inset-0 z-[100] flex select-none flex-col overflow-hidden ${
        isDark
          ? "bg-slate-950 text-slate-50"
          : "bg-[#f7f4ee] text-slate-900"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -left-36 top-[-8rem] h-[26rem] w-[26rem] rounded-full blur-3xl ${
          isDark ? "bg-icc-purple/30" : "bg-icc-blue/10"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-40 bottom-[-10rem] h-[30rem] w-[30rem] rounded-full blur-3xl ${
          isDark ? "bg-icc-blue/20" : "bg-icc-yellow/20"
        }`}
      />

      <div className="absolute inset-x-0 top-0 z-20 h-1 bg-black/5 dark:bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-icc-blue via-icc-purple to-icc-yellow transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <header
        className={`relative z-10 flex items-center justify-between gap-4 px-4 pb-2 pt-5 transition-opacity duration-300 sm:px-8 ${controlsVisibility}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="/church.svg" alt="" className="h-8 w-8 shrink-0" />
          <span
            className={`truncate text-sm font-semibold tracking-tight ${
              isDark ? "text-white/90" : "text-slate-800"
            }`}
          >
            Bible Presenter
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleShowRef(!showRef)}
            className={chromeButton}
            aria-pressed={showRef}
            title="Mostrar u ocultar referencia (B)"
          >
            {showRef ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Referencia</span>
          </button>
          <button
            type="button"
            onClick={() => {
              wakeControls();
              setHelpOpen((open) => !open);
            }}
            className={`${chromeButton} w-10 px-0`}
            aria-label="Mostrar atajos de teclado"
            aria-pressed={helpOpen}
            title="Atajos de teclado (?)"
          >
            <Keyboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`${chromeButton} w-10 px-0`}
            aria-label="Cerrar presentación"
            title="Cerrar (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="scrollbar-thin relative z-10 flex flex-1 items-center justify-center overflow-y-auto px-5 py-8 sm:px-10 lg:px-16">
        {slide ? (
          <article
            key={`${slide.id ?? safeIndex}-${safeIndex}`}
            className="animate-slide-up mx-auto w-full max-w-6xl text-center"
          >
            {showRef && slide.reference && (
              <p
                className={`mb-6 text-xs font-semibold uppercase tracking-[0.32em] sm:text-sm ${
                  isDark ? "text-icc-yellow" : "text-icc-blue"
                }`}
              >
                {slide.reference}
              </p>
            )}

            <div
              className={`verse-html font-serif text-2xl leading-[1.55] tracking-tight sm:text-4xl lg:text-5xl xl:text-[3.5rem] ${
                isDark ? "text-slate-50" : "text-slate-900"
              }`}
            >
              {slideHtml ? (
                <div dangerouslySetInnerHTML={{ __html: slideHtml }} />
              ) : (
                <p>{slide.text || "Sin contenido para mostrar."}</p>
              )}
            </div>

            {showRef && slide.reference && (
              <div
                className={`mx-auto mt-8 h-px w-20 ${
                  isDark ? "bg-white/25" : "bg-slate-300"
                }`}
              />
            )}
          </article>
        ) : (
          <p
            className={`text-lg ${isDark ? "text-slate-400" : "text-slate-500"}`}
          >
            No hay contenido para presentar.
          </p>
        )}
      </main>

      <footer
        className={`relative z-10 flex items-center justify-center gap-5 pb-7 pt-2 transition-opacity duration-300 sm:pb-9 ${controlsVisibility}`}
      >
        <button
          type="button"
          onClick={() => {
            wakeControls();
            onPrev();
          }}
          disabled={safeIndex <= 0}
          className={navButton}
          aria-label="Versículo anterior"
          title="Anterior (←)"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <span
          className={`min-w-24 text-center text-sm font-medium tabular-nums ${
            isDark ? "text-white/70" : "text-slate-500"
          }`}
        >
          {total > 0 ? `${safeIndex + 1} / ${total}` : "0 / 0"}
        </span>

        <button
          type="button"
          onClick={() => {
            wakeControls();
            onNext();
          }}
          disabled={total === 0 || safeIndex >= total - 1}
          className={navButton}
          aria-label="Siguiente versículo"
          title="Siguiente (→)"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </footer>

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Atajos de teclado"
          className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              isDark
                ? "border-white/10 bg-slate-900 text-slate-100"
                : "border-slate-200 bg-white text-slate-900"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold">Atajos de teclado</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-icc-yellow/80 ${
                  isDark
                    ? "text-slate-400 hover:bg-white/10 hover:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
                aria-label="Cerrar ayuda"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ["→ / Page Down / Espacio", "Siguiente versículo"],
                ["← / Page Up", "Versículo anterior"],
                ["B", "Mostrar u ocultar la referencia"],
                ["? / H", "Mostrar u ocultar esta ayuda"],
                ["Esc", "Salir de la presentación"],
              ].map(([shortcut, action]) => (
                <div
                  key={shortcut}
                  className="flex items-center justify-between gap-4"
                >
                  <dt
                    className={`font-mono text-xs ${
                      isDark ? "text-icc-yellow" : "text-icc-blue"
                    }`}
                  >
                    {shortcut}
                  </dt>
                  <dd
                    className={`text-right ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {action}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Presenter({ open, ...props }) {
  if (!open) return null;
  return <PresenterStage {...props} />;
}
