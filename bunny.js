let L = qualeLingua(), registro = null;
const $ = s => document.querySelector(s), t = k => TESTI[L][k];
const pag = ["home", "giochi", "trucchi", "chi", "collaudo"];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
const par = (box, txt) => txt.split("\n\n").forEach(p => box.append(el("p", "", p)));
const foto = src => { const i = el("img", "foto"); i.alt = ""; i.src = src; return i };
// la foto al buio: il mouse, o il dito, fa da torcia
const torcia = (buio, luce) => {
  const d = el("div", "torcia"), a = foto(buio), b = foto(luce);
  const punta = (x, y) => { b.style.setProperty("--x", x + "%"); b.style.setProperty("--y", y + "%") };
  d.append(a, b); punta(9, 88);
  d.onpointermove = d.onpointerdown = e => { const r = d.getBoundingClientRect(); punta((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100) };
  return d;
};
const ora = new Date().getHours(), notte = ora >= 21 || ora < 7;

const vista = {
  home(m) {
    const i = el("img", "saluta"); i.alt = ""; i.src = notte ? "img/bunny_cap.png" : "img/bunny_hi.png"; m.append(i);
    m.append(el("h1", "", t("home.titolo"))); par(m, t("home.testo"));
    t("blog.elenco").forEach(([titolo, testo], i) => { const a = el("article", "pezzo"); a.append(el("h2", "", titolo)); if (!i) a.append(foto(t("blog.disegno"))); par(a, testo); m.append(a) });
  },
  giochi(m) {
    m.append(el("h1", "", t("giochi.titolo"))); par(m, t("giochi.testo"));
    t("giochi.elenco").forEach(([n, d], i) => {
      const g = el("div", "gioco"), im = el("img");
      im.src = "img/game" + (i + 1) + ".png"; im.alt = "";
      g.append(im, el("h3", "", (i + 1) + ". " + n), el("p", "", d)); m.append(g);
      // sotto ai Blocchi un segno dell'alfabeto di Lino, senza spiegazioni: porta alla pagina dei simboli
      if (i === 2) { const a = el("a", "segno"); a.href = L === "it" ? "sotto/" : "under/"; a.style.setProperty("--i", SEGNI.firma); a.setAttribute("aria-label", SEGNI.firma + 1); g.append(a) }
    });
  },
  trucchi(m) {
    m.append(el("h1", "", t("trucchi.titolo"))); par(m, t("trucchi.testo"));
    t("trucchi.elenco").forEach(([n, d]) => { const g = el("div", "trucco"); g.append(el("h3", "", n), el("p", "", d)); m.append(g) });
  },
  chi(m) {
    m.append(el("h1", "", t("chi.titolo"))); par(m, t("chi.testo"));
    t("chi.file").forEach(([n, u]) => { const p = el("p"), a = el("a", "link", n); a.href = u; p.append(a); m.append(p) });
  },
  collaudo(m) {
    if (registro) {
      const r = registro[L], tb = el("table", "registro"), h = el("thead"), hr = el("tr"), c = el("tbody"), w = el("div", "largo");
      m.append(el("h1", "", r.titolo)); par(m, r.testo);
      r.colonne.forEach(x => hr.append(el("th", "", x))); h.append(hr);
      r.righe.forEach(q => { const tr = el("tr"); q.forEach((x, i) => { const td = el("td", "", x); td.dataset.c = r.colonne[i]; tr.append(td) }); c.append(tr) });
      tb.append(h, c); w.append(tb); m.append(w, torcia(r.foto, r.luce));
      return;
    }
    m.append(el("h1", "", t("collaudo.titolo"))); par(m, t("collaudo.testo"));
    const f = el("form"), lab = el("label", "", t("collaudo.numero")), n = el("input"), es = el("p");
    es.id = "esito"; es.setAttribute("role", "status");
    n.id = "numero"; lab.htmlFor = "numero"; n.inputMode = "numeric"; n.autocomplete = "off"; n.maxLength = 6;
    f.append(lab, n, el("button", "", t("collaudo.entra"))); m.append(f, es);
    f.onsubmit = async e => {
      e.preventDefault(); const v = n.value.replace(/\D/g, ""); if (!v) return n.focus();
      es.textContent = t("collaudo.cerca");
      const r = await apri("img/registro.bin", memo.get("bs.k") + v);
      if (r) { registro = r; mostra() } else { es.textContent = t("collaudo.no"); n.select() }
    };
  }
};
function mostra() {
  const h = location.hash.slice(1), p = pag.includes(h) ? h : "home", m = $("#foglio");
  document.documentElement.lang = L;
  document.documentElement.classList.toggle("aperto", p === "collaudo" && !!registro);
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  $("#menu").replaceChildren(...pag.map(k => { const a = el("a", k === p ? "qui" : "", t("menu." + k)); a.href = "#" + k; return a }));
  m.replaceChildren(); vista[p](m);
  document.querySelectorAll("#lingue a").forEach(a => a.classList.toggle("qui", a.dataset.l === L));
}
document.documentElement.classList.toggle("notte", notte);
addEventListener("hashchange", () => { mostra(); if (innerWidth <= 720) $("#menu").scrollIntoView(); else scrollTo(0, 0) });
document.querySelectorAll("#lingue a").forEach(a => {
  a.tabIndex = 0; a.setAttribute("role", "button");
  a.onclick = () => { L = a.dataset.l; memo.set("bs.l", L); mostra() };
  a.onkeydown = e => { if (e.key === "Enter") a.onclick() };
});
const v = +(memo.get("bs.v") || 0) + 1; memo.set("bs.v", v);
[...String(4093 + v).padStart(6, "0")].forEach(c => $("#visite").append(el("i", "", c)));
mostra();

// il coniglio nel prato: corre avanti e indietro, si ferma, salta se lo tocchi e mangia le carote
const c = $("#coniglio"), prato = $("#prato"), fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
let x = 40, dir = 1, y = 0, vy = 0, passo = 0, pausa = 0, carote = [], prima = 0;
function semina() {
  const k = el("i", "carota"); k.x = 40 + Math.random() * (prato.clientWidth - 90);
  k.style.left = k.x + "px"; prato.append(k); carote.push(k);
}
prato.onclick = () => { if (y === 0) { vy = 9.5; pausa = 0 } if (carote.length < 3) semina() };
function quadro(f) {
  c.style.backgroundPosition = -72 * f + "px 0";
  c.style.transform = `translate(${Math.round(x)}px,${-Math.round(y)}px) scaleX(${dir})`;
}
function gira(ts) {
  requestAnimationFrame(gira); if (ts - prima < 40) return; prima = ts;
  if (y > 0 || vy) { y += vy; vy -= .9; if (y <= 0) { y = 0; vy = 0 } }
  const meta = carote[0];
  if (meta) { pausa = 0; if (Math.abs(meta.x - 24 - x) > 6) dir = meta.x - 24 > x ? 1 : -1 }
  if (pausa > 0 && y === 0) { pausa--; return quadro(pausa % 60 < 4 ? 1 : 0) }
  x += dir * 4; passo++;
  if (x > prato.clientWidth - 80) dir = -1;
  if (x < 4) dir = 1;
  if (!meta && Math.random() < .008) pausa = notte ? 260 : 100;
  carote = carote.filter(k => Math.abs(k.x - 24 - x) > 20 || y > 30 || (k.remove(), false));
  quadro(y > 0 ? 4 : 2 + (passo >> 1) % 5);
}
quadro(0); if (!fermo) requestAnimationFrame(gira);
