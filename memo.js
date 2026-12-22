let L = qualeLingua();
const $ = s => document.querySelector(s);
(async () => {
  const testi = await apri("../img/memo.bin", memo.get("bs.k"));
  if (!testi) return;
  const mostra = () => {
    document.documentElement.lang = L;
    $("#carta").replaceChildren(...testi[L].map(x => {
      const p = document.createElement("p");
      p.append(...x.split("_").map((q, n) => { if (n % 2 === 0) return q; const s = document.createElement("s"); s.textContent = q; return s }));
      return p;
    }));
    $("#carta").hidden = false;
    $("#lingue").replaceChildren(...["it", "en"].map(l => {
      const b = document.createElement("button"); b.textContent = l === "it" ? "Italiano" : "English"; if (l === L) b.className = "qui";
      b.onclick = () => { L = l; memo.set("bs.l", l); mostra() };
      return b;
    }));
  };
  mostra();
})();
