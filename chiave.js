const Q = new URLSearchParams(location.search);
const memo = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} }
};
function qualeLingua(fissa) {
  const l = Q.get("l") || fissa || memo.get("bs.l") || navigator.language || "en";
  return l.toLowerCase().startsWith("it") ? "it" : "en";
}
async function apri(file, parola) {
  const b = new Uint8Array(await (await fetch(file)).arrayBuffer());
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(parola), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b.slice(0, 16), iterations: 400000 }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  try {
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(16, 28) }, k, b.slice(28))));
  } catch { return null }
}
const chiaveJs = document.currentScript;
(async () => {
  const base = new URL(".", chiaveJs.src).href, data = Q.get("k"), lingua = qualeLingua(document.documentElement.dataset.fissa);
  let r = null;
  for (const k of new Set([data, memo.get("bs.k")])) if (k && (r = await apri(base + "img/cartuccia.bin", k))) { memo.set("bs.k", k); break }
  if (!r) {
    const d = document.createElement("div"), i = document.createElement("img"), p = document.createElement("p");
    d.id = "fuori"; i.src = base + "img/bunny_cap.png"; i.alt = ""; p.textContent = lingua === "it" ? "Inserisci la cartuccia." : "Insert the cartridge.";
    d.append(i, p); document.body.append(d); return;
  }
  if (Q.get("l")) memo.set("bs.l", lingua);
  if (data && memo.get("bs.k") === data) history.replaceState(null, "", location.pathname + location.hash);
  Object.assign(window, r); document.documentElement.classList.add("dentro");
  const s = document.createElement("script"); s.src = base + chiaveJs.dataset.apre; document.body.append(s);
})();
