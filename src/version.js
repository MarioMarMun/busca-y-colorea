/** Decide si hay que recargar. No toca el progreso guardado. */
export function shouldReload(localId, remoteId, alreadyTried) {
  if (!remoteId || remoteId === localId) return false;
  if (alreadyTried === remoteId) return false;
  return true;
}

const TRIED = "busca-version";

export function watchVersion(localId) {
  if (typeof document === "undefined" || typeof fetch !== "function") return;

  const check = async () => {
    try {
      const response = await fetch(new URL("version.json", document.baseURI), { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      const remoteId = typeof data?.id === "string" ? data.id : "";
      let tried = "";
      try {
        tried = sessionStorage.getItem(TRIED) || "";
      } catch {
        tried = "";
      }
      if (!shouldReload(localId, remoteId, tried)) {
        if (remoteId && remoteId === localId) {
          try {
            sessionStorage.removeItem(TRIED);
          } catch {
            /* modo privado */
          }
        }
        return;
      }
      try {
        sessionStorage.setItem(TRIED, remoteId);
      } catch {
        return;
      }
      document.dispatchEvent(new CustomEvent("busca-update", { detail: remoteId }));
    } catch {
      /* sin red, se sigue con lo guardado */
    }
  };

  check();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
}
