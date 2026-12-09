/* =========================================================
   (Peta Paduan Besi) Gaya dokumentasi: jejak lokasi (breadcrumb), daftar isi
   "Di halaman ini" dengan penanda posisi, tautan per judul,
   info halaman (waktu baca), dan menu samping yang bisa dilipat.
   ========================================================= */
(function () {
  "use strict";
  const A = window.APP;
  if (!A) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&amp;/g, "dan").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  const partName = (p) => p.replace(/&amp;/g, "&").replace(/^([A-Z]) · /, "$1. ");
  // tiap bagian punya warna sendiri: dipakai di menu, jejak lokasi, judul, dan daftar isi
  const PK_ALIAS = { overview: "mulai", tools: "alat", appendix: "lampiran" };
  const partKey = (p) => { const m = /^([A-Z]) ·/.exec(p); if (m) return m[1].toLowerCase(); const k = p.toLowerCase().replace(/[^a-z]+/g, ""); return PK_ALIAS[k] || k; };
  const pgLabel = (P) => (P.ch ? "Bab " + P.n + " · " : P.n + " · ");
  const TOPH = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top-h")) || 56) + 24;

  /* ---------- daftar isi di kanan (layar lebar) ---------- */
  const layout = $(".layout");
  const topNav = document.getElementById("topNav");
  const toc = document.createElement("aside");
  toc.className = "toc no-term";
  toc.setAttribute("aria-label", "Di halaman ini");
  layout.appendChild(toc);

  /* ---------- tanda salin tautan ---------- */
  const toast = document.createElement("div");
  toast.className = "doc-toast"; toast.setAttribute("role", "status"); toast.hidden = true;
  document.body.appendChild(toast);
  let tt = 0;
  function say(t) { toast.textContent = t; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 1600); }

  const built = new Set();
  let heads = [];
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  function headsOf(pg) {
    // judul bagian bab (h2) yang terlihat; bukan judul di dalam kartu, dialog, atau lipatan tertutup
    return $$("h2", pg).filter((h) => !h.closest(".tip-layer, dialog, details:not([open]), [hidden]") && h.offsetParent !== null);
  }
  function textOf(h) { const c = h.cloneNode(true); $$(".h-anchor, .sec-tog", c).forEach((a) => a.remove()); return c.textContent.replace(/\s+/g, " ").trim(); }

  /* ---------- tiap bagian (h2) bisa disembunyikan / ditampilkan ---------- */
  function sibs(h) {
    const out = []; let n = h.nextElementSibling;
    while (n && n.tagName !== "H2" && !n.matches(".pager, .page-foot")) { out.push(n); n = n.nextElementSibling; }
    return out;
  }
  function setFold(h, folded) {
    h.classList.toggle("folded", folded);
    const b = $(".sec-tog", h);
    if (b) { b.setAttribute("aria-expanded", String(!folded)); b.setAttribute("aria-label", folded ? "Tampilkan bagian ini" : "Sembunyikan bagian ini"); }
    sibs(h).forEach((n) => { n.classList.toggle("sec-fold", folded); if (folded) n.dataset.foldBy = h.id; else delete n.dataset.foldBy; });
  }
  // buka lipatan yang menutupi sebuah target sebelum digulir ke sana
  function reveal(el) {
    let f, guard = 0;
    if (el && el.matches && el.matches("h2.folded")) setFold(el, false);
    while (el && (f = el.closest(".sec-fold")) && guard++ < 6) { const h = document.getElementById(f.dataset.foldBy); if (!h) break; setFold(h, false); }
  }
  const byHash = (h) => { try { return h && h.length > 1 ? document.getElementById(decodeURIComponent(h.slice(1))) : null; } catch (e) { return null; } };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) reveal(byHash(a.getAttribute("href")));
    const h = !a && e.target.closest && e.target.closest("h2.foldable");
    if (h) { e.preventDefault(); setFold(h, !h.classList.contains("folded")); }
  }, true);
  addEventListener("hashchange", () => reveal(byHash(location.hash)));
  const route0 = A.route;
  if (route0) A.route = function () { reveal(byHash(location.hash)); return route0.apply(this, arguments); };

  function prepare(pg) {
    const P = A.PAGE[pg.id];
    const head = $(".page-head", pg);
    if (!built.has(pg.id) && head) {
      built.add(pg.id);
      // jejak lokasi
      if (pg.id !== "mulai") {
        const nav = document.createElement("nav");
        nav.className = "crumbs no-term"; nav.setAttribute("aria-label", "Lokasi halaman");
        const first = A.ORDER.find((id) => A.PAGE[id].part === P.part);
        nav.innerHTML = `<a href="#mulai">Beranda</a><span aria-hidden="true">/</span>${first && first !== pg.id ? `<a href="#${first}">${esc(partName(P.part))}</a>` : `<span>${esc(partName(P.part))}</span>`}<span aria-hidden="true">/</span><span aria-current="page">${pgLabel(P)}${P.short}</span>`;
        head.prepend(nav);
        head.classList.add("has-crumbs");
      }
      // info halaman: waktu baca
      const words = $$("p, li, td, figcaption, summary", pg).filter((e) => !e.closest(".table-wrap table, .tip-layer, .search-results")).reduce((n, e) => n + (e.textContent.trim().split(/\s+/).length || 0), 0);
      const meta = document.createElement("p");
      meta.className = "page-meta no-term";
      const min = Math.max(2, Math.round(words / 180));
      meta.innerHTML = `<span>± ${min} menit baca</span><span>Diperbarui Desember 2026</span>`;
      head.appendChild(meta);
      // daftar isi ringkas untuk layar sempit (glosarium memakai baris huruf A–Z miliknya sendiri)
      if (pg.id !== "glosarium") {
        const box = document.createElement("details");
        box.className = "toc-inline no-term";
        box.innerHTML = `<summary>Di halaman ini</summary><ol></ol>`;
        head.after(box);
      }
    }
    // tautan pada judul
    headsOf(pg).forEach((h) => {
      if (!h.id) {
        let id = pg.id + "-" + slug(textOf(h)), k = 2;
        while (document.getElementById(id)) id = pg.id + "-" + slug(textOf(h)) + "-" + k++;
        h.id = id;
      }
      if (!$(".h-anchor", h)) h.insertAdjacentHTML("beforeend", `<a class="h-anchor" href="#${h.id}" aria-label="Tautan ke bagian ini">#</a>`);
      if (!$(".sec-tog", h) && sibs(h).length) {
        h.classList.add("foldable");
        h.insertAdjacentHTML("beforeend", `<button type="button" class="sec-tog" aria-expanded="true" aria-label="Sembunyikan bagian ini" title="Sembunyikan / tampilkan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>`);
      }
    });
  }

  function draw() {
    const id = A.current(); const pg = id && document.getElementById(id);
    if (!pg) return;
    prepare(pg);
    document.body.dataset.part = partKey(A.PAGE[id].part.replace(/&amp;/g, "&"));
    // glosarium: daftar isi berupa huruf A–Z, bukan judul bagian
    const az = id === "glosarium";
    heads = az ? $$(".glos-letter", pg).filter((h) => h.offsetParent !== null) : headsOf(pg);
    let list = heads.map((h) => `<li><a href="#${h.id}" data-toc="${h.id}">${esc(textOf(h))}</a></li>`).join("");
    if (az) {
      const byL = {};
      heads.forEach((h) => { byL[h.textContent.trim()] = h.id; });
      list = (window.GLOS_AZ || []).map((L) => byL[L]
        ? `<li><a href="#${byL[L]}" data-toc="${byL[L]}">${L}</a></li>`
        : `<li><span aria-hidden="true">${L}</span></li>`).join("");
    }
    // halaman tanpa judul bagian tetap mendapat daftar isi berisi judul halaman
    if (!list) list = `<li><a href="#${id}" data-toc="${id}" class="on">${esc(textOf($("h1", pg) || pg))}</a></li>`;
    document.body.classList.toggle("toc-az", az);
    // tombol bab sebelumnya, ke atas, ke bawah, bab berikutnya; juga tombol < ^ v > di papan ketik
    const i = A.ORDER.indexOf(id), prev = A.ORDER[i - 1], next = A.ORDER[i + 1];
    const nm = (k) => { const P = A.PAGE[k]; return pgLabel(P) + String(P.short).replace(/&amp;/g, "&"); };
    const step = (k, cls, d, lab, key) => k
      ? `<a class="toc-step ${cls}" href="#${k}" title="${lab}: ${esc(nm(k))} (tombol ${key})" aria-label="${lab}: ${esc(nm(k))}">${ic(d)}</a>`
      : `<span class="toc-step ${cls}" aria-hidden="true">${ic(d)}</span>`;
    if (topNav) topNav.innerHTML = `<div class="toc-nav">${step(prev, "prev", "M14.5 6l-6 6 6 6", "Bab sebelumnya", "&lt;")}<i class="toc-sep"></i>`
      + `<a class="toc-step toc-top" href="#${id}" title="Kembali ke atas (tombol ^)" aria-label="Kembali ke atas">${ic("M6 5h12M7.5 14.5l4.5-4.5 4.5 4.5")}</a>`
      + `<a class="toc-step toc-bottom" href="#${id}" title="Ke paling bawah (tombol v)" aria-label="Ke paling bawah">${ic("M6 19h12M7.5 9.5l4.5 4.5 4.5-4.5")}</a>`
      + `<i class="toc-sep"></i>${step(next, "next", "M9.5 6l6 6-6 6", "Bab berikutnya", "&gt;")}</div>`;
    // daftar isi di kolom kanan (layar lebar) dan lipatan di bawah judul (layar sempit), di semua halaman
    document.body.classList.add("has-toc");
    toc.innerHTML = `<p class="toc-h">${az ? "Lompat ke huruf" : "Di halaman ini"}</p><ol${az ? ' class="toc-letters"' : ""}>${list}</ol>`;
    const box = pg.querySelector(":scope > .toc-inline");
    // judul yang sudah bernomor ("1. Atom ...") tidak diberi nomor daftar lagi
    if (box) { const ol = box.querySelector("ol"); ol.innerHTML = list; ol.classList.toggle("pre-num", heads.some((h) => /^\d+[.)]\s/.test(textOf(h)))); }
    spy();
  }

  function spy() {
    if (!heads.length) return;
    const lim = TOPH() + 40;
    let cur = heads[0].id;
    for (const h of heads) { if (h.getBoundingClientRect().top <= lim) cur = h.id; else break; }
    $$("a[data-toc]", toc).forEach((a) => a.classList.toggle("on", a.dataset.toc === cur));
    const on = $("a.on", toc);
    if (on && toc.scrollHeight > toc.clientHeight) {
      const r = on.getBoundingClientRect(), t = toc.getBoundingClientRect();
      if (r.top < t.top + 40 || r.bottom > t.bottom - 40) toc.scrollTop += r.top - t.top - t.height / 2;
    }
  }
  // papan ketik: < bab sebelumnya, ^ kembali ke atas, v ke paling bawah, > bab berikutnya
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const k = e.key === "Dead" && e.code === "Digit6" ? "^" : e.key;
    const sel = k === "<" ? ".toc-step.prev" : k === ">" ? ".toc-step.next" : k === "^" ? ".toc-top" : k === "v" || k === "V" ? ".toc-bottom" : "";
    const b = sel && topNav && topNav.querySelector("a" + sel);
    if (b) { e.preventDefault(); b.click(); }
  });
  let raf = 0;
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; spy(); }); }, { passive: true });

  // salin tautan saat ikon # diklik; lipat daftar isi ringkas setelah memilih
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".h-anchor");
    if (a) {
      const url = location.href.split("#")[0] + a.getAttribute("href");
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => say("Tautan bagian ini disalin"), () => {});
    }
    const t = e.target.closest(".toc-inline a");
    if (t) t.closest("details").open = false;
    if (e.target.closest(".toc-top")) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (e.target.closest(".toc-bottom")) { e.preventDefault(); window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" }); }
  });

  // judul yang dibuat belakangan (mis. isi klaster, fokus produk) ikut masuk daftar isi
  let mt = 0;
  new MutationObserver((ms) => {
    if (ms.every((m) => m.target.closest && m.target.closest(".toc, .crumbs, .toc-inline, .tip-layer"))) return;
    clearTimeout(mt); mt = setTimeout(draw, 250);
  }).observe($("#main"), { childList: true, subtree: true });
  document.addEventListener("toggle", (e) => { if (e.target.matches && e.target.matches("details") && $("h2", e.target)) { clearTimeout(mt); mt = setTimeout(draw, 50); } }, true);
  document.addEventListener("pagechange", () => setTimeout(draw, 0));

  /* ---------- menu samping: kelompok bisa dilipat ---------- */
  const side = $("#sidebar");
  let shut = new Set();
  try { shut = new Set(JSON.parse(localStorage.getItem("sideShut") || "[]")); } catch (e) { /* abaikan */ }
  function groupSide() {
    $$(".side-part", side).forEach((p) => {
      if (p.tagName === "BUTTON") return;
      const list = p.nextElementSibling;
      if (!list || !list.matches(".side-list")) return;
      const name = p.textContent;
      const b = document.createElement("button");
      b.type = "button"; b.className = "side-part"; b.dataset.pk = list.dataset.pk = partKey(name); b.innerHTML = `<span>${esc(name)}</span><i aria-hidden="true"></i>`;
      const hasActive = !!list.querySelector("a.active");
      const closed = shut.has(name) && !hasActive;
      b.setAttribute("aria-expanded", String(!closed));
      list.hidden = closed;
      b.addEventListener("click", () => {
        const open = list.hidden;
        list.hidden = !open; b.setAttribute("aria-expanded", String(open));
        open ? shut.delete(name) : shut.add(name);
        try { localStorage.setItem("sideShut", JSON.stringify([...shut])); } catch (e) { /* abaikan */ }
      });
      p.replaceWith(b);
    });
  }
  // menu samping: kelompok bagian bisa dilipat
  new MutationObserver(() => groupSide()).observe(side, { childList: true });
  groupSide();
  document.addEventListener("pagechange", () => {
    // pastikan kelompok bab yang sedang dibuka tidak terlipat
    const a = $("a.active", side); const list = a && a.closest(".side-list");
    if (list && list.hidden) { list.hidden = false; const b = list.previousElementSibling; if (b) b.setAttribute("aria-expanded", "true"); }
    if (a) { const r = a.getBoundingClientRect(), s = side.getBoundingClientRect(); if (r.top < s.top || r.bottom > s.bottom) side.scrollTop += r.top - s.top - s.height / 3; }
  });

  // beri id ke semua judul bab sejak awal, supaya tautan langsung ke satu bagian bisa dibuka
  $$(".page h2").forEach((h) => {
    if (h.id) return;
    const pg = h.closest(".page"); let id = pg.id + "-" + slug(textOf(h)), k = 2;
    while (document.getElementById(id)) id = pg.id + "-" + slug(textOf(h)) + "-" + k++;
    h.id = id;
  });
  const want = decodeURIComponent(location.hash.slice(1));
  if (want && document.getElementById(want) && !document.getElementById(want).closest("#" + A.current())) A.route();
  draw();
})();
