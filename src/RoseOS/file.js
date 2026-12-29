/** Can this device hand a picture to other apps? */
export const canSend = () => { try { return !!navigator.canShare?.({ files: [new File([new Blob(["x"])], "x.png", { type: "image/png" })] }); } catch { return false; } };
/** Browsers inside chat apps cannot download files; there the picture is shown to be held and saved. */
export const heldOnly = () => /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);

export function saveFile(file) {
  const url = URL.createObjectURL(file), a = document.createElement("a"); a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
/** Turn a drawn picture into a file. */
export const toFile = (cv, name) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(new File([b], `${name}.jpg`, { type: "image/jpeg" })) : no(new Error("blob"))), "image/jpeg", 0.94));
/** Hand the picture to another app. Where the browser cannot, it is copied, ready to be pasted into a post or a chat. Tells what happened: "", "copied", "saved" or "hold". */
export async function pass(cv, name) {
  if (canSend()) { const file = await toFile(cv, name); try { await navigator.share({ files: [file] }); return ""; } catch (e) { if (e.name === "AbortError") return ""; } }
  try { await Promise.race([new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3500)), navigator.clipboard.write([new ClipboardItem({ "image/png": new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png")) })])]); return "copied"; } catch { if (heldOnly()) return "hold"; saveFile(await toFile(cv, name)); return "saved"; }
}
export const SAID = { "": "", copied: "คัดลอกภาพแล้ว ไปวางในแชตหรือโพสต์ได้เลย", saved: "เบราว์เซอร์นี้แชร์ตรงๆ ไม่ได้ เลยเซฟภาพลงเครื่องให้แทน" };
/** Save the picture, or hand back its address when this browser cannot download. */
export async function give(cv, name) {
  const file = await toFile(cv, name); if (!heldOnly()) { saveFile(file); return ""; }
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
}
