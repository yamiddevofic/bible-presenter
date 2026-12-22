import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Moon,
  Sun,
  X,
} from "lucide-react";
import Presenter from "./components/presenter/Presenter";
import Button from "./components/ui/Button";
import { PlaylistProvider, usePlaylist } from "./store/PlaylistContext";
import useBibles from "./features/bible/hooks/useBibles";
import useBooks from "./features/bible/hooks/useBooks";
import useChapters from "./features/bible/hooks/useChapters";
import useChapterContent from "./features/bible/hooks/useChapterContent";
import useSearch from "./features/bible/hooks/useSearch";
import Controls from "./features/bible/components/Controls";
import ChaptersList from "./features/bible/components/ChaptersList";
import VersesGrid from "./features/bible/components/VersesGrid";
import PlaylistPanel from "./features/bible/components/PlaylistPanel";
import { getVerseHtml } from "./features/bible/api/bible";
import {
  buildVerseHtml,
  parseVerseIds,
  stripHtml,
} from "./features/bible/utils/verseIds";

function AppInner() {
  const {
    bibles,
    bibleId,
    setBibleId,
    loading: biblesLoading,
    error: biblesError,
  } = useBibles("spa");
  const {
    books,
    bookId,
    setBookId,
    loading: booksLoading,
    error: booksError,
  } = useBooks(bibleId);
  const {
    chapters,
    chapterId,
    setChapterId,
    loading: chaptersLoading,
    error: chaptersError,
  } = useChapters(bibleId, bookId);
  const {
    verses,
    loading: contentLoading,
    error: contentError,
  } = useChapterContent(bibleId, chapterId);
  const {
    query,
    setQuery,
    submittedQuery,
    searching,
    results,
    error: searchError,
    isReference,
    doSearch,
    clearSearch,
  } = useSearch(bibleId);

  const {
    playlist,
    currentIndex,
    setCurrentIndex,
    presenting,
    theme,
    showRef,
    setShowRef,
    addItem,
    addItems,
    removeItem,
    clear,
    next,
    prev,
    start,
    stop,
    toggleTheme,
  } = usePlaylist();

  const [pendingIds, setPendingIds] = useState([]);
  const pendingRef = useRef(new Set());
  const [addingAll, setAddingAll] = useState(false);
  const addingAllRef = useRef(false);
  const [actionError, setActionError] = useState("");

  const addedIds = useMemo(
    () => playlist.map((item) => item.id),
    [playlist],
  );

  const handleBibleChange = useCallback(
    (nextId) => {
      clearSearch();
      setActionError("");
      setBibleId(nextId);
    },
    [clearSearch, setBibleId],
  );

  const handleBookChange = useCallback(
    (nextId) => {
      clearSearch();
      setActionError("");
      setBookId(nextId);
    },
    [clearSearch, setBookId],
  );

  const handleChapterChange = useCallback(
    (nextId) => {
      clearSearch();
      setActionError("");
      setChapterId(nextId);
    },
    [clearSearch, setChapterId],
  );

  const handleQueryChange = useCallback(
    (value) => {
      setActionError("");
      setQuery(value);
    },
    [setQuery],
  );

  const handleClearSearch = useCallback(() => {
    setActionError("");
    clearSearch();
  }, [clearSearch]);

  const addVerses = useCallback(
    async (input, { bulk = false } = {}) => {
      if (!bibleId) {
        setActionError("Selecciona una versión antes de añadir versículos.");
        return;
      }

      if (bulk) {
        if (addingAllRef.current) return;
        addingAllRef.current = true;
        setAddingAll(true);
      }

      let candidates = [];

      try {
        const sources = Array.isArray(input) ? input : [input];
        const sourceRefs = new Map();

        for (const source of sources) {
          const sourceIds = parseVerseIds(source);
          for (const id of sourceIds) {
            if (!sourceRefs.has(id)) {
              const fallbackReference =
                sourceIds.length === 1
                  ? source?.reference || id
                  : id;
              sourceRefs.set(id, fallbackReference);
            }
          }
        }

        const seen = new Set(playlist.map((item) => item.id));
        candidates = [...sourceRefs.keys()].filter((id) => {
          if (!id || seen.has(id) || pendingRef.current.has(id)) return false;
          seen.add(id);
          return true;
        });

        if (!candidates.length) return;

        for (const id of candidates) pendingRef.current.add(id);
        setPendingIds((current) => [
          ...new Set([...current, ...candidates]),
        ]);
        setActionError("");

        const items = [];
        const failures = [];
        const useLocalContent =
          !Array.isArray(input) &&
          parseVerseIds(input).length === 1 &&
          candidates.length === 1;

        if (useLocalContent) {
          const id = candidates[0];
          let html = buildVerseHtml(input);
          let reference = sourceRefs.get(id) || id;

          if (!html) {
            try {
              const response = await getVerseHtml(bibleId, id);
              const payload = response?.data ?? response;
              html = payload?.content ?? payload?.html ?? "";
              reference = payload?.reference || reference;
            } catch (error) {
              if (error?.name === "AbortError") return;
              failures.push(id);
            }
          }

          if (html) {
            items.push({
              id,
              reference,
              html,
              text: stripHtml(html),
            });
          } else if (!failures.includes(id)) {
            failures.push(id);
          }
        } else {
          for (const id of candidates) {
            try {
              const response = await getVerseHtml(bibleId, id);
              const payload = response?.data ?? response;
              const html = payload?.content ?? payload?.html ?? "";

              if (!html) {
                failures.push(id);
                continue;
              }

              items.push({
                id,
                reference: payload?.reference || sourceRefs.get(id) || id,
                html,
                text: stripHtml(html),
              });
            } catch (error) {
              if (error?.name === "AbortError") return;
              failures.push(id);
            }
          }
        }

        if (items.length === 1) addItem(items[0]);
        else if (items.length > 1) addItems(items);

        if (failures.length) {
          setActionError(
            `No se ${
              failures.length === 1 ? "pudo añadir 1 versículo" : `pudieron añadir ${failures.length} versículos`
            }. Inténtalo de nuevo.`,
          );
        } else if (!items.length) {
          setActionError(
            "No se pudo añadir el versículo. Inténtalo de nuevo.",
          );
        }
      } catch (error) {
        if (error?.name !== "AbortError") {
          setActionError(
            error?.message || "No se pudo añadir el versículo.",
          );
        }
      } finally {
        if (candidates.length) {
          for (const id of candidates) pendingRef.current.delete(id);
          setPendingIds((current) =>
            current.filter((id) => !candidates.includes(id)),
          );
        }
        if (bulk) {
          addingAllRef.current = false;
          setAddingAll(false);
        }
      }
    },
    [addItem, addItems, bibleId, playlist],
  );

  const handleAddVerse = useCallback(
    (verse) => addVerses(verse, { bulk: false }),
    [addVerses],
  );

  const handleAddAll = useCallback(
    (list) => {
      if (!Array.isArray(list) || list.length === 0) return;
      addVerses(list, { bulk: true });
    },
    [addVerses],
  );

  const exitFullscreen = useCallback(() => {
    if (typeof document === "undefined" || !document.fullscreenElement) return;
    try {
      const result = document.exitFullscreen?.();
      result?.catch?.(() => {});
    } catch {
      // Ignore fullscreen errors from restricted environments.
    }
  }, []);

  const handleStart = useCallback(() => {
    if (!playlist.length) return;
    if (typeof document !== "undefined") {
      try {
        const result = document.documentElement.requestFullscreen?.();
        result?.catch?.(() => {});
      } catch {
        // Continue presenting even when fullscreen is unavailable.
      }
    }
    start();
  }, [playlist.length, start]);

  const handleStop = useCallback(() => {
    stop();
    exitFullscreen();
  }, [exitFullscreen, stop]);

  const hasActiveSearch = submittedQuery.trim().length > 0;
  const versesToShow = hasActiveSearch ? results : verses;
  const gridLoading = hasActiveSearch
    ? searching
    : biblesLoading || booksLoading || chaptersLoading || contentLoading;
  const gridError = hasActiveSearch ? searchError : contentError;
  const globalError = biblesError || booksError;

  const selectedBook = books.find((book) => book.id === bookId);
  const selectedChapter = chapters.find(
    (chapter) => chapter.id === chapterId,
  );
  const chapterLabel =
    selectedChapter?.reference ||
    selectedChapter?.name ||
    selectedChapter?.id ||
    "";
  const gridTitle = hasActiveSearch
    ? "Resultados de búsqueda"
    : "Versículos";
  const gridSubtitle = hasActiveSearch
    ? `Resultados para “${submittedQuery}”`
    : [selectedBook?.name, chapterLabel].filter(Boolean).join(" · ");

  let emptyMessage = "No hay versículos para mostrar.";
  if (hasActiveSearch) {
    emptyMessage = `No se encontraron resultados para “${submittedQuery}”.`;
  } else if (biblesError || booksError) {
    emptyMessage = "No se pudo cargar el contenido. Revisa el aviso de error.";
  } else if (!bibleId) {
    emptyMessage =
      "No hay versiones disponibles. Revisa tu clave de API.Bible.";
  } else if (!bookId) {
    emptyMessage = "No hay libros disponibles para esta versión.";
  } else if (!chapterId) {
    emptyMessage = "No hay capítulos disponibles para este libro.";
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-icc-purple text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Bible Presenter
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Presentaciones modernas para iglesias
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Cambiar a tema claro"
                : "Cambiar a tema oscuro"
            }
            title={
              theme === "dark"
                ? "Cambiar a tema claro"
                : "Cambiar a tema oscuro"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {theme === "dark" ? "Tema claro" : "Tema oscuro"}
            </span>
          </Button>
        </header>

        {globalError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-icc-red/25 bg-icc-red/5 p-4 text-sm text-icc-red dark:border-icc-red/30 dark:bg-icc-red/10 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="min-w-0">{globalError}</p>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-icc-yellow/40 bg-icc-yellow/10 p-4 text-sm text-amber-800 dark:border-icc-yellow/30 dark:bg-icc-yellow/10 dark:text-amber-200"
          >
            <div className="flex min-w-0 items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="min-w-0">{actionError}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActionError("")}
              aria-label="Cerrar aviso"
              title="Cerrar aviso"
              className="shrink-0 px-2 text-amber-800 hover:bg-icc-yellow/15 dark:text-amber-200"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <Controls
          bibles={bibles}
          bibleId={bibleId}
          onBibleChange={handleBibleChange}
          books={books}
          bookId={bookId}
          onBookChange={handleBookChange}
          query={query}
          onQueryChange={handleQueryChange}
          onSearch={doSearch}
          onClearSearch={handleClearSearch}
          searching={searching}
          hasActiveSearch={hasActiveSearch}
          loadingBibles={biblesLoading}
          loadingBooks={booksLoading}
        />

        <main className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <VersesGrid
              verses={versesToShow}
              title={gridTitle}
              subtitle={gridSubtitle}
              onAdd={handleAddVerse}
              onAddAll={handleAddAll}
              addedIds={addedIds}
              pendingIds={pendingIds}
              loading={gridLoading}
              error={gridError}
              addingAll={addingAll}
              isReference={hasActiveSearch && isReference}
              emptyMessage={emptyMessage}
            />
          </div>

          <aside className="flex flex-col gap-6 lg:col-span-4">
            <ChaptersList
              chapters={chapters}
              currentId={chapterId}
              onSelect={handleChapterChange}
              loading={chaptersLoading}
              error={chaptersError}
            />
            <PlaylistPanel
              playlist={playlist}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
              onRemove={removeItem}
              onClear={clear}
              onStart={handleStart}
              onStop={handleStop}
              presenting={presenting}
              showRef={showRef}
              onToggleShowRef={setShowRef}
            />
          </aside>
        </main>

        <footer className="mt-auto pt-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Presentador bíblico moderno · API.Bible
        </footer>
      </div>

      <Presenter
        open={presenting}
        onClose={handleStop}
        slides={playlist}
        index={currentIndex}
        onPrev={prev}
        onNext={next}
        showRef={showRef}
        onToggleShowRef={setShowRef}
        theme={theme}
      />
    </div>
  );
}

export default function App() {
  return (
    <PlaylistProvider>
      <AppInner />
    </PlaylistProvider>
  );
}
