import { useEffect, useMemo, useState } from "react";
import { getBibles } from "../api/bible";

function sortBibles(list) {
  return [...list].sort((a, b) => {
    const language = (a.language?.name || "").localeCompare(
      b.language?.name || "",
      "es",
    );
    if (language !== 0) return language;
    return (a.name || "").localeCompare(b.name || "", "es");
  });
}

export default function useBibles(langFilter = "all") {
  const [state, setState] = useState({ data: null, error: null });
  const [selectedBibleId, setBibleId] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getBibles({ signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        const list = Array.isArray(response?.data) ? response.data : [];
        setState({ data: list, error: null });
      })
      .catch((error) => {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setState({
          data: null,
          error: error?.message || "No se pudieron cargar las versiones.",
        });
      });

    return () => controller.abort();
  }, []);

  const allBibles = state.data;
  const bibles = useMemo(() => {
    const list = Array.isArray(allBibles) ? allBibles : [];
    const filtered =
      langFilter === "all"
        ? list
        : list.filter((bible) => bible.language?.id === langFilter);
    return sortBibles(filtered.length ? filtered : list);
  }, [allBibles, langFilter]);

  const preferredLanguage = langFilter !== "all" ? langFilter : "spa";
  const preferredBible = useMemo(() => {
    return (
      bibles.find((bible) => bible.language?.id === preferredLanguage) ||
      bibles.find((bible) => bible.language?.id === "spa") ||
      bibles[0] ||
      null
    );
  }, [bibles, preferredLanguage]);

  const bibleId = bibles.some((bible) => bible.id === selectedBibleId)
    ? selectedBibleId
    : (preferredBible?.id ?? "");
  const loading = state.data === null && !state.error;

  return {
    bibles,
    bibleId,
    setBibleId: setSelectedBibleId,
    loading,
    error: state.error,
  };
}
