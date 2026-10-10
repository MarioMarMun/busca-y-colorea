/**
 * Cada partida terminada guarda una miniatura.
 * Van en IndexedDB para no llenar localStorage.
 */

export const GALLERY_DB = "busca-galeria";
export const GALLERY_STORE = "paginas";
export const GALLERY_MAX = 48;

export function trimOldest(rows, max = GALLERY_MAX) {
  const sorted = [...(rows || [])].sort((a, b) => a.at - b.at);
  const extra = sorted.length - max;
  if (extra <= 0) return [];
  return sorted.slice(0, extra).map((row) => row.id);
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error("sin indexedDB"));
      return;
    }
    const request = indexedDB.open(GALLERY_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(GALLERY_STORE)) {
        db.createObjectStore(GALLERY_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function finish(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function listPages() {
  const db = await openDb();
  try {
    const rows = await finish(db.transaction(GALLERY_STORE, "readonly").objectStore(GALLERY_STORE).getAll());
    return (rows || []).sort((a, b) => b.at - a.at);
  } finally {
    db.close();
  }
}

export async function savePage(page) {
  const db = await openDb();
  try {
    const storeName = GALLERY_STORE;
    const existing = await finish(db.transaction(storeName, "readonly").objectStore(storeName).getAll());
    const drop = trimOldest([...(existing || []), page], GALLERY_MAX);
    await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      for (const id of drop) {
        if (id !== page.id) store.delete(id);
      }
      store.put(page);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function downloadImage(dataUrl, filename) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
}

export async function shareImage(page) {
  const name = `colorea-${page.word || "pagina"}.jpg`;
  const blob = await (await fetch(page.image)).blob();
  const file = new File([blob], name, { type: blob.type || "image/jpeg" });
  const payload = { files: [file], title: page.title || page.word, text: page.title || page.word };
  try {
    if (navigator.share && navigator.canShare?.(payload)) {
      await navigator.share(payload);
      return "shared";
    }
  } catch (error) {
    if (error?.name === "AbortError") return "cancelled";
  }
  downloadImage(page.image, name);
  return "downloaded";
}
