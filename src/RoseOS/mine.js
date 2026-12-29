/** The fan's own photo of an event. It is kept on this device only (IndexedDB) and never sent anywhere. */
const open = () => new Promise((ok, no) => { const r = indexedDB.open("rose-os-2026", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const act = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("photos", mode), r = f(t.objectStore("photos")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
export const loadMine = (id) => act("readonly", (s) => s.get(id)).catch(() => null);
export const dropMine = (id) => act("readwrite", (s) => s.delete(id)).catch(() => {});
/** Make the chosen photo small enough and keep it. Returns { blob, kept }; throws when the file is no picture that this browser can open. */
export async function keepMine(id, file) {
  const url = URL.createObjectURL(file), im = new Image();
  try { im.src = url; await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  const s = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), cv = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(im.naturalWidth * s)), height: Math.max(1, Math.round(im.naturalHeight * s)) }), c = cv.getContext("2d");
  c.imageSmoothingQuality = "high"; c.drawImage(im, 0, 0, cv.width, cv.height); const blob = await new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/jpeg", 0.9));
  try { await act("readwrite", (t) => t.put(blob, id)); return { blob, kept: true }; } catch { return { blob, kept: false }; }
}
