import { useEffect, useMemo, useState } from "react";
import { getChapters } from "../api/bible";

export default function useChapters(bibleId, bookId) {
  const [state, setState] = useState({ key: "", data: null, error: null });
  const [selectedChapterId, setChapterId] = useState("");
  const key = bibleId && bookId ? `${bibleId}::${bookId}` : "";

  useEffect(() => {
    if (!key) return undefined;

    const controller = new AbortController();

    getChapters(bibleId, bookId, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          data: Array.isArray(response?.data) ? response.data : [],
          error: null,
        });
      })
      .catch((error) => {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setState({
          key,
          data: null,
          error: error?.message || "No se pudieron cargar los capítulos.",
        });
      });

    return () => controller.abort();
  }, [bibleId, bookId, key]);

  const current = state.key === key ? state : null;
  const chapters = useMemo(
    () => (Array.isArray(current?.data) ? current.data : []),
    [current?.data],
  );
  const chapterId = chapters.some((chapter) => chapter.id === selectedChapterId)
    ? selectedChapterId
    : (chapters[0]?.id ?? "");
  const loading = Boolean(key) && !current;

  return {
    chapters,
    chapterId,
    setChapterId: setSelectedChapterId,
    loading,
    error: current?.error ?? null,
  };
}
