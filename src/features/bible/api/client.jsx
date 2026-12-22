const API_BASE = "https://api.scripture.api.bible/v1";
const API_KEY = import.meta.env.VITE_API_BIBLE_KEY;

function friendlyStatusMessage(status, detail) {
  if (status === 401 || status === 403) {
    return "La clave de API.Bible no es válida o no tiene permisos para este recurso.";
  }
  if (status === 404) {
    return "No se encontró el recurso solicitado.";
  }
  if (status === 429) {
    return "Se alcanzó el límite de peticiones de API.Bible. Intenta de nuevo en unos minutos.";
  }
  if (status >= 500) {
    return "El servicio de API.Bible no está disponible en este momento.";
  }
  return detail ? `Error de API (${status}): ${detail}` : `Error de API (${status}).`;
}

export async function api(path, params = {}, options = {}) {
  if (!API_KEY) {
    throw new Error(
      "Falta VITE_API_BIBLE_KEY. Crea un archivo .env con tu clave de API.Bible y reinicia el servidor.",
    );
  }

  const url = new URL(API_BASE + path);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });

  let res;
  try {
    res = await fetch(url.toString(), {
      headers: { accept: "application/json", "api-key": API_KEY },
      signal: options.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new Error(
      "No se pudo conectar con API.Bible. Revisa tu conexión a internet.",
    );
  }

  if (!res.ok) {
    let detail = "";
    try {
      const body = await res.json();
      detail = body?.message || "";
    } catch {
      try {
        detail = await res.text();
      } catch {
        detail = "";
      }
    }
    throw new Error(friendlyStatusMessage(res.status, detail));
  }

  return res.json();
}
