export function parseVerseIds(verse) {
  if (Array.isArray(verse?.verseIds)) {
    return [...new Set(verse.verseIds.filter(Boolean).map(String))];
  }

  const raw = typeof verse === "string" ? verse : verse?.id;
  if (Array.isArray(raw)) {
    return parseVerseIds({ verseIds: raw });
  }

  const tokens = String(raw ?? "")
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);
  const ids = [];

  for (const token of tokens) {
    const rangeMatch = token.match(/^(.+?)-(.+)$/);
    if (!rangeMatch) {
      ids.push(token);
      continue;
    }

    const [, startToken, endToken] = rangeMatch;
    const startParts = startToken.split(".");
    const endParts = endToken.split(".");
    const startVerse = Number(startParts[2]);
    const endVerse =
      endParts.length > 2 ? Number(endParts[2]) : Number(endParts[0]);
    const sameBookChapter =
      endParts.length <= 1 ||
      (endParts[0] === startParts[0] && endParts[1] === startParts[1]);
    const validRange =
      startParts.length >= 3 &&
      sameBookChapter &&
      Number.isInteger(startVerse) &&
      Number.isInteger(endVerse) &&
      startVerse > 0 &&
      endVerse >= startVerse &&
      endVerse - startVerse <= 200;

    if (!validRange) {
      ids.push(token);
      continue;
    }

    for (let verseNumber = startVerse; verseNumber <= endVerse; verseNumber += 1) {
      ids.push(`${startParts[0]}.${startParts[1]}.${verseNumber}`);
    }
  }

  const uniqueIds = [...new Set(ids)];
  return uniqueIds.length ? uniqueIds : raw ? [String(raw)] : [];
}

export function isVerseInPlaylist(playlist, id) {
  return Array.isArray(playlist) && playlist.some((item) => item.id === id);
}

export function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function escapeHtml(text = "") {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

export function buildVerseHtml(verse) {
  const content =
    typeof verse?.content === "string" ? verse.content.trim() : "";
  const text = typeof verse?.text === "string" ? verse.text.trim() : "";
  const source = content || text;

  if (!source) return "";
  if (/<\/?[a-z][\s\S]*>/i.test(source)) return source;
  return `<p>${escapeHtml(source)}</p>`;
}
