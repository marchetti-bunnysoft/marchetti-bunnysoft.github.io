let L = qualeLingua(document.documentElement.dataset.fissa), scritto = [], occupato = false;
const $ = s => document.querySelector(s), quanti = () => SEGNI.forma[L].reduce((a, b) => a + b);
const segno = i => { const s = document.createElement("i"); s.className = "s"; s.style.setProperty("--i", i); return s };
const tasto = (dentro, cosa, nome) => { const b = document.createElement("button"); b.append(...dentro); b.onclick = cosa; b.setAttribute("aria-label", nome); return b };

function muro() {
  document.documentElement.lang = L; mostra();
  $("#lingue").replaceChildren(...["it", "en"].map(l => {
    const nome = l === "it" ? "Italiano" : "English", b = tasto([nome], () => { if (occupato || l === L) return; L = l; scritto = []; memo.set("bs.l", l); muro() }, nome);
    if (l === L) b.className = "qui";
    return b;
  }));
}
// un posto vuoto per ogni segno, diviso in parole come nella tana
function mostra() {
  let n = 0;
  $("#scritto").replaceChildren(...SEGNI.forma[L].map(q => {
    const s = document.createElement("span");
    for (let k = 0; k < q; k++, n++) { const b = document.createElement("b"); if (n < scritto.length) b.append(segno(scritto[n])); s.append(b) }
    return s;
  }));
}
function batti(i) { if (occupato || scritto.length >= quanti()) return; $("#muro").classList.remove("sbagliato"); scritto.push(i); mostra(); if (scritto.length === quanti()) manda() }
function cancella() { if (occupato) return; $("#muro").classList.remove("sbagliato"); scritto.pop(); mostra() }
async function manda() {
  occupato = true;
  const r = await apri(`../img/sotto_${L}.bin`, memo.get("bs.k") + scritto.join("."));
  if (r) return scena(r);
  $("#muro").classList.add("sbagliato"); occupato = false;
}
$("#tasti").append(...[...Array(26).keys()].map(i => tasto([segno(i)], () => batti(i), String(i + 1))), tasto(["\u2190"], cancella, "\u2190"));
addEventListener("keydown", e => { if (e.key === "Backspace") cancella() });
muro();

function scena(r) {
  $("#muro").hidden = true; $("#scena").hidden = false; $("#quadro").style.backgroundImage = `url(${r.sfondo})`;
  $("#testo").replaceChildren(...r.testo.map((x, i) => { const p = document.createElement("p"); p.append(...x.split("_").map((q, n) => { if (n % 2 === 0) return q; const u = document.createElement("u"); u.textContent = q; return u })); p.style.animationDelay = 1 + i * 2.5 + "s"; return p }));
}
