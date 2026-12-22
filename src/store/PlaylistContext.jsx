import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

const Ctx = createContext(null);
const THEME_KEY = "bp-theme";

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // localStorage may be unavailable
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

const initialState = {
  playlist: [],
  currentIndex: 0,
  presenting: false,
  theme: getInitialTheme(),
  showRef: true,
};

function clampIndex(index, length) {
  if (length <= 0) return 0;
  return Math.max(0, Math.min(index, length - 1));
}

function reducer(state, action) {
  switch (action.type) {
    case "ADD_MANY": {
      const seen = new Set(state.playlist.map((s) => s.id));
      const incoming = [];
      for (const item of action.items || []) {
        if (!item?.id || seen.has(item.id)) continue;
        seen.add(item.id);
        incoming.push(item);
      }
      if (!incoming.length) return state;
      return { ...state, playlist: [...state.playlist, ...incoming] };
    }
    case "ADD_ONE": {
      if (!action.item?.id) return state;
      if (state.playlist.some((s) => s.id === action.item.id)) return state;
      return { ...state, playlist: [...state.playlist, action.item] };
    }
    case "REMOVE": {
      const idx = state.playlist.findIndex((s) => s.id === action.id);
      if (idx === -1) return state;
      const playlist = state.playlist.filter((s) => s.id !== action.id);
      const currentIndex = clampIndex(
        idx < state.currentIndex ? state.currentIndex - 1 : state.currentIndex,
        playlist.length,
      );
      return {
        ...state,
        playlist,
        currentIndex,
        presenting: playlist.length ? state.presenting : false,
      };
    }
    case "CLEAR":
      return {
        ...state,
        playlist: [],
        currentIndex: 0,
        presenting: false,
      };
    case "SET_INDEX":
      return {
        ...state,
        currentIndex: clampIndex(action.index, state.playlist.length),
      };
    case "NEXT": {
      if (!state.playlist.length) return state;
      return {
        ...state,
        currentIndex: clampIndex(state.currentIndex + 1, state.playlist.length),
      };
    }
    case "PREV": {
      if (!state.playlist.length) return state;
      return {
        ...state,
        currentIndex: clampIndex(state.currentIndex - 1, state.playlist.length),
      };
    }
    case "START":
      if (!state.playlist.length) return state;
      return {
        ...state,
        presenting: true,
        currentIndex:
          action.index === undefined
            ? clampIndex(state.currentIndex, state.playlist.length)
            : clampIndex(action.index, state.playlist.length),
      };
    case "STOP":
      return { ...state, presenting: false };
    case "SET_THEME":
      return { ...state, theme: action.theme === "dark" ? "dark" : "light" };
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "SET_SHOW_REF":
      return { ...state, showRef: Boolean(action.value) };
    default:
      return state;
  }
}

export function PlaylistProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    try {
      window.localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // ignore persistence failures
    }
  }, [state.theme]);

  const addItem = useCallback((item) => {
    dispatch({ type: "ADD_ONE", item });
  }, []);

  const addItems = useCallback((items) => {
    dispatch({ type: "ADD_MANY", items });
  }, []);

  const removeItem = useCallback((id) => {
    dispatch({ type: "REMOVE", id });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const setCurrentIndex = useCallback((value) => {
    dispatch({
      type: "SET_INDEX",
      index: typeof value === "function" ? value(state.currentIndex) : value,
    });
  }, [state.currentIndex]);

  const next = useCallback(() => dispatch({ type: "NEXT" }), []);
  const prev = useCallback(() => dispatch({ type: "PREV" }), []);
  const start = useCallback(
    (index) => dispatch({ type: "START", index }),
    [],
  );
  const stop = useCallback(() => dispatch({ type: "STOP" }), []);
  const toggleTheme = useCallback(() => dispatch({ type: "TOGGLE_THEME" }), []);
  const setTheme = useCallback(
    (theme) => dispatch({ type: "SET_THEME", theme }),
    [],
  );
  const setShowRef = useCallback(
    (value) => dispatch({ type: "SET_SHOW_REF", value }),
    [],
  );

  const value = useMemo(
    () => ({
      playlist: state.playlist,
      currentIndex: state.currentIndex,
      presenting: state.presenting,
      theme: state.theme,
      showRef: state.showRef,
      dispatch,
      addItem,
      addItems,
      removeItem,
      clear,
      setCurrentIndex,
      next,
      prev,
      start,
      stop,
      toggleTheme,
      setTheme,
      setShowRef,
    }),
    [
      state.playlist,
      state.currentIndex,
      state.presenting,
      state.theme,
      state.showRef,
      addItem,
      addItems,
      removeItem,
      clear,
      setCurrentIndex,
      next,
      prev,
      start,
      stop,
      toggleTheme,
      setTheme,
      setShowRef,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePlaylist = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePlaylist must be used within PlaylistProvider");
  return ctx;
};
