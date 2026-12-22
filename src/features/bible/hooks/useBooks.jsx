import { useEffect, useMemo, useState } from "react";
import { getBooks } from "../api/bible";

export default function useBooks(bibleId) {
  const [state, setState] = useState({ key: "", data: null, error: null });
  const [selectedBookId, setBookId] = useState("");

  useEffect(() => {
    if (!bibleId) return undefined;

    const controller = new AbortController();

    getBooks(bibleId, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        setState({
          key: bibleId,
          data: Array.isArray(response?.data) ? response.data : [],
          error: null,
        });
      })
      .catch((error) => {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setState({
          key: bibleId,
          data: null,
          error: error?.message || "No se pudieron cargar los libros.",
        });
      });

    return () => controller.abort();
  }, [bibleId]);

  const current = state.key === bibleId ? state : null;
  const books = useMemo(
    () => (Array.isArray(current?.data) ? current.data : []),
    [current?.data],
  );
  const fallbackBook = useMemo(() => {
    return books.find((book) => book.id?.startsWith("GEN")) || books[0] || null;
  }, [books]);
  const bookId = books.some((book) => book.id === selectedBookId)
    ? selectedBookId
    : (fallbackBook?.id ?? "");
  const loading = Boolean(bibleId) && !current;

  return {
    books,
    bookId,
    setBookId: setSelectedBookId,
    loading,
    error: current?.error ?? null,
  };
}
