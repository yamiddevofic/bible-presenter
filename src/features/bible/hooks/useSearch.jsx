import { useCallback, useEffect, useRef, useState } from "react";
import { searchPassages } from "../api/bible";

const EMPTY_RESULT = {
  key: "",
  results: [],
  error: null,
  isReference: false,
};
const REFERENCE_PATTERN =
  /^([1-3]?\s?[A-Za-zÁÉÍÓÚÑáéíóúñ]+)\s+\d+(?::\d+(?:-\d+)?)?$/i;

function normalizeResults(response) {
  const payload = response?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.passages)) return payload.passages;
  if (Array.isArray(payload?.verses)) return payload.verses;
  return [];
}

export default function useSearch(bibleId) {
  const [query, setQueryValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [result, setResult] = useState(EMPTY_RESULT);
  const [searching, setSearching] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const clearSearch = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setQueryValue("");
    setSubmittedQuery("");
    setResult(EMPTY_RESULT);
    setSearching(false);
  }, []);

  const setQuery = useCallback((value) => {
    setQueryValue(value);
    if (value.trim() === "") {
      abortRef.current?.abort();
      abortRef.current = null;
      setSubmittedQuery("");
      setResult(EMPTY_RESULT);
      setSearching(false);
    }
  }, []);

  const doSearch = useCallback(
    async (event) => {
      event?.preventDefault?.();
      const trimmedQuery = query.trim();
      if (!bibleId || !trimmedQuery) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const requestKey = `${bibleId}::${trimmedQuery}`;
      const isReference = REFERENCE_PATTERN.test(trimmedQuery);

      setSubmittedQuery(trimmedQuery);
      setSearching(true);
      setResult({
        key: requestKey,
        results: [],
        error: null,
        isReference,
      });

      try {
        const response = await searchPassages(bibleId, trimmedQuery, 30, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          results: normalizeResults(response),
          error: null,
          isReference,
        });
      } catch (error) {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setResult({
          key: requestKey,
          results: [],
          error: error?.message || "No se pudo completar la búsqueda.",
          isReference,
        });
      } finally {
        if (abortRef.current === controller) setSearching(false);
      }
    },
    [bibleId, query],
  );

  const currentKey = `${bibleId}::${submittedQuery}`;
  const current =
    submittedQuery && result.key === currentKey ? result : EMPTY_RESULT;

  return {
    query,
    setQuery,
    submittedQuery,
    searching,
    results: current.results,
    error: current.error,
    isReference: current.isReference,
    doSearch,
    clearSearch,
  };
}
