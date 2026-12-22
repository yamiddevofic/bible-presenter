import { api } from "./client";

export const getBibles = (options) => api("/bibles", {}, options);

export const getBooks = (bibleId, options) =>
  api(`/bibles/${bibleId}/books`, {}, options);

export const getChapters = (bibleId, bookId, options) =>
  api(`/bibles/${bibleId}/books/${bookId}/chapters`, {}, options);

export const getChapterHtml = (bibleId, chapterId, options) =>
  api(
    `/bibles/${bibleId}/chapters/${chapterId}`,
    { "content-type": "html" },
    options,
  );

export const getChapterVerses = (bibleId, chapterId, options) =>
  api(
    `/bibles/${bibleId}/chapters/${chapterId}/verses`,
    { "content-type": "html" },
    options,
  );

export const getVerseHtml = (bibleId, verseId, options) =>
  api(`/bibles/${bibleId}/verses/${verseId}`, { "content-type": "html" }, options);

export const searchPassages = (bibleId, query, limit = 30, options) =>
  api(
    `/bibles/${bibleId}/search`,
    { query: query.trim(), limit },
    options,
  );
