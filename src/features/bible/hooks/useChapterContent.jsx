import { useEffect, useState } from "react";
import { getChapterHtml, getChapterVerses } from "../api/bible";

export default function useChapterContent(bibleId, chapterId) {
  const [state, setState] = useState({ key: "", data: null, error: null });
  const key = bibleId && chapterId ? `${bibleId}::${chapterId}` : "";

  useEffect(() => {
    if (!key) return undefined;

    const controller = new AbortController();

    Promise.all([
      getChapterHtml(bibleId, chapterId, { signal: controller.signal }),
      getChapterVerses(bibleId, chapterId, { signal: controller.signal }),
    ])
      .then(([htmlResponse, versesResponse]) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          data: {
            chapterHtml:
              htmlResponse?.data?.content ?? htmlResponse?.content ?? "",
            verses: Array.isArray(versesResponse?.data)
              ? versesResponse.data
              : [],
          },
          error: null,
        });
      })
      .catch((error) => {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setState({
          key,
          data: null,
          error: error?.message || "No se pudo cargar el capítulo.",
        });
      });

    return () => controller.abort();
  }, [bibleId, chapterId, key]);

  const current = state.key === key ? state : null;
  const chapterHtml = current?.data?.chapterHtml ?? "";
  const verses = Array.isArray(current?.data?.verses)
    ? current.data.verses
    : [];
  const loading = Boolean(key) && !current;

  return {
    chapterHtml,
    verses,
    loading,
    error: current?.error ?? null,
  };
}
