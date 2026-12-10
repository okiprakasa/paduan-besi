/* =========================================================
   Peta Paduan Besi · aplikasi
   Navigasi bab, pencarian, kartu istilah, peta pikiran,
   pohon industri, kamus HS, kalkulator, latihan, glosarium.
   ========================================================= */
(function () {
  "use strict";
  const D = window.FA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (x, d = 1) => (isFinite(x) ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d }).format(x) : "–");
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const CL = D.clusters, IT = D.items, PR = D.processes;
  const tint = (c) => `color-mix(in srgb, ${c} 14%, var(--surface))`;
  const SRC = D.src;
  const srcNo = Object.fromEntries(Object.keys(SRC).map((k, i) => [k, i + 1]));
  const srcRefs = (keys) => keys.split(",").filter((k) => SRC[k]).map((k) => `<a class="src-ref" href="#src-${k}" title="${esc(SRC[k][1])}">[${srcNo[k]}] ${esc(SRC[k][0])}</a>`).join("; ");
  const srcLine = (keys, note) => `<p class="src no-term"><b>Sumber:</b> ${srcRefs(keys)}.${note ? " " + esc(note) : ""}</p>`;
  const cvar = (k) => `--c:${CL[k].c};--t:${tint(CL[k].c)}`;

  /* =====================================================
     HS helpers
     ===================================================== */
  const isFull = (hs) => /^\d{4}\.\d{2}\.\d{2}/.test(hs);
  function hsChain(code) {
    // "2701.12.10" → ["27","27.01","2701.1"?, "2701.12","2701.12.10"] (yang ada di kamus)
    const c = String(code).replace(/[–-].*$/, "").trim();
    const digits = c.replace(/\./g, "");
    if (!/^\d{2,}/.test(digits)) return [];
    const keys = [digits.slice(0, 2)];
    if (digits.length >= 4) keys.push(digits.slice(0, 2) + "." + digits.slice(2, 4));
    if (digits.length >= 5) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 5));
    if (digits.length >= 6) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 6));
    if (digits.length >= 8) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 6) + "." + digits.slice(6, 8));
    return keys.filter((k) => D.hsDict[k]);
  }
  const hsBadge = (hs) => (/^\d/.test(hs) && !isFull(hs) ? `<span class="bb-unv" title="Kode 4/6 digit, belum dicocokkan pada 8 digit">6d</span>` : "");
  function hsPill(hs) {
    if (!/^\d/.test(hs)) return `<span class="code-pill">${esc(hs)}</span>`;
    const key = hs.replace(/[–-].*$/, "").trim();
    return `<a class="code-pill" href="#kode/${encodeURIComponent(key)}">${esc(hs)}</a>${hsBadge(hs)}`;
  }
  function itemsOfCode(code) {
    return Object.values(IT).filter((it) => {
      if (!/^\d/.test(it.hs)) return false;
            return hsChain(it.hs).includes(code);
    });
  }

  /* =====================================================
     Halaman & navigasi
     ===================================================== */
  const pages = $$(".page");
  const PAGE = {};
  let num = 0;
  pages.forEach((p) => {
    const part = p.dataset.part || "";
    PAGE[p.id] = { id: p.id, el: p, part, short: p.dataset.short || $("h1", p).textContent, title: $("h1", p).textContent, n: ++num, ch: /^[A-Z] ·/.test(part) };
    const eb = $(".eyebrow[data-auto-eb]", p);
    if (eb && /^[A-Z] ·/.test(part)) eb.textContent = `Bagian ${part.charAt(0)} · Bab ${num}`;
  });
  const ORDER = pages.map((p) => p.id);
  const pkOf = (part) => (part === "Overview" ? "mulai" : part === "Tools" ? "alat" : part === "Appendix" ? "lampiran" : part.charAt(0).toLowerCase());
  const side = $("#sidebar");

  function drawSide() {
    let html = "", part = null;
    ORDER.forEach((id) => {
      const P = PAGE[id];
      if (P.part !== part) {
        if (part !== null) html += `</ol>`;
        part = P.part;
        html += `<p class="side-part" data-pk="${pkOf(part)}">${part}</p><ol class="side-list" data-pk="${pkOf(part)}">`;
      }
      html += `<li><a href="#${id}" data-page="${id}"><span class="side-n">${P.n}</span><span class="side-t">${P.short}</span></a>`;
      if (id === "pohon") html += `<ol class="side-sub">${Object.entries(CL).map(([k, c]) => `<li><a href="#klaster/${k}" data-clu-nav="${k}">${esc(c.name)}</a></li>`).join("")}</ol>`;
      html += `</li>`;
    });
    html += `</ol><p class="side-foot">${Object.keys(IT).length} produk · ${Object.keys(PR).length} proses · ${D.glos.length} istilah</p>`;
    side.innerHTML = html;
  }
  drawSide();

  const menuBtn = $("#menuBtn"), scrim = $("#scrim");
  function setMenu(open) { document.body.classList.toggle("menu-open", open); menuBtn.setAttribute("aria-expanded", String(open)); scrim.hidden = !open; }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  scrim.addEventListener("click", () => setMenu(false));

  let current = null;
  const inited = {};
  function show(id) {
    const P = PAGE[id]; if (!P) return;
    if (current !== id) {
      pages.forEach((p) => { p.hidden = p.id !== id; });
      current = id;
      document.body.dataset.part = pkOf(P.part);
      const so = document.getElementById("gResults"); if (so) so.hidden = true;
      document.title = (id === "mulai" ? "" : P.short.replace(/&amp;/g, "&") + " · ") + "Peta Paduan Besi";
      $$("a[data-page]", side).forEach((a) => a.classList.toggle("active", a.dataset.page === id));
      drawPager();
      if (INIT[id] && !inited[id]) { inited[id] = true; INIT[id](); }
      if (id === "mulai") drawJourney();
      if (!P.linked) { P.linked = true; linkify(P.el); }
      window.scrollTo({ top: 0, behavior: "instant" });
      document.dispatchEvent(new CustomEvent("pagechange", { detail: { id } }));
    }
    setMenu(false);
  }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("klaster/")) { show("pohon"); selectCluster(h.slice(8)); markClu(h.slice(8)); return; }
    if (h.startsWith("kode/")) { show("kamus"); selectCode(h.slice(5)); return; }
    if (h.startsWith("fokus/")) { show("fokus"); selectFokus(h.slice(6)); return; }
    if (h.startsWith("produk/")) { const id = h.slice(7); if (IT[id]) { if (!current) show("mulai"); openItem(id); } return; }
    markClu(null);
    if (PAGE[h]) show(h);
    else if (!h) show("mulai");
    else { const el = document.getElementById(h); const pg = el && el.closest(".page"); if (pg) { show(pg.id); el.scrollIntoView(); } else show("mulai"); }
  }
  function markClu(k) { $$("a[data-clu-nav]", side).forEach((a) => a.classList.toggle("active", a.dataset.cluNav === k)); }
  window.addEventListener("hashchange", route);

  function drawPager() {
    const i = ORDER.indexOf(current);
    const card = (id, dir) => {
      if (!id) return `<span></span>`;
      const P = PAGE[id];
      return `<a class="pager-card ${dir}" href="#${id}"><span class="pager-dir">${dir === "prev" ? "← Sebelumnya" : "Berikutnya →"}</span><b>${P.n}. ${P.short}</b></a>`;
    };
    $("#pager").innerHTML = card(ORDER[i - 1], "prev") + card(ORDER[i + 1], "next");
  }

  const bar = $("#progressBar");
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + "%"; };
  addEventListener("scroll", onScroll, { passive: true });

  $("#themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("fa-theme", root.dataset.theme); } catch (e) {}
  });

  /* =====================================================
     Beranda
     ===================================================== */
  const DESC = {
    mindmap: "Seluruh topik dalam satu gambar yang bisa dibuka-tutup.",
    apa: "Definisi, unsur paduan, dan gunanya bagi baja.",
    pembuatan: "Karbotermik, silikotermik, aluminotermik; tanur busur rendam.",
    pohon: "Tujuh klaster produk dengan bagan proses.",
    proses: "Apa yang terjadi di tiap proses dan apakah kode HS berubah.",
    hs: "Anatomi kode, Catatan Bab 72, batas komposisi, KUMHS.",
    penentu: "Masukkan komposisi, dapatkan pos/subpos dengan langkah-langkahnya.",
    kamus: "Semua pos dan pos tarif yang dipakai.",
    tabel: "Semua produk dan kodenya dalam satu tabel.",
    nikel: "NPI, feronikel, feronikel kasar, matte: beda kodenya.",
    batas: "Kasus sulit dan barang yang keluar dari 72.02.",
    ujilab: "Uji komposisi, standar ISO/ASTM, dan kegunaannya.",
    tambah: "Berapa kg paduan untuk menaikkan kadar baja; unit nikel.",
    latihan: "Soal otomatis dengan pembahasan.",
    fokus: "Satu produk: asal-usul, turunan, dan kodenya.",
    glosarium: "Semua istilah dalam satu daftar."
  };
  function drawJourney() {
    const groups = {};
    ORDER.filter((id) => id !== "mulai" && PAGE[id].part !== "Appendix").forEach((id) => { (groups[PAGE[id].part] = groups[PAGE[id].part] || []).push(id); });
    $("#journey").innerHTML = Object.entries(groups).map(([part, ids]) => `<div><p class="j-part">${part}</p><div class="j-list">${ids.map((id) => `<a class="j-item" href="#${id}"><span class="j-n">${PAGE[id].n}</span><span><b>${PAGE[id].short}</b><span class="j-d">${DESC[id] || ""}</span></span></a>`).join("")}</div></div>`).join("");
    $("#homeStats").textContent = `${Object.keys(IT).length} produk · ${Object.keys(PR).length} proses · ${Object.keys(D.hsDict).length} entri Kamus HS · ${D.glos.length} istilah · ${D.tests.length} uji laboratorium`;
  }

  /* =====================================================
     Dialog produk & proses
     ===================================================== */
  const dlg = $("#detail"), dBody = $("#detailBody");
  function allFlows() { return Object.values(D.flows).flat(); }
  function procOf(node) { return node.startsWith("@") ? node.slice(1).split(/[#|]/)[0] : null; }
  function makersOf(id) {
    // [{p: proses, ins: [bahan]}]
    const F = allFlows(), res = {};
    F.filter(([a, b]) => b === id && a.startsWith("@")).forEach(([a]) => {
      const ins = F.filter(([x, y]) => y === a).map(([x]) => x);
      const key = procOf(a);
      res[key] = res[key] || new Set();
      ins.forEach((x) => res[key].add(x));
    });
    F.filter(([a, b]) => b === id && a.startsWith("!")).forEach(([a]) => { res["!" + a.slice(1)] = new Set(); });
    return Object.entries(res).map(([p, s]) => ({ p, ins: [...s] }));
  }
  function usesOf(id) {
    const F = allFlows(), res = {};
    F.filter(([a, b]) => a === id && b.startsWith("@")).forEach(([, b]) => {
      const outs = F.filter(([x]) => x === b).map(([, y]) => y);
      const key = procOf(b);
      res[key] = res[key] || new Set();
      outs.forEach((y) => res[key].add(y));
    });
    F.filter(([a, b]) => a === id && IT[b]).forEach(([, b]) => { res["~"] = res["~"] || new Set(); res["~"].add(b); });
    return Object.entries(res).map(([p, s]) => ({ p, outs: [...s] }));
  }
  const chip = (id) => { const it = IT[id]; if (!it) return `<span class="chip" style="--c:#999;--t:transparent">${esc(id.replace(/^!/, ""))}</span>`; return `<button type="button" class="chip" style="${cvar(it.k)}" data-item="${id}">${esc(it.n)} <span class="hs">${esc(it.hs)}</span></button>`; };
  const procLink = (p) => (PR[p] ? `<button type="button" class="link-btn" data-proc="${p}">${esc(PR[p].n)}</button>` : esc(p));

  function hsPathHtml(hs) {
    const ch = hsChain(hs);
    if (!ch.length) return "";
    return `<div class="dd-path">${ch.map((k) => `<span><b>${esc(k)}</b> ${esc(D.hsDict[k])}</span>`).join(" → ")}</div>`;
  }
  function openItem(id) {
    const it = IT[id]; if (!it) return;
    const c = CL[it.k];
    const mk = makersOf(id), us = usesOf(id);
    dBody.innerHTML = `<div class="dd" style="${cvar(it.k)}">
      <p class="dd-kind">${esc(c.name)}</p>
      <h2 id="dTitle">${esc(it.n)}</h2>
      ${it.a ? `<p class="dd-alias">${esc(it.a)}</p>` : ""}
      <div class="dd-hs"><span class="small muted">Kode HS (analisis penyusun)</span> ${hsPill(it.hs)} ${hsPathHtml(it.hs)}</div>
      <h3>Apa ini</h3><p>${esc(it.d)}</p>
      <h3>Dipakai untuk</h3><p>${esc(it.u)}</p>
      <h3>Alasan kode</h3><p>${esc(it.h)}</p>
      ${mk.length ? `<h3>Dibuat dari</h3><div class="dd-flow">${mk.map((m) => m.p.startsWith("!") ? `<div>${esc(m.p.slice(1))}</div>` : `<div>${procLink(m.p)} dari <span class="chips-row" style="display:inline-flex">${m.ins.map(chip).join(" ")}</span></div>`).join("")}</div>` : ""}
      ${us.length ? `<h3>Diolah menjadi</h3><div class="dd-flow">${us.map((u) => u.p === "~" ? `<div class="chips-row">${u.outs.map(chip).join(" ")}</div>` : `<div>${procLink(u.p)} → <span class="chips-row" style="display:inline-flex">${u.outs.map(chip).join(" ")}</span></div>`).join("")}</div>` : ""}
      <p style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn small primary" href="#fokus/${it.id}">Fokus produk ini</a><a class="btn small" href="#klaster/${it.k}">Lihat di pohon industri</a></p>
    </div>`;
    linkify(dBody);
    if (!dlg.open) dlg.showModal();
    dBody.scrollTop = 0; dlg.scrollTop = 0;
  }
  function procIO(p) {
    const F = allFlows();
    const nodes = F.flat().filter((n) => n.startsWith("@") && procOf(n) === p);
    const ins = new Set(), outs = new Set();
    nodes.forEach((n) => { F.forEach(([a, b]) => { if (b === n) ins.add(a); if (a === n) outs.add(b); }); });
    return { ins: [...ins], outs: [...outs] };
  }
  function openProc(p) {
    const P = PR[p]; if (!P) return;
    const io = procIO(p);
    dBody.innerHTML = `<div class="dd">
      <p class="dd-kind">Proses</p>
      <h2 id="dTitle">${esc(P.n)}</h2>
      <p class="dd-alias mono">${esc(P.t)}</p>
      <h3>Apa yang terjadi</h3><p>${esc(P.d)}</p>
      <h3>Kenapa dilakukan</h3><p>${esc(P.why)}</p>
      <h3>Bahan masuk</h3><div class="chips-row">${io.ins.map(chip).join("")}</div>
      <h3>Hasil</h3><div class="chips-row">${io.outs.map(chip).join("")}</div>
      <h3>Pengaruh pada kode HS</h3><p>${esc(P.out)}</p>
    </div>`;
    linkify(dBody);
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-item]"); if (a) { e.preventDefault(); closeTips(); openItem(a.dataset.item); return; }
    const p = e.target.closest("[data-proc]"); if (p) { e.preventDefault(); closeTips(); openProc(p.dataset.proc); return; }
    const k = e.target.closest('a[href^="#kode/"], a[href^="#klaster/"], a[href^="#fokus/"], a.btn[href^="#"]'); if (k && dlg.open) dlg.close();
  });

  /* =====================================================
     Kartu istilah (term) + tautan otomatis
     ===================================================== */
  const TERMS = [];
  const NOLINK = new Set(["Pos", "Subpos"]);
  D.glos.forEach((g, i) => { if (NOLINK.has(g.t)) return; [g.t, ...g.a].forEach((w) => { if (w && w.length >= 2) TERMS.push({ w, kind: "g", ref: i }); }); });
  Object.values(IT).forEach((it) => TERMS.push({ w: it.n, kind: "p", ref: it.id }));
  const TMAP = new Map();
  TERMS.forEach((t) => { const k = norm(t.w); if (!TMAP.has(k)) TMAP.set(k, t); });
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = [...TMAP.keys()].sort((a, b) => b.length - a.length);
  const hsKeys = Object.keys(D.hsDict).filter((k) => k.length >= 5 && !/^\d{4}\.\d$/.test(k)).sort((a, b) => b.length - a.length);
  const TERM_RE = new RegExp(`(?<![\\p{L}\\d])(${hsKeys.map(reEsc).join("|")}|${words.map(reEsc).join("|")})(?![\\p{L}\\d])`, "giu");
  const SKIP = "a,button,h1,h2,h3,h4,label,select,option,input,textarea,summary,code,kbd,svg,.term,.code-pill,.chip,.tip-head,.tip-actions,.tip-hs,.dd-path,.formula,.res-code .cd,.bb-kt,.qz-opts,.dd-kind,.bb-gl dt,.pager,.anat-big,.no-term,.crumbs,.toc,.toc-inline,.page-meta,.search-results,.sidebar,.topbar,.side-foot";
  const keyOf = (sp) => (sp.dataset.g != null ? "g:" + sp.dataset.g : sp.dataset.p ? "p:" + sp.dataset.p : "hs:" + sp.dataset.hs);
  let linking = false;
  function linkify(root) {
    if (!root) return;
    linking = true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim().length < 2 || !n.parentElement || n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    const seen = new Map();
    nodes.forEach((node) => {
      const block = node.parentElement.closest("p,li,td,dd,figcaption,div,dt") || root;
      // istilah yang sudah bertaut di blok ini tidak ditautkan lagi (aman bila dijalankan berulang)
      if (!seen.has(block)) seen.set(block, new Set($$(".term", block).map(keyOf)));
      const used = seen.get(block);
      const selfEl = node.parentElement.closest("[data-self-term]");
      const self = selfEl ? selfEl.dataset.selfTerm : null;
      const text = node.nodeValue;
      TERM_RE.lastIndex = 0;
      let m, last = 0, frag = null;
      while ((m = TERM_RE.exec(text))) {
        const raw = m[1];
        let key, an, av;
        if (D.hsDict[raw]) { key = "hs:" + raw; an = "data-hs"; av = raw; }
        else { const t = TMAP.get(norm(raw)); if (!t) continue; key = t.kind + ":" + t.ref; an = t.kind === "g" ? "data-g" : "data-p"; av = t.ref; }
        if (used.has(key) || key === self) continue;
        used.add(key);
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const span = document.createElement("span");
        span.className = "term" + (key.startsWith("hs:") ? " term-hs" : "");
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        span.setAttribute(an, av);
        span.textContent = raw;
        frag.appendChild(span);
        last = m.index + raw.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
    });
    if (obs) obs.takeRecords();
    linking = false;
  }
  // isi yang digambar ulang (kalkulator, tabel, bagan, kuis, dialog) otomatis ikut ditautkan
  let obs = null, pend = new Set(), lt = 0;
  function watch(el) {
    if (!obs) obs = new MutationObserver((ms) => {
      if (linking) return;
      ms.forEach((m) => m.addedNodes.forEach((n) => { const e = n.nodeType === 1 ? n : n.parentElement; if (e && !(e.classList && e.classList.contains("term"))) pend.add(e); }));
      if (!pend.size) return;
      clearTimeout(lt);
      lt = setTimeout(() => { const list = [...pend]; pend.clear(); list.filter((e) => e.isConnected && !list.some((o) => o !== e && o.contains(e))).forEach(linkify); }, 40);
    });
    obs.observe(el, { childList: true, subtree: true });
  }

  const layer = $("#tipLayer");
  let tipStack = [], showT = null;
  const isSheet = () => matchMedia("(max-width: 640px), (pointer: coarse)").matches;
  function tipContent(el) {
    if (el.dataset.g != null) {
      const g = D.glos[+el.dataset.g];
      return { kind: "Istilah · " + g.c, title: g.t, alias: g.a.join(", "), body: `<p>${esc(g.d)}</p>`, key: "g:" + el.dataset.g, actions: `<a class="btn small" href="#glosarium">Glosarium</a>` };
    }
    if (el.dataset.p) {
      const it = IT[el.dataset.p];
      return { kind: "Produk · " + CL[it.k].name, title: it.n, alias: it.a, body: `<p>${esc(it.d)}</p><div class="tip-hs"><span class="tip-hs-l">Kode HS</span>${hsPill(it.hs)}</div>`, key: "p:" + it.id, actions: `<button class="btn small primary" type="button" data-item="${it.id}">Detail produk</button>` };
    }
    if (el.dataset.hs) {
      const k = el.dataset.hs, its = itemsOfCode(k);
      return { kind: "Kode HS", title: k, alias: "", body: `<p>${esc(D.hsDict[k])}</p>${hsPathHtml(k)}${its.length ? `<div class="tip-rel"><span class="tip-rel-l">Produk di kode ini</span><div class="chips-row">${its.slice(0, 8).map((it) => chip(it.id)).join("")}</div></div>` : ""}`, key: "hs:" + k, actions: `<a class="btn small" href="#kode/${k}">Buka di Kamus HS</a>` };
    }
  }
  /* kartu bertingkat: istilah di dalam kartu bisa di-hover/diklik lagi dan membuka kartu baru di atasnya */
  const hostEl = () => document.querySelector("dialog[open]") || document.body;
  function placeTip(t) {
    const el = t.el;
    if (isSheet()) { el.style.left = el.style.top = ""; return; }
    const a = t.anchor && t.anchor.isConnected ? t.anchor.getBoundingClientRect() : null;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x, y;
    if (a) {
      x = Math.min(Math.max(8, a.left - 16), innerWidth - w - 8);
      y = a.bottom + 8;
      if (y + h > innerHeight - 8 && a.top - h - 8 > 8) y = a.top - h - 8;
      if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
    } else { x = (innerWidth - w) / 2; y = Math.max(8, (innerHeight - h) / 3); }
    el.style.left = x + "px"; el.style.top = y + "px";
  }
  function openTip(anchor, level, pinned) {
    const c = tipContent(anchor); if (!c) return;
    closeFrom(level);
    const host = hostEl(); if (layer.parentNode !== host) host.appendChild(layer);
    const el = document.createElement("div");
    el.className = "tip" + (pinned ? " pinned" : "");
    el.setAttribute("role", "dialog"); el.setAttribute("aria-label", c.title);
    el.dataset.level = level; el.style.zIndex = 1000 + level;
    el.innerHTML = `<div class="tip-head">${level ? `<button class="tip-back" type="button" aria-label="Kembali ke istilah sebelumnya">←</button>` : ""}<div class="tip-titles"><span class="tip-kind">${esc(c.kind)}</span><span class="tip-title">${esc(c.title)}</span>${c.alias ? `<span class="tip-alias">${esc(c.alias)}</span>` : ""}</div><button class="tip-x-btn" type="button" aria-label="Tutup">✕</button></div>
      <div class="tip-body">${c.body}</div><div class="tip-actions">${c.actions || ""}</div>`;
    layer.appendChild(el);
    const t = { el, anchor, pinned: !!pinned, timer: null };
    tipStack[level] = t; tipStack.length = level + 1;
    const body = $(".tip-body", el);
    // istilah yang sedang terbuka di kartu mana pun dalam tumpukan tidak ditautkan lagi
    body.dataset.selfTerm = c.key; linkify(body);
    const open = new Set(tipStack.slice(0, level).map((p) => $(".tip-body", p.el).dataset.selfTerm));
    $$(".term", body).forEach((sp) => { if (open.has(keyOf(sp))) sp.replaceWith(sp.textContent); });
    obs && obs.takeRecords();
    placeTip(t);
    anchor.classList.add("term-open");
    el.addEventListener("mouseenter", () => { for (let i = 0; i <= level; i++) if (tipStack[i]) clearTimeout(tipStack[i].timer); });
    el.addEventListener("mouseleave", (ev) => { if (!t.pinned && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest(".tip"))) laterClose(level); });
    layer.classList.toggle("sheet", isSheet());
    return t;
  }
  function closeFrom(level) {
    for (let i = tipStack.length - 1; i >= level; i--) {
      const t = tipStack[i]; if (!t) continue;
      clearTimeout(t.timer); t.anchor.classList.remove("term-open"); t.el.remove();
    }
    tipStack.length = Math.min(tipStack.length, level);
    if (!tipStack.length) layer.classList.remove("sheet");
  }
  function closeTips() { closeFrom(0); }
  function laterClose(level) {
    // kursor keluar dari semua kartu: tutup dari kartu ini turun ke kartu pertama yang belum disematkan
    for (let i = level; i >= 0; i--) {
      const t = tipStack[i]; if (!t || t.pinned) return;
      clearTimeout(t.timer); t.timer = setTimeout(() => closeFrom(i), 280);
    }
  }
  const levelOf = (node) => { const c = node.closest(".tip"); return c ? +c.dataset.level + 1 : 0; };
  const pin = (t) => { if (t) { t.pinned = true; t.el.classList.add("pinned"); clearTimeout(t.timer); } };
  document.addEventListener("mouseover", (e) => {
    if (isSheet()) return;
    const t = e.target.closest && e.target.closest(".term"); if (!t) return;
    const lvl = levelOf(t);
    for (let i = 0; i < lvl; i++) if (tipStack[i]) clearTimeout(tipStack[i].timer);
    const cur = tipStack[lvl];
    if (cur && cur.anchor === t) { clearTimeout(cur.timer); return; }
    if (cur && cur.pinned) return;
    clearTimeout(showT);
    showT = setTimeout(() => openTip(t, lvl, false), 220);
  });
  document.addEventListener("mouseout", (e) => {
    const t = e.target.closest && e.target.closest(".term"); if (!t) return;
    clearTimeout(showT);
    const to = e.relatedTarget;
    if (to && to.closest && to.closest(".tip")) return;
    const lvl = levelOf(t);
    if (tipStack[lvl] && tipStack[lvl].anchor === t) laterClose(lvl);
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".term");
    if (t) {
      e.preventDefault(); e.stopPropagation(); clearTimeout(showT);
      const lvl = levelOf(t), cur = tipStack[lvl];
      if (cur && cur.anchor === t) pin(cur); else openTip(t, lvl, true);
      for (let i = 0; i < lvl; i++) pin(tipStack[i]);
      return;
    }
    const tip = e.target.closest(".tip");
    if (tip) {
      const lvl = +tip.dataset.level;
      if (e.target.closest(".tip-x-btn, .tip-back")) { e.stopPropagation(); closeFrom(lvl); return; }
      if (e.target.closest("a, button, [data-item], [data-proc]")) { setTimeout(closeTips); return; }
      pin(tipStack[lvl]);
      return;
    }
    if (tipStack.length) closeTips();
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tipStack.length) { e.stopPropagation(); e.preventDefault(); closeFrom(tipStack.length - 1); return; }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("term")) {
      e.preventDefault();
      const t = openTip(e.target, levelOf(e.target), true);
      const f = t && $(".term, button", t.el); if (f) f.focus({ preventScroll: true });
    }
  }, true);
  const repositionTips = () => tipStack.forEach((t) => {
    if (!t) return;
    if (!t.pinned && t.anchor.isConnected) { const r = t.anchor.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return closeFrom(+t.el.dataset.level); }
    placeTip(t);
  });
  addEventListener("scroll", () => requestAnimationFrame(repositionTips), { passive: true, capture: true });
  addEventListener("resize", () => requestAnimationFrame(repositionTips));

  /* =====================================================
     Pencarian
     ===================================================== */
  const INDEX = [];
  ORDER.forEach((id) => {
    INDEX.push({ g: "Bab", l: PAGE[id].short.replace(/&amp;/g, "&"), s: PAGE[id].title, go: () => (location.hash = id) });
    $$(".h-sec", PAGE[id].el).forEach((h) => { if (!h.id) h.id = id + "-" + norm(h.textContent).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); const hid = h.id; INDEX.push({ g: "Bagian bab", l: h.textContent.trim(), s: PAGE[id].short.replace(/&amp;/g, "&"), go: () => { location.hash = hid; } }); });
  });
  Object.values(IT).forEach((it) => INDEX.push({ g: "Produk", l: it.n, s: `${it.hs} · ${it.a}`, x: it.a + " " + it.hs, go: () => openItem(it.id) }));
  Object.entries(PR).forEach(([k, p]) => INDEX.push({ g: "Proses", l: p.n, s: p.t, go: () => openProc(k) }));
  D.glos.forEach((g) => INDEX.push({ g: "Istilah", l: g.t, s: g.d.slice(0, 90) + "…", x: g.a.join(" "), go: () => { location.hash = "glosarium"; setTimeout(() => { const q = $("#glQ"); q.value = g.t; q.dispatchEvent(new Event("input")); }, 30); } }));
  Object.entries(D.hsDict).forEach(([k, d]) => { if (k.length > 2) INDEX.push({ g: "Kode HS", l: k, s: d, go: () => (location.hash = "kode/" + k) }); });
  INDEX.forEach((r) => { r.n = norm(r.l); r.a = norm((r.x || "") + " " + r.s); });

  const sIn = $("#gSearch"), sOut = $("#gResults");
  let sSel = 0, sRes = [];
  function doSearch() {
    const q = norm(sIn.value.trim());
    if (!q) { sOut.hidden = true; sIn.setAttribute("aria-expanded", "false"); return; }
    const toks = q.split(/\s+/);
    sRes = INDEX.map((r) => {
      let sc = 0;
      if (r.n === q) sc = 100; else if (r.n.startsWith(q)) sc = 60; else if (r.n.includes(q)) sc = 40;
      else if (toks.every((t) => r.n.includes(t) || r.a.includes(t))) sc = 15;
      return { r, sc };
    }).filter((x) => x.sc).sort((a, b) => b.sc - a.sc).slice(0, 24).map((x) => x.r);
    sSel = 0;
    if (!sRes.length) { sOut.innerHTML = `<div class="sr-empty">Tidak ada hasil untuk "${esc(sIn.value)}".</div>`; }
    else {
      let html = "", g = null;
      sRes.forEach((r, i) => { if (r.g !== g) { g = r.g; html += `<div class="sr-g">${g}</div>`; } html += `<button type="button" class="sr-item${i === 0 ? " sel" : ""}" data-i="${i}" role="option"><span class="sr-l">${esc(r.l)}</span><span class="sr-s">${esc(r.s)}</span></button>`; });
      sOut.innerHTML = html;
    }
    sOut.hidden = false; sIn.setAttribute("aria-expanded", "true");
  }
  function pick(i) { const r = sRes[i]; if (!r) return; sOut.hidden = true; sIn.value = ""; sIn.blur(); r.go(); }
  sIn.addEventListener("input", doSearch);
  sIn.addEventListener("focus", () => { if (sIn.value) doSearch(); });
  sIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sSel = Math.max(0, Math.min(sRes.length - 1, sSel + (e.key === "ArrowDown" ? 1 : -1))); $$(".sr-item", sOut).forEach((b, i) => b.classList.toggle("sel", i === sSel)); const s = $(".sr-item.sel", sOut); if (s) s.scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter") { e.preventDefault(); pick(sSel); }
    else if (e.key === "Escape") { sOut.hidden = true; sIn.blur(); }
  });
  sOut.addEventListener("mousedown", (e) => { const b = e.target.closest(".sr-item"); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
  sIn.addEventListener("blur", () => setTimeout(() => (sOut.hidden = true), 150));
  document.addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); sIn.focus(); } });

  /* =====================================================
     Peta pikiran
     ===================================================== */
  function initMind() {
    const box = $("#mmBox");
    const ctx = document.createElement("canvas").getContext("2d");
    const tw = (s, d) => { ctx.font = d === 0 ? "600 16px Georgia, serif" : d === 1 ? "650 13px system-ui, sans-serif" : "13px system-ui, sans-serif"; return ctx.measureText(s).width; };
    let uid = 0;
    const build = (a, d) => ({ id: uid++, t: a[0], kids: (a[1] || []).map((c) => build(c, d + 1)), link: a[2], d, open: d < 1 });
    const root = build(D.mind, 0);
    const setAll = (n, v) => { if (n.d > 0) n.open = v; else n.open = true; n.kids.forEach((k) => setAll(k, v)); };
    function draw() {
      const ROW = 30, colX = [0];
      const depthW = {};
      (function mw(n) { depthW[n.d] = Math.max(depthW[n.d] || 0, tw(n.t, n.d) + (n.d < 2 ? 28 : 12)); if (n.open) n.kids.forEach(mw); })(root);
      for (let d = 1; d < 6; d++) colX[d] = colX[d - 1] + (depthW[d - 1] || 0) + 46;
      let row = 0;
      (function lay(n) {
        n.x = colX[n.d];
        if (n.open && n.kids.length) { n.kids.forEach(lay); n.y = (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2; }
        else n.y = row++ * ROW + 20;
      })(root);
      const W = Math.max(...Object.keys(depthW).map((d) => colX[d] + depthW[d])) + 40, H = row * ROW + 20;
      let links = "", nodes = "";
      (function dr(n) {
        const w = tw(n.t, n.d);
        const right = n.x + w + (n.d < 2 ? 24 : 4);
        if (n.open) n.kids.forEach((k) => { const x1 = right + (n.kids.length ? 14 : 0), x2 = k.x - 4; links += `<path class="bbm-link" d="M${x1},${n.y} C${(x1 + x2) / 2},${n.y} ${(x1 + x2) / 2},${k.y} ${x2},${k.y}"/>`; dr(k); });
        const code = n.t.match(/·\s*([\d.–\s]+(?:\s*\/\s*[\d.]+)?)$/);
        const label = code ? `${esc(n.t.slice(0, code.index))}<tspan class="bbm-code">· ${esc(code[1])}</tspan>` : esc(n.t);
        if (n.d === 0) nodes += `<rect class="bbm-pill" x="${n.x - 4}" y="${n.y - 15}" width="${w + 28}" height="30" rx="15"/>`;
        if (n.d === 1) nodes += `<rect class="bbm-pill1" x="${n.x - 4}" y="${n.y - 13}" width="${w + 28}" height="26" rx="6"/>`;
        nodes += `<text class="bbm-t d${n.d}${n.link ? " lnk" : ""}" x="${n.x + (n.d < 2 ? 10 : 0)}" y="${n.y + 4.5}" ${n.link ? `data-go="${n.link}"` : ""}>${label}</text>`;
        if (n.kids.length) nodes += `<g class="bbm-tog" data-id="${n.id}" transform="translate(${right + 8},${n.y})" role="button" aria-label="buka/tutup"><circle r="8"/><text y="4" text-anchor="middle">${n.open ? "−" : n.kids.length}</text></g>`;
      })(root);
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${links}${nodes}</svg>`;
    }
    const find = (n, id) => (n.id === id ? n : n.kids.reduce((r, k) => r || find(k, id), null));
    box.addEventListener("click", (e) => {
      const g = e.target.closest(".bbm-tog"); if (g) { const n = find(root, +g.dataset.id); n.open = !n.open; draw(); return; }
      const t = e.target.closest("[data-go]"); if (t) location.hash = t.dataset.go;
    });
    $("#mmOpen").onclick = () => { setAll(root, true); draw(); };
    $("#mmClose").onclick = () => { setAll(root, false); draw(); };
    draw();
  }

  /* =====================================================
     Unsur paduan (bab "Apa itu paduan fero")
     ===================================================== */
  const UNSUR = [
    ["Mn", "Mangan", "Mengikat belerang (MnS) dan oksigen, menambah kekuatan dan kemampukerasan. Dipakai di hampir semua baja.", "> 30 %", ["femn_hc", "simn", "femn_lc"]],
    ["Si", "Silikon", "Deoksidator kuat, menambah kekuatan, dan memperbaiki sifat magnet baja listrik.", "> 8 %", ["fesi75", "fesi45", "simn"]],
    ["Cr", "Kromium", "Membentuk lapisan oksida pelindung: ≥ 10,5 % membuat baja tahan karat; juga menaikkan kekerasan.", "> 10 %", ["fecr_hc", "charge_chrome", "fecr_lc"]],
    ["Ni", "Nikel", "Menstabilkan struktur austenit (baja tahan karat 300), menaikkan ketangguhan suhu rendah.", "unsur lain, total > 10 %", ["npi_rkef", "feni"]],
    ["Mo", "Molibdenum", "Tahan korosi sumuran dan kuat pada suhu tinggi.", "unsur lain > 10 %", ["femo"]],
    ["W", "Tungsten", "Karbida keras untuk baja kecepatan tinggi dan perkakas panas.", "unsur lain > 10 %", ["few"]],
    ["V", "Vanadium", "Karbida/nitrida halus: menghaluskan butir dan menaikkan kekuatan baja HSLA.", "unsur lain > 10 %", ["fev"]],
    ["Nb", "Niobium", "Mikropaduan HSLA; 0,02–0,05 % sudah berpengaruh.", "unsur lain > 10 %", ["fenb"]],
    ["Ti", "Titanium", "Mengikat N dan C, deoksidator, penstabil baja tahan karat.", "unsur lain > 10 %", ["feti"]],
    ["B", "Boron", "Puluhan ppm menaikkan kemampukerasan.", "unsur lain > 10 %", ["feb"]],
    ["P", "Fosfor", "Biasanya pengotor; sengaja ditambahkan di baja tahan cuaca.", "> 3 %", ["fep"]],
    ["Al", "Aluminium", "Deoksidator terkuat yang umum; pengikat nitrogen.", "unsur lain > 10 %", ["feal"]],
    ["Mg", "Magnesium", "Membulatkan grafit besi tuang (nodularisasi), desulfurisasi.", "unsur lain > 10 %", ["fesimg"]],
    ["Ca", "Kalsium", "Deoksidasi, desulfurisasi, modifikasi bentuk inklusi.", "unsur lain > 10 %", ["casi"]]
  ];
  function initUnsur() {
    const box = $("#unsurGrid"); if (!box) return;
    box.innerHTML = UNSUR.map(([s, n, f, b, its]) => `<div class="card fa-el"><div class="fa-el-h"><span class="fa-sym">${s}</span><b>${n}</b></div><p class="small">${esc(f)}</p><p class="small muted no-term">Batas Catatan 1(c): <b>${esc(b)}</b></p><div class="chips-row">${its.map(chip).join("")}</div></div>`).join("");
  }

  /* =====================================================
     Penentu pos/subpos Bab 72
     ===================================================== */
  const EL = ["Fe", "C", "Mn", "Si", "Cr", "Ni", "Mo", "W", "Ti", "V", "Nb", "Al", "B", "P", "Cu", "Co", "Mg", "Ca", "Zr", "S", "Lain"];
  const ELN = { Fe: "Besi", C: "Karbon", Mn: "Mangan", Si: "Silikon", Cr: "Kromium", Ni: "Nikel", Mo: "Molibdenum", W: "Tungsten", Ti: "Titanium", V: "Vanadium", Nb: "Niobium", Al: "Aluminium", B: "Boron", P: "Fosfor", Cu: "Tembaga", Co: "Kobalt", Mg: "Magnesium", Ca: "Kalsium", Zr: "Zirkonium", S: "Belerang", Lain: "Lainnya (tidak dirinci)" };
  const BASE = ["Fe", "Mn", "Cr", "Ni", "Mo", "W", "Ti", "V", "Nb", "Al", "Cu", "Co", "Mg", "Zr"];
  const MAIN = ["Fe", "C", "Cr", "Mn", "P", "Si"];
  const OTHERS = EL.filter((e) => !MAIN.includes(e));
  const PRESETS = [
    ["FeMn karbon tinggi", { Mn: 78, C: 7, Si: 1, P: 0.2, S: 0.02 }],
    ["FeMn75 Si 9 %", { Mn: 75, C: 6, Si: 9, P: 0.4, S: 0.02 }],
    ["FeMn karbon sedang", { Mn: 80, C: 1.5, Si: 1.5, P: 0.2, S: 0.02 }],
    ["Silikomangan 17", { Mn: 66, Si: 17, C: 2, P: 0.2, S: 0.02 }],
    ["Besi cermin", { Mn: 20, C: 5, Si: 1, P: 0.1 }],
    ["Besi pig", { C: 4.2, Si: 1, Mn: 0.5, P: 0.1, S: 0.03 }],
    ["FeSi75", { Si: 75, Al: 1.5, C: 0.1, P: 0.03 }],
    ["FeSi45", { Si: 45, Al: 1.5, C: 0.15, P: 0.04 }],
    ["FeSiMg Mg 6 %", { Si: 46, Mg: 6, Ca: 1, Al: 0.8 }],
    ["FeSiMg Mg 12 %", { Si: 46, Mg: 12, Ca: 1.5, Al: 0.8 }],
    ["CaSi (Fe ±8 %)", { Ca: 30, Si: 60, Al: 1.2, C: 0.5 }],
    ["CaSi (Fe 3 %)", { Ca: 32, Si: 63, Al: 1.5, C: 0.5 }],
    ["Silikon logam", { Si: 98.8, Al: 0.4, Ca: 0.3 }],
    ["FeCr karbon tinggi", { Cr: 65, C: 7.5, Si: 1.5, P: 0.03, S: 0.05 }],
    ["FeCr Si 9 %", { Cr: 60, C: 7, Si: 9, P: 0.03, S: 0.03 }],
    ["FeCr karbon rendah", { Cr: 68, C: 0.05, Si: 1, P: 0.03 }],
    ["FeSiCr40", { Cr: 38, Si: 41, C: 0.1, P: 0.03 }],
    ["NPI Ni 12 %", { Ni: 12, C: 2.5, Si: 2, Cr: 1.5, Co: 0.3, P: 0.03, S: 0.2 }],
    ["NPI Ni 8 %", { Ni: 8, C: 3, Si: 1.5, Cr: 1.5, Co: 0.2, P: 0.04, S: 0.1 }],
    ["Feronikel kasar S 0,6 %", { Ni: 22, C: 2, Si: 0.5, P: 0.1, S: 0.6 }, "tidak"],
    ["Feronikel FeNi20", { Ni: 20, C: 1.8, Si: 0.3, Cr: 1, S: 0.05, P: 0.02 }],
    ["FeMo70", { Mo: 70, Si: 1, C: 0.08, Cu: 0.5 }],
    ["FeV80", { V: 80, Al: 1.5, Si: 1, C: 0.2 }],
    ["FeTi70", { Ti: 70, Al: 4, V: 1, Si: 0.3 }],
    ["FeTi35 Al 14 %", { Ti: 35, Al: 14, Si: 7, C: 0.2 }],
    ["FeNb65", { Nb: 65, Si: 2, Al: 1.5, Lain: 0.5, C: 0.1 }],
    ["FeB18", { B: 18, Si: 1, Al: 2, C: 0.2 }],
    ["Mangan logam", { Mn: 99.7, C: 0.03, S: 0.05 }],
    ["Kromium logam", { Cr: 99, Al: 0.3, Si: 0.3 }]
  ];
  const METAL_CODE = { Mn: ["8111.00.90", "mangan"], Cr: ["8112.21.00", "kromium"], Ni: ["7502.20.00", "nikel"], Al: ["7601.20.00", "aluminium"], Ti: ["8108.20.00", "titanium"], Mo: ["8102.94.00", "molibdenum"], W: ["8101.94.00", "tungsten"], V: ["8112.92.00", "vanadium"], Nb: ["8112.92.00", "niobium"], Co: ["8105.20.10", "kobalt"], Mg: ["8104.19.00", "magnesium"], Zr: ["8109.29.00", "zirkonium"], Cu: ["7403.29.00", "tembaga"] };
  const f2 = (x) => fmt(x, x >= 10 || Number.isInteger(x) ? 1 : 2);
  function classify72(c0, o) {
    const c = {}; EL.forEach((e) => (c[e] = Math.max(0, +c0[e] || 0)));
    const total = EL.reduce((s, e) => s + c[e], 0);
    const oth = OTHERS.reduce((s, e) => s + c[e], 0);
    const st = [], warn = [];
    const R = (code, title, extra) => Object.assign({ code, title, steps: st, warn, total, oth, c }, extra || {});
    if (Math.abs(total - 100) > 1.5) warn.push(`Jumlah semua unsur ${fmt(total, 2)} %, bukan 100 %. Periksa angka atau isi besi sebagai sisa.`);
    if (c.Lain > 10) warn.push("'Lainnya' lebih dari 10 %. Untuk Catatan Subpos 2 setiap unsur harus dirinci, karena hanya unsur yang masing-masing > 10 % yang dihitung.");
    if (o.bentuk === "barang") {
      st.push(["no", "Barang sudah berbentuk barang jadi atau coran berbentuk (bukan pig, blok, bongkah, granul, bubuk, atau hasil cor kontinu)."]);
      st.push(["go", "EN 72.01 dan 72.02 hanya mencakup bentuk asal. Barang berbentuk dikaji di Bab 73 atau bab barang tersebut."]);
      return R("Bab 73 (kaji)", "Bukan bentuk asal", { kajian: true });
    }
    // ---- Fe < 4 %
    if (c.Fe < 4) {
      st.push(["no", `Fe ${f2(c.Fe)} % < 4 % → bukan paduan fero (Catatan 1(c) Bab 72 mensyaratkan besi 4 % atau lebih).`]);
      const base = BASE.reduce((s, e) => s + c[e], 0), non = total - base;
      if (base > 0 && base >= non) {
        const m = BASE.filter((e) => e !== "Fe").sort((a, b) => c[b] - c[a])[0];
        st.push(["ok", `Logam tidak mulia Bagian XV total ${f2(base)} % ≥ unsur lain ${f2(non)} % → paduan logam tidak mulia (Catatan 5(b) Bagian XV).`]);
        st.push(["ok", `Logam yang dominan menurut berat: ${ELN[m]} ${f2(c[m])} % → diklasifikasikan sebagai ${METAL_CODE[m][1]} (Catatan 5(a) Bagian XV).`]);
        let code = METAL_CODE[m][0], extra = {};
        if (m === "Ni" && c.Ni >= 99) code = "7502.10.00";
        if (m === "Al" && c.Al >= 99) code = "7601.10.00";
        if (m === "Cu") { extra.kajian = true; st.push(["go", "Paduan kaya tembaga yang dipakai sebagai bahan tambahan bisa menjadi paduan utama tembaga 7405.00.00 (Catatan 1(c) Bab 74); perlu kajian."]); }
        st.push(["go", `Bentuk tidak ditempa → ${code}.`]);
        return R(code, `Paduan ${METAL_CODE[m][1]} (Bab ${code.slice(0, 2)})`, extra);
      }
      st.push(["no", `Logam tidak mulia Bagian XV total ${f2(base)} % < unsur lain ${f2(non)} % → bukan paduan logam tidak mulia (Catatan 5(b) Bagian XV).`]);
      if (c.Ca > 10 && c.Si > 8) {
        st.push(["go", "Ca dan Si dominan dengan Fe < 4 % → kalsium silisida. EN 72.02 pengecualian (a): masuk Bab 28."]);
        return R("2850.00.00", "Silisida (Bab 28)");
      }
      if (c.Si >= 50 && c.Si >= Math.max(...EL.filter((e) => e !== "Si").map((e) => c[e]))) {
        const code = c.Si >= 99.99 ? "2804.61.00" : "2804.69.00";
        st.push(["go", `Silikon unsur dominan (${f2(c.Si)} %) → silikon Bab 28; ${c.Si >= 99.99 ? "≥ 99,99 % Si" : "< 99,99 % Si"} → ${code}.`]);
        return R(code, "Silikon (Bab 28)");
      }
      st.push(["go", "EN Bagian XV (Ketentuan Umum A(3)): paduan yang unsur bukan logamnya lebih berat umumnya masuk pos 38.24. Perlu kajian dengan uraian barang lengkap."]);
      return R("38.24 (kaji)", "Bukan Bab 72", { kajian: true });
    }
    st.push(["ok", `Fe ${f2(c.Fe)} % ≥ 4 % → syarat besi untuk paduan fero terpenuhi.`]);
    // ---- besi pig / besi cermin
    const pigOK = c.C > 2 && c.Cr <= 10 && c.P <= 3 && c.Si <= 8 && oth <= 10;
    if (pigOK && c.Mn <= 30) {
      if (c.Mn <= 6) {
        st.push(["ok", `C ${f2(c.C)} % > 2 %; Cr ≤ 10, Mn ≤ 6, P ≤ 3, Si ≤ 8 %, unsur lain total ${f2(oth)} % ≤ 10 % → besi pig (Catatan 1(a) Bab 72).`]);
        const alloy = c.Cr > 0.2 || c.Cu > 0.3 || c.Ni > 0.3 || ["Al", "Mo", "Ti", "W", "V"].some((e) => c[e] > 0.1);
        if (alloy) { st.push(["go", "Mengandung Cr > 0,2 %, Cu > 0,3 %, Ni > 0,3 %, atau Al/Mo/Ti/W/V > 0,1 % → besi pig paduan (Catatan Subpos 1(a)) → 7201.50.00."]); return R("7201.50.00", "Besi pig paduan"); }
        const code = c.P <= 0.5 ? "7201.10.00" : "7201.20.00";
        st.push(["go", `Besi pig bukan paduan, P ${f2(c.P)} % ${c.P <= 0.5 ? "≤" : ">"} 0,5 % → ${code}.`]);
        return R(code, "Besi pig bukan paduan");
      }
      st.push(["ok", `C ${f2(c.C)} % > 2 % dan Mn ${f2(c.Mn)} % di atas 6 % tetapi ≤ 30 %, unsur lain sesuai batas besi pig → besi cermin (Catatan 1(b) Bab 72).`]);
      st.push(["go", "Besi cermin → 7201.50.00 (belum paduan fero karena Mn ≤ 30 %)."]);
      return R("7201.50.00", "Besi cermin (spiegeleisen)");
    }
    if (c.C > 2) st.push(["no", `Bukan besi pig: ${[c.Cr > 10 && "Cr > 10 %", c.Mn > 30 && "Mn > 30 %", c.P > 3 && "P > 3 %", c.Si > 8 && "Si > 8 %", oth > 10 && `unsur lain total ${f2(oth)} % > 10 %`].filter(Boolean).join(", ")}.`]);
    else st.push(["no", `C ${f2(c.C)} % ≤ 2 % → bukan besi pig.`]);
    // ---- paduan fero
    const trig = [c.Cr > 10 && `Cr ${f2(c.Cr)} % > 10 %`, c.Mn > 30 && `Mn ${f2(c.Mn)} % > 30 %`, c.P > 3 && `P ${f2(c.P)} % > 3 %`, c.Si > 8 && `Si ${f2(c.Si)} % > 8 %`, oth > 10 && `unsur lain total ${f2(oth)} % > 10 %`].filter(Boolean);
    if (!trig.length) {
      st.push(["no", "Tidak ada unsur yang melewati batas Catatan 1(c) → bukan paduan fero."]);
      if (c.Cr >= 10.5 && c.C <= 1.2) { st.push(["go", "Cr ≥ 10,5 % dan C ≤ 1,2 % → baja tahan karat (Catatan 1(e)): 72.18–72.23 menurut bentuk. Bongkah hasil lebur skrap yang cacat bisa dikaji sebagai 7204.50.00."]); return R("72.18 (kaji)", "Baja tahan karat", { kajian: true }); }
      st.push(["go", "C ≤ 2 % → kaji sebagai baja (Catatan 1(d)): bukan paduan 72.06–72.17 atau paduan lain 72.24–72.29 menurut bentuk; bongkah hasil lebur ulang skrap → 7204.50.00."]);
      return R("72.06–72.29 (kaji)", "Baja atau produk besi lain", { kajian: true });
    }
    st.push(["ok", `Catatan 1(c) terpenuhi: ${trig.join("; ")}.`]);
    if (c.Cu > 10) {
      st.push(["no", `Cu ${f2(c.Cu)} % > 10 % → melewati batas tembaga Catatan 1(c); bukan paduan fero. Klasifikasi mengikuti Catatan 5 Bagian XV (logam dominan).`]);
      return R("Catatan 5 Bag. XV (kaji)", "Bukan paduan fero (Cu > 10 %)", { kajian: true });
    }
    if (o.bentuk === "tempa") {
      st.push(["no", "Barang dapat ditempa secara berguna dan tidak dipakai sebagai bahan tambahan metalurgi."]);
      st.push(["go", "EN 72.02 pengecualian (d): 'feronikel' atau 'feronikel-krom' yang dapat ditempa dan tidak dipakai sebagai bahan tambahan → pos 72.18–72.29 atau Bab 75."]);
      return R("72.18–72.29 / Bab 75 (kaji)", "Paduan dapat ditempa", { kajian: true });
    }
    // Catatan Subpos 2
    const over = [];
    if (c.Cr > 10) over.push("Cr"); if (c.Mn > 30) over.push("Mn"); if (c.P > 3) over.push("P"); if (c.Si > 8) over.push("Si");
    OTHERS.filter((e) => e !== "Lain").forEach((e) => { if (c[e] > 10) over.push(e); });
    const jenis = ["", "biner", "terner", "kuaterner"][over.length] || "lebih dari kuaterner";
    if (over.length) st.push(["ok", `Catatan Subpos 2: unsur yang melewati batas = ${over.map((e) => ELN[e]).join(", ")} → paduan fero ${jenis}. Karbon tidak dihitung; 'unsur lainnya' dihitung hanya bila masing-masing > 10 %.`]);
    else st.push(["ok", "Catatan Subpos 2: tidak ada satu unsur pun yang melewati batas (unsur lain hanya > 10 % secara total) → tidak cocok dengan subpos biner mana pun."]);
    const key = over.slice().sort().join(",");
    // nikel kasar
    if (key === "Ni" && (o.murni === "tidak" || (o.murni !== "ya" && c.S >= 0.5))) {
      st.push(["no", `Biner fero-nikel, tetapi ${o.murni === "tidak" ? "dinyatakan belum dapat dipakai tanpa pemurnian" : `S ${f2(c.S)} % ≥ 0,5 %`}.`]);
      st.push(["go", "EN 75.01 butir (2)(ii): feronikel tak murni (belerang 0,5 % atau lebih, fosfor, pengotor lain) yang harus dimurnikan sebelum dipakai di industri baja → produk antara metalurgi nikel 7501.20.00."]);
      return R("7501.20.00", "Feronikel kasar (Bab 75)", { kajian: true });
    }
    let code, title;
    switch (key) {
      case "Mn": code = c.C > 2 ? "7202.11.00" : "7202.19.00"; title = "Fero-mangan"; st.push(["go", `Biner fero-mangan; C ${f2(c.C)} % ${c.C > 2 ? "> 2 % → 7202.11.00" : "≤ 2 % → 7202.19.00"}.`]); break;
      case "Si": code = c.Si > 55 ? "7202.21.00" : "7202.29.00"; title = "Fero-silikon"; st.push(["go", `Biner fero-silikon; Si ${f2(c.Si)} % ${c.Si > 55 ? "> 55 % → 7202.21.00" : "≤ 55 % → 7202.29.00"}.`]); break;
      case "Mn,Si": code = "7202.30.00"; title = "Fero-silikon-mangan"; st.push(["go", "Terner Fe-Si-Mn → 7202.30.00."]); break;
      case "Cr": code = c.C > 4 ? "7202.41.00" : "7202.49.00"; title = "Fero-kromium"; st.push(["go", `Biner fero-kromium; C ${f2(c.C)} % ${c.C > 4 ? "> 4 % → 7202.41.00" : "≤ 4 % → 7202.49.00"}.`]); break;
      case "Cr,Si": code = "7202.50.00"; title = "Fero-silikon-kromium"; st.push(["go", "Terner Fe-Si-Cr → 7202.50.00."]); break;
      case "Ni": code = "7202.60.00"; title = "Fero-nikel"; st.push(["go", "Biner fero-nikel → 7202.60.00."]); break;
      case "Mo": code = "7202.70.00"; title = "Fero-molibdenum"; st.push(["go", "Biner fero-molibdenum → 7202.70.00."]); break;
      case "W": case "Si,W": code = "7202.80.00"; title = "Fero-tungsten"; st.push(["go", `${key === "W" ? "Biner fero-tungsten" : "Terner fero-silikon-tungsten"} → 7202.80.00.`]); break;
      case "Ti": case "Si,Ti": code = "7202.91.00"; title = "Fero-titanium"; st.push(["go", `${key === "Ti" ? "Biner fero-titanium" : "Terner fero-silikon-titanium"} → 7202.91.00.`]); break;
      case "V": code = "7202.92.00"; title = "Fero-vanadium"; st.push(["go", "Biner fero-vanadium → 7202.92.00."]); break;
      case "Nb": code = "7202.93.00"; title = "Fero-niobium"; st.push(["go", "Biner fero-niobium → 7202.93.00."]); break;
      default: code = "7202.99.00"; title = "Paduan fero lain-lain"; st.push(["go", `Kombinasi ${over.length ? over.join("-") : "unsur ini"} tidak punya subpos sendiri → 7202.99.00.`]);
    }
    return R(code, title);
  }
  function initPenentu() {
    const grid = $("#pkGrid");
    grid.innerHTML = EL.map((e) => `<label>${ELN[e]} <small>${e} · %</small><input type="number" step="0.01" min="0" max="100" id="pk_${e}" ${e === "Fe" ? 'readonly' : ''}></label>`).join("");
    $("#pkPresets").innerHTML = PRESETS.map((p, i) => `<button type="button" class="seg-btn" data-p="${i}">${esc(p[0])}</button>`).join("");
    const auto = $("#pkAuto");
    function read() { const c = {}; EL.forEach((e) => (c[e] = parseFloat($("#pk_" + e).value) || 0)); return c; }
    function setFe() { if (!auto.checked) return; const c = read(); const rest = EL.filter((e) => e !== "Fe").reduce((s, e) => s + c[e], 0); $("#pk_Fe").value = Math.max(0, Math.round((100 - rest) * 100) / 100); }
    function load(i) {
      const [, comp, murni] = PRESETS[i];
      EL.forEach((e) => ($("#pk_" + e).value = comp[e] != null ? comp[e] : ""));
      $("#pkMurni").value = murni || "auto"; $("#pkBentuk").value = "asal";
      auto.checked = comp.Fe == null; $("#pk_Fe").readOnly = auto.checked; setFe();
      $$("#pkPresets .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.p === i)));
      run();
    }
    function run() {
      const r = classify72(read(), { bentuk: $("#pkBentuk").value, murni: $("#pkMurni").value });
      const c = r.c;
      const bar = (l, v, lim, rule) => { const max = Math.max(lim * 2.2, v * 1.1, 1); const w = Math.min(100, (v / max) * 100), t = (lim / max) * 100; return `<div class="fa-thr"><span class="fa-thr-l">${l}</span><div class="fa-thr-t"><i class="${v > lim ? "over" : ""}" style="width:${w}%"></i><b style="left:${t}%" title="${rule}"></b></div><span class="fa-thr-v">${f2(v)} %</span></div>`; };
      $("#pkOut").innerHTML = `<div class="res-code"><span class="cd">${esc(r.code)}</span><span class="ds">${esc(r.title)}${D.hsDict[r.code] && norm(D.hsDict[r.code]) !== norm(r.title) ? ` · ${esc(D.hsDict[r.code])}` : ""}</span></div>
        ${r.kajian ? `<p class="res-warn">Hasil ini perlu kajian lebih lanjut; alat hanya menunjukkan arah.</p>` : ""}
        <div class="res-num"><div><b>${f2(c.Fe)} %</b><span>Besi (syarat ≥ 4 %)</span></div><div><b>${f2(c.C)} %</b><span>Karbon (tidak dihitung sebagai unsur lain)</span></div><div><b>${f2(r.oth)} %</b><span>Unsur lainnya total (batas 10 %)</span></div><div><b>${fmt(r.total, 2)} %</b><span>Jumlah semua unsur</span></div></div>
        <div class="fa-thr-box"><p class="small muted no-term">Garis tegak = batas Catatan 1(c) Bab 72. Batang merah = melewati batas.</p>${bar("Cr", c.Cr, 10, "> 10 %")}${bar("Mn", c.Mn, 30, "> 30 %")}${bar("P", c.P, 3, "> 3 %")}${bar("Si", c.Si, 8, "> 8 %")}${bar("Unsur lain", r.oth, 10, "total > 10 %")}</div>
        <ol class="res-steps">${r.steps.map(([k, t]) => `<li><span class="${k}">${k === "ok" ? "✓" : k === "no" ? "✕" : "→"}</span><span>${esc(t)}</span></li>`).join("")}</ol>
        ${r.warn.map((w) => `<p class="res-warn">${esc(w)}</p>`).join("")}
        ${/^\d{4}\.\d{2}\.\d{2}$/.test(r.code) ? `<p style="margin-top:12px"><a class="btn small" href="#kode/${r.code}">Buka ${r.code} di Kamus HS</a></p>` : ""}`;
    }
    $("#pkPresets").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) load(+b.dataset.p); });
    grid.addEventListener("input", (e) => { if (e.target.id !== "pk_Fe") setFe(); $$("#pkPresets .seg-btn").forEach((b) => b.setAttribute("aria-pressed", "false")); run(); });
    auto.addEventListener("change", () => { $("#pk_Fe").readOnly = auto.checked; setFe(); run(); });
    ["pkBentuk", "pkMurni"].forEach((id) => $("#" + id).addEventListener("change", run));
    $("#pkClear").addEventListener("click", () => { EL.forEach((e) => ($("#pk_" + e).value = "")); auto.checked = true; $("#pk_Fe").readOnly = true; setFe(); run(); });
    load(17);
  }

  /* =====================================================
     Kalkulator penambahan paduan & unit nikel
     ===================================================== */
  const ADD = [
    ["FeMn karbon tinggi", "Mn", 78, 7, 90], ["FeMn karbon sedang", "Mn", 80, 1.5, 90], ["Silikomangan", "Mn", 66, 2, 90], ["FeSi75", "Si", 75, 0.1, 75],
    ["FeCr karbon tinggi", "Cr", 65, 7.5, 95], ["FeCr karbon rendah", "Cr", 68, 0.05, 95], ["NPI 12 % Ni", "Ni", 12, 2.5, 98], ["Feronikel FeNi30", "Ni", 30, 0.03, 98],
    ["FeMo70", "Mo", 70, 0.08, 97], ["FeV80", "V", 80, 0.2, 90], ["FeNb65", "Nb", 65, 0.1, 90], ["FeTi70", "Ti", 70, 0.2, 50]
  ];
  function initTambah() {
    $("#adAlloy").innerHTML = ADD.map((a, i) => `<option value="${i}">${esc(a[0])} (${a[1]} ${fmt(a[2], 0)} %)</option>`).join("");
    function pick() { const a = ADD[+$("#adAlloy").value]; $("#adK").value = a[2]; $("#adCk").value = a[3]; $("#adR").value = a[4]; $$(".adEl").forEach((x) => (x.textContent = a[1])); calc(); }
    function calc() {
      const W = parseFloat($("#adW").value), a0 = parseFloat($("#adA").value), b = parseFloat($("#adB").value), k = parseFloat($("#adK").value), cK = parseFloat($("#adCk").value) || 0, r = parseFloat($("#adR").value);
      const el = ADD[+$("#adAlloy").value][1];
      if (![W, a0, b, k, r].every(isFinite) || W <= 0 || k <= 0 || r <= 0 || b <= a0) { $("#adOut").innerHTML = `<p class="res-warn">Isi angka dengan benar: target harus lebih besar dari kadar awal, kadar paduan dan pemulihan &gt; 0.</p>`; return; }
      const kg = (W * 1000 * (b - a0)) / (k * r) * 100;
      const dC = (kg * cK / 100) / (W * 1000 + kg) * 100;
      $("#adOut").innerHTML = `<p class="nout">Perlu ± <b>${fmt(kg, 0)}</b> kg paduan <span class="muted small">(${fmt(kg / W, 1)} kg per ton baja)</span></p>
        <table class="cv-table"><tbody><tr><td>${el} yang harus masuk ke baja</td><td class="v">${fmt(W * 1000 * (b - a0) / 100, 0)} kg</td></tr><tr><td>${el} di dalam paduan yang ditambahkan</td><td class="v">${fmt(kg * k / 100, 0)} kg</td></tr><tr><td>${el} hilang ke terak/oksidasi (${fmt(100 - r, 0)} %)</td><td class="v">${fmt(kg * k / 100 * (1 - r / 100), 0)} kg</td></tr><tr><td>Karbon ikut masuk (bila semua larut)</td><td class="v">+${fmt(dC, 3)} %</td></tr></tbody></table>`;
    }
    $("#adAlloy").addEventListener("change", pick);
    ["adW", "adA", "adB", "adK", "adCk", "adR"].forEach((id) => $("#" + id).addEventListener("input", calc));
    pick();
    function ni() {
      const t = parseFloat($("#niT").value), p = parseFloat($("#niP").value), s = parseFloat($("#niS").value), q = parseFloat($("#niQ").value);
      const ok = [t, p].every(isFinite) && p > 0;
      $("#niOut").innerHTML = ok ? `<p class="nout">Nikel terkandung: <b>${fmt(t * p / 100, 2)}</b> ton</p>${[s, q].every(isFinite) && s > 0 && q > 0 ? `<p class="small">Untuk ${fmt(s, 0)} ton baja tahan karat dengan Ni ${fmt(q, 1)} % diperlukan ± <b>${fmt(s * q / p, 0)}</b> ton paduan ${fmt(p, 1)} % Ni (anggap semua nikel dari paduan ini dan pemulihan 100 %).</p>` : ""}` : "";
    }
    ["niT", "niP", "niS", "niQ"].forEach((id) => $("#" + id).addEventListener("input", ni));
    ni();
  }

  /* =====================================================
     Anatomi kode
     ===================================================== */
  function initHS() {
    const L = [["Bab", "72", "Besi dan baja", "#3d4148"], ["Pos", "72.02", "Paduan fero", "#a8741a"], ["Subpos", "7202.41", "Fero-kromium mengandung karbon lebih dari 4 %", "#1f7a5a"], ["Pos tarif BTKI/AHTN", "7202.41.00", "Tidak dirinci lagi (akhiran .00)", "#7b3fa0"]];
    $("#anatomy").innerHTML = `<p class="small muted">Contoh: FeCr karbon tinggi</p><div class="anat-big"><span style="--c:${L[0][3]}">72</span><span style="--c:${L[1][3]}">02</span>.<span style="--c:${L[2][3]}">41</span>.<span style="--c:${L[3][3]}">00</span></div>
      <div class="anat">${L.map(([lv, cd, d, c]) => `<div style="--c:${c}"><span class="lv">${lv}</span><div class="cd">${cd}</div><p>${d}</p></div>`).join("")}</div>
      <p class="small muted" style="margin-top:10px">6 digit pertama sama di seluruh dunia (HS WCO). Untuk pos 72.02 ASEAN tidak menambah perincian, sehingga semua pos tarifnya berakhiran .00.</p>`;
  }

  /* =====================================================
     Uji lab
     ===================================================== */
  function initLab() {
    function draw(q) {
      const rows = D.tests.filter((t) => !q || norm(t.join(" ")).includes(q));
      $("#labT").innerHTML = `<thead><tr><th>Uji</th><th>Standar / metode acuan</th><th>Prinsip &amp; alat</th><th>Untuk</th><th>Kenapa penting untuk kode HS</th></tr></thead><tbody>${rows.map((t) => `<tr><td><b>${esc(t[0])}</b></td><td class="mono small">${esc(t[1])}</td><td class="small">${esc(t[2])}</td><td class="small">${esc(t[3])}</td><td class="small">${esc(t[4])}</td></tr>`).join("")}</tbody>`;
      linkify($("#labT tbody"));
    }
    $("#labQ").addEventListener("input", (e) => draw(norm(e.target.value.trim())));
    draw("");
  }

  /* =====================================================
     Pohon industri
     ===================================================== */
  let selCluster = null;
  function initPohon() {
    $("#cluGrid").innerHTML = Object.entries(CL).map(([k, c]) => {
      const n = Object.values(IT).filter((it) => it.k === k).length;
      return `<button type="button" class="clu-card" data-clu="${k}" style="${cvar(k)}" aria-pressed="false"><span class="clu-pos">${esc(c.pos)}</span><span class="clu-name"><b>${esc(c.name)}</b></span><span class="clu-desc small">${esc(c.desc)}</span><span class="clu-meta small muted">${n} produk</span></button>`;
    }).join("");
    $("#cluGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-clu]"); if (b) location.hash = "klaster/" + b.dataset.clu; });
    if (!selCluster) selectCluster("mn", true);
  }
  function wrap(s, max) {
    const w = s.split(" "), lines = [""];
    w.forEach((x) => { const L = lines[lines.length - 1]; if ((L + " " + x).trim().length > max && L) lines.push(x); else lines[lines.length - 1] = (L + " " + x).trim(); });
    if (lines.length > 2) { lines[1] = lines.slice(1).join(" "); lines.length = 2; if (lines[1].length > max + 2) lines[1] = lines[1].slice(0, max) + "…"; }
    return lines;
  }
  function drawBagan(k, E0, focus) {
    const E = E0 || D.flows[k];
    const nodes = []; const idx = {};
    E.flat().forEach((n) => { if (!(n in idx)) { idx[n] = nodes.length; nodes.push({ id: n, ins: [], outs: [] }); } });
    E.forEach(([a, b]) => { nodes[idx[a]].outs.push(idx[b]); nodes[idx[b]].ins.push(idx[a]); });
    // lapis: jalur terpanjang dari sumber
    const layer = new Array(nodes.length).fill(0);
    let changed = true, guard = 0;
    while (changed && guard++ < 50) { changed = false; E.forEach(([a, b]) => { if (layer[idx[b]] < layer[idx[a]] + 1) { layer[idx[b]] = layer[idx[a]] + 1; changed = true; } }); }
    // tarik sumber mendekati anaknya
    nodes.forEach((n, i) => { if (!n.ins.length && n.outs.length) layer[i] = Math.min(...n.outs.map((o) => layer[o])) - 1; });
    const L = Math.max(...layer) + 1;
    const cols = Array.from({ length: L }, () => []);
    nodes.forEach((n, i) => cols[layer[i]].push(i));
    // urutan: barycenter dua kali
    const pos = new Array(nodes.length).fill(0);
    cols.forEach((c) => c.forEach((i, j) => (pos[i] = j)));
    for (let pass = 0; pass < 4; pass++) {
      for (let l = 1; l < L; l++) { cols[l].sort((a, b) => bc(a, "ins") - bc(b, "ins")); cols[l].forEach((i, j) => (pos[i] = j)); }
      for (let l = L - 2; l >= 0; l--) { cols[l].sort((a, b) => bc(a, "outs") - bc(b, "outs")); cols[l].forEach((i, j) => (pos[i] = j)); }
    }
    function bc(i, dir) { const r = nodes[i][dir]; return r.length ? r.reduce((s, x) => s + pos[x], 0) / r.length : pos[i]; }
    const BW = 168, PW = 150, BH = 50, GAP = 60, ROWH = 64;
    const maxRows = Math.max(...cols.map((c) => c.length));
    const H = maxRows * ROWH + 20;
    const xs = [], X = [], Y = [];
    let x = 10; for (let l = 0; l < L; l++) { xs[l] = x; const isP = cols[l].some((i) => nodes[i].id.startsWith("@")); x += (isP && cols[l].every((i) => nodes[i].id.startsWith("@")) ? PW : BW) + GAP; }
    const W = x - GAP + 20;
    cols.forEach((c, l) => { const off = (H - c.length * ROWH) / 2; c.forEach((i, j) => { X[i] = xs[l]; Y[i] = off + j * ROWH + 7; }); });
    const wOf = (n) => (n.id.startsWith("@") ? PW : BW);
    const uid = "bg" + (++bagUid);
    const COL = [], used = new Set();
    nodes.forEach((n, i) => {
      const t = n.id.startsWith("!") ? null : n.id.startsWith("@") ? "proses" : IT[n.id] ? jenisOf(IT[n.id]) : null;
      if (t) used.add(t);
      if (IT[n.id] && k && IT[n.id].k !== k) used.add("ext");
      COL[i] = t ? JENIS[t].c : "#8a8f98";
    });
    const marks = {};
    let edges = "", boxes = "", defs = "";
    E.forEach(([a, b], e) => {
      const A = idx[a], B = idx[b];
      const x1 = X[A] + (nodes[A].id.startsWith("!") ? BW : wOf(nodes[A])), y1 = Y[A] + BH / 2, x2 = X[B], y2 = Y[B] + BH / 2, mx = (x1 + x2) / 2;
      const cA = COL[A], cB = COL[B], mk = uid + "m" + cB.slice(1);
      if (!marks[mk]) { marks[mk] = 1; defs += `<marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${cB}"/></marker>`; }
      defs += `<linearGradient id="${uid}g${e}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${cA}"/><stop offset="1" stop-color="${cB}"/></linearGradient>`;
      edges += `<path class="bg-edge" data-a="${A}" data-b="${B}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 6},${y2}" stroke="url(#${uid}g${e})" marker-end="url(#${mk})"/>`;
    });
    nodes.forEach((n, i) => {
      const id = n.id, x0 = X[i], y0 = Y[i];
      if (id.startsWith("!")) {
        const ln = wrap(id.slice(1), 22);
        boxes += `<g class="bg-src" data-n="${i}"><text x="${x0 + BW - 4}" y="${y0 + BH / 2 - (ln.length - 1) * 7 + 4}" text-anchor="end">${ln.map((t, j) => `<tspan x="${x0 + BW - 4}" dy="${j ? 14 : 0}">${esc(t)}</tspan>`).join("")}</text></g>`;
        return;
      }
      if (id.startsWith("@")) {
        const p = procOf(id), ln = wrap(PR[p].n, 20), pc = COL[i];
        boxes += `<g class="bg-node bg-proc" data-n="${i}" tabindex="0" role="button" data-proc="${p}" aria-label="Proses ${esc(PR[p].n)}"><rect x="${x0}" y="${y0}" width="${PW}" height="${BH}" rx="${BH / 2}" style="fill:${tint(pc)};stroke:${pc}"/>${ln.map((t, j) => `<text class="bg-name" x="${x0 + PW / 2}" y="${y0 + BH / 2 + 4 + (j - (ln.length - 1) / 2) * 14}" text-anchor="middle">${esc(t)}</text>`).join("")}</g>`;
        return;
      }
      const it = IT[id]; if (!it) return;
      const ext = k ? it.k !== k : false, c = CL[it.k], foc = id === focus;
      const ln = wrap(it.n, 22);
      boxes += `<g class="bg-node${ext ? " bg-ext" : ""}${foc ? " bg-focus" : ""}" data-n="${i}" tabindex="0" role="button" data-item="${id}" aria-label="${esc(it.n)}"><rect x="${x0}" y="${y0}" width="${BW}" height="${BH}" rx="7" style="fill:${ext ? `color-mix(in srgb, ${COL[i]} 7%, var(--surface))` : tint(COL[i])};stroke:${COL[i]}"/>${ext ? "" : `<rect class="bg-bar" x="${x0}" y="${y0}" width="5" height="${BH}" rx="2" style="fill:${COL[i]}"/>`}${ln.map((t, j) => `<text class="bg-name" x="${x0 + 12}" y="${y0 + 17 + j * 14 - (ln.length === 1 ? 0 : 3)}">${esc(t)}</text>`).join("")}<text class="bg-hs" x="${x0 + 12}" y="${y0 + BH - 7}" style="fill:${COL[i]}">${esc(it.hs)}</text></g>`;
    });
    lastBagTypes = used;
    return `<svg class="bg-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${k ? "Bagan klaster " + esc(CL[k].name) : "Bagan asal-usul " + esc((IT[focus] || {}).n || "")}"><defs>${defs}</defs><g class="bg-edges">${edges}</g>${boxes}</svg>`;
  }
  /* sorotan arah saat kursor di atas kotak bagan */
  let bagUid = 0, lastBagTypes = new Set();
  /* warna bagan per jenis barang (dibaca dari kode HS), bukan per kotak */
  const JENIS = {
    bahan: { c: "#8b5e34", n: "Bahan baku & reduktor", d: "bijih, kokas, kapur, skrap" },
    besi: { c: "#ea580c", n: "Besi pig & besi cermin 72.01", d: "besi pig, besi cermin, NPI kadar rendah" },
    fero: { c: "#2563eb", n: "Paduan fero 72.02", d: "FeMn, FeSi, FeCr, FeNi, dst." },
    logam: { c: "#0d9488", n: "Logam & senyawa non-besi", d: "Bab 28, 36, 75, 81" },
    samping: { c: "#65a30d", n: "Terak & produk samping", d: "26.18–26.19, mikrosilika" },
    baja: { c: "#7c3aed", n: "Baja hilir 72.06–72.29", d: "billet, slab, ingot" },
    proses: { c: "#64748b", n: "Proses", d: "kotak lonjong bergaris putus" }
  };
  function jenisOf(it) {
    const h = it.hs.replace(/\D/g, "").slice(0, 4);
    if (it.k === "bahan") return "bahan";
    if (h === "7201") return "besi";
    if (h === "7202") return "fero";
    if (h >= "7206" && h <= "7229") return "baja";
    if (/^26(18|19|20|21)/.test(h) || it.id === "mikrosilika") return "samping";
    return "logam";
  }
  function bagLegend(types = lastBagTypes) {
    const sw = (c, st = "") => `<i style="background:color-mix(in srgb, ${c} 14%, var(--surface));border-color:${c};${st}"></i>`;
    const items = Object.entries(JENIS).filter(([t]) => types.has(t)).map(([t, j]) =>
      `<span title="${esc(j.d)}">${sw(j.c, t === "proses" ? "border-style:dashed;border-radius:8px" : "border-left-width:5px")}${esc(j.n)}</span>`);
    if (types.has("ext")) items.push(`<span>${sw("#8a8f98", "border-style:dotted")}Bahan dari klaster lain (warna tetap sesuai jenisnya)</span>`);
    items.push(`<span><i style="background:linear-gradient(90deg,${JENIS.bahan.c},${JENIS.fero.c});border:0;height:4px;align-self:center"></i>Garis: warna jenis asal → jenis tujuan</span>`);
    return `<div class="bb-legend" aria-label="Keterangan warna bagan">${items.join("")}</div>`;
  }
  const HINT0 = "Arahkan kursor (atau tekan Tab) ke sebuah kotak: jalur asal (hulu) dan hasilnya (hilir) menyala, dan garisnya bergerak searah alur.";
  const bagHint = () => `<p class="bg-hint small no-term" aria-live="polite">${HINT0}</p>`;
  function bagHL(svg, n) {
    const bx = svg.closest(".bb-bagan"), pv = bx && bx.previousElementSibling;
    const hint = pv && pv.classList.contains("bg-hint") ? pv : null;
    const paths = $$(".bg-edge", svg);
    $$(".on, .cur, .up, .down", svg).forEach((x) => x.classList.remove("on", "cur", "up", "down"));
    if (n == null) { svg.classList.remove("hl"); if (hint) hint.textContent = HINT0; return; }
    const walk = (start, from, to, cls) => {
      const seen = new Set([start]), q = [start];
      while (q.length) { const v = q.shift(); paths.forEach((p) => { if (+p.dataset[from] === v) { p.classList.add("on", cls); const w = +p.dataset[to]; if (!seen.has(w)) { seen.add(w); q.push(w); } } }); }
      seen.delete(start); return seen;
    };
    const up = walk(n, "b", "a", "up"), down = walk(n, "a", "b", "down");
    $$("[data-n]", svg).forEach((g) => { const i = +g.dataset.n; if (i === n) g.classList.add("on", "cur"); else if (up.has(i)) g.classList.add("on", "up"); else if (down.has(i)) g.classList.add("on", "down"); });
    svg.classList.add("hl");
    if (hint) {
      const name = (i) => { const g = $(`[data-n="${i}"]`, svg); return g ? (g.getAttribute("aria-label") || g.textContent).replace(/^Proses /, "").trim() : ""; };
      const near = (set, from, to) => paths.filter((p) => +p.dataset[from] === n).map((p) => name(+p.dataset[to])).filter((x, j, a) => a.indexOf(x) === j);
      const ins = near(up, "b", "a"), outs = near(down, "a", "b");
      hint.innerHTML = `<b>${esc(name(n))}</b> · ${ins.length ? `← dari: ${esc(ins.join(", "))}` : "titik awal"} · ${outs.length ? `→ menjadi: ${esc(outs.join(", "))}` : "titik akhir"}`;
    }
  }
  ["mouseover", "focusin"].forEach((ev) => document.addEventListener(ev, (e) => {
    const g = e.target.closest && e.target.closest(".bg-svg [data-n]");
    if (g) bagHL(g.ownerSVGElement || g.closest("svg"), +g.dataset.n);
  }));
  ["mouseout", "focusout"].forEach((ev) => document.addEventListener(ev, (e) => {
    const g = e.target.closest && e.target.closest(".bg-svg [data-n]");
    if (!g) return;
    const to = e.relatedTarget;
    if (to && to.closest && to.closest("[data-n]") === g) return;
    bagHL(g.ownerSVGElement || g.closest("svg"), null);
  }));
  function selectCluster(k, quiet) {
    if (!CL[k]) return;
    if (!inited.pohon) { inited.pohon = true; initPohon(); }
    selCluster = k;
    $$("#cluGrid [data-clu]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.clu === k)));
    const c = CL[k];
    const list = Object.values(IT).filter((it) => it.k === k);
    const box = $("#cluBagan");
    const svg = drawBagan(k);
    box.innerHTML = `<div class="bb-bagan-head"><h2 class="h-sec" id="bagan-${k}">${esc(c.name)}</h2><span class="clu-pos">${esc(c.pos)}</span></div>
      <p>${esc(c.desc)}</p>
      ${bagLegend()}
      ${bagHint()}<div class="bb-bagan" style="color:var(--ink)">${svg}</div>
      <p class="small muted">Bagan bisa digeser ke samping di layar kecil. Klik kotak untuk detail.</p>
      <h3 class="h-card">Semua produk klaster ini</h3>
      <div class="chips-row">${list.map((it) => chip(it.id)).join("")}</div>`;
    linkify($("p", box));
    if (!quiet) requestAnimationFrame(() => box.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  /* =====================================================
     Fokus produk
     ===================================================== */
  const GE = []; Object.entries(D.flows).forEach(([k, list]) => list.forEach(([a, b]) => GE.push({ k, a, b })));
  const isP = (n) => n[0] === "@";
  const RECIPE = { mikrosilika: ["kuarsit", "kokas", "batubara"], ca_silisida: ["kuarsit", "kapur"], casi: ["kuarsit", "kapur"] };
  function lineage(target) {
    const edges = new Set(), seen = new Set(), q = [{ n: target }];
    while (q.length) {
      const cur = q.shift();
      if (!isP(cur.n)) {
        if (seen.has(cur.n)) continue; seen.add(cur.n);
        GE.filter((e) => e.b === cur.n).forEach((e) => {
          if (isP(e.a)) { const pn = e.a + "|" + e.k; edges.add(pn + ">" + e.b); q.push({ n: e.a, k: e.k, pn, forItem: cur.n }); }
          else { edges.add(e.a + ">" + e.b); q.push({ n: e.a }); }
        });
      } else {
        const key = cur.pn + "|" + cur.forItem; if (seen.has(key)) continue; seen.add(key);
        const rec = RECIPE[cur.forItem];
        GE.filter((e) => e.k === cur.k && e.b === cur.n).filter((e) => isP(e.a) || !rec || rec.includes(e.a)).forEach((e) => {
          if (isP(e.a)) { const pn = e.a + "|" + e.k; edges.add(pn + ">" + cur.pn); q.push({ n: e.a, k: e.k, pn, forItem: cur.forItem }); }
          else { edges.add(e.a + ">" + cur.pn); q.push({ n: e.a }); }
        });
      }
    }
    return [...edges].map((x) => x.split(">"));
  }
  function downstream(target) {
    const out = new Map();
    GE.filter((e) => e.a === target).forEach((e) => {
      if (!isP(e.b)) { if (IT[e.b]) out.set(e.b, null); return; }
      GE.filter((x) => x.k === e.k && x.a === e.b && !isP(x.b)).forEach((x) => { const rec = RECIPE[x.b]; if (!rec || rec.includes(target)) out.set(x.b, procOf(e.b)); });
    });
    out.delete(target);
    return out;
  }
  let fkCur = null;
  function initFokus() {
    const list = Object.values(IT).sort((a, b) => a.i - b.i);
    $("#fkList").innerHTML = list.map((it) => `<option value="${esc(it.n)}"></option>`).join("");
    $("#fkSelect").innerHTML = `<option value="">— pilih produk —</option>` + Object.entries(CL).map(([k, c]) => `<optgroup label="${esc(c.name)}">${list.filter((it) => it.k === k).map((it) => `<option value="${it.id}">${esc(it.n)}</option>`).join("")}</optgroup>`).join("");
    $("#fkQuick").innerHTML = ["npi_rkef", "feni", "femn_hc", "simn", "fesi75", "fecr_hc", "fesicr", "fesimg", "si_logam", "femo", "fev", "matte"].map((id) => chip(id).replace('data-item=', 'data-fk=')).join("");
    $("#fkSelect").addEventListener("change", (e) => { if (e.target.value) location.hash = "fokus/" + e.target.value; });
    const pickByName = () => { const v = norm($("#fkSearch").value.trim()); const it = list.find((x) => norm(x.n) === v) || (v.length > 2 && list.find((x) => norm(x.n + " " + x.a).includes(v))); if (it) location.hash = "fokus/" + it.id; };
    $("#fkSearch").addEventListener("change", pickByName);
    $("#fkSearch").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pickByName(); } });
    $("#fkQuick").addEventListener("click", (e) => { const b = e.target.closest("[data-fk]"); if (b) location.hash = "fokus/" + b.dataset.fk; });
    if (!fkCur) selectFokus("npi_rkef", true);
  }
  function selectFokus(id, quiet) {
    if (!IT[id]) return;
    if (!inited.fokus) { inited.fokus = true; initFokus(); }
    fkCur = id;
    const it = IT[id], c = CL[it.k];
    $("#fkSelect").value = id; $("#fkSearch").value = "";
    const lin = lineage(id), down = downstream(id);
    // urutan proses dari hulu ke hilir
    const procNodes = [...new Set(lin.flat().filter(isP))];
    const depth = {}; const dOf = (n) => { if (depth[n] != null) return depth[n]; depth[n] = 0; const ins = lin.filter(([, b]) => b === n).map(([a]) => a); depth[n] = ins.length ? 1 + Math.max(...ins.map(dOf)) : 0; return depth[n]; };
    procNodes.sort((a, b) => dOf(a) - dOf(b));
    const steps = procNodes.map((pn) => { const pk = procOf(pn); const ins = lin.filter(([, b]) => b === pn).map(([a]) => a).filter((a) => !isP(a)); const outs = GE.filter((e) => e.k === pn.split("|")[1] && e.a === pn.split("|")[0] && !isP(e.b)).map((e) => e.b); return { pk, ins, outs }; });
    const spec = D.specs[id];
    const chain = hsChain(it.hs);
    $("#fkOut").innerHTML = `
      <div class="fk-hero" style="${cvar(it.k)}">
        <div class="fk-hero-main"><span class="fk-label">${esc(c.name)}</span><h3>${esc(it.n)}</h3>${it.a ? `<p class="muted small">${esc(it.a)}</p>` : ""}<p>${esc(it.d)}</p><p><b>Dipakai untuk:</b> ${esc(it.u)}</p></div>
        <div class="fk-hero-hs"><span class="fk-label">Kode HS (analisis penyusun)</span><div class="fk-bigcode">${esc(it.hs)}${hsBadge(it.hs)}</div><p class="small">${esc(D.hsDict[chain[chain.length - 1]] || "")}</p><p class="small" style="display:flex;gap:6px;flex-wrap:wrap">${/^\d/.test(it.hs) ? `<a class="btn small" href="#kode/${it.hs.replace(/[–-].*$/, "").trim()}">Kamus HS</a>` : ""}${/^72|^7501/.test(it.hs) ? `<a class="btn small" href="#penentu">Cek di penentu kode</a>` : ""}<a class="btn small" href="#klaster/${it.k}">Pohon industri</a></p></div>
      </div>
      <nav class="fk-toc" aria-label="Bagian fokus produk"><a href="#fk-asal">Asal-usul</a><a href="#fk-proses">Proses</a><a href="#fk-mutu">Mutu khas</a><a href="#fk-hs">Kode HS</a><a href="#fk-lanjut">Produk lanjutan</a></nav>
      <h2 class="h-sec" id="fk-asal">Asal-usul: dari bahan baku sampai ${esc(it.n)}</h2>
      ${lin.length ? `${((b) => `${bagLegend()}${bagHint()}<div class="bb-bagan" style="color:var(--ink)">${b}</div>`)(drawBagan(null, lin, id))}<p class="small muted">Kotak bergaris tebal = produk yang sedang difokuskan. Klik kotak lain untuk detail.</p>` : `<p>${esc(it.n)} adalah bahan dari alam (ditambang atau terbentuk langsung), tidak dibuat dari produk lain di situs ini.</p>`}
      <h2 class="h-sec" id="fk-proses">Proses yang dilalui (${steps.length})</h2>
      ${steps.length ? `<ol class="fk-steps bb-fk-steps">${steps.map((st, i) => { const P = PR[st.pk]; return `<li class="card fk-step"><p class="fk-label">Langkah ${i + 1} · <span class="mono">${esc(P.t)}</span></p><h3 class="h-card"><button type="button" class="link-btn" data-proc="${st.pk}">${esc(P.n)}</button></h3><p>${esc(P.d)}</p><p><b>Kenapa:</b> ${esc(P.why)}</p><div class="bb-io"><div><b>Masuk</b><div class="chips-row">${st.ins.map(chip).join("")}</div></div><div><b>Keluar</b><div class="chips-row">${st.outs.map(chip).join("")}</div></div></div><p class="bb-hsout"><b>Kode HS:</b> ${esc(P.out)}</p></li>`; }).join("")}</ol>` : `<p class="muted">Tidak ada proses pengolahan sebelum produk ini.</p>`}
      <h2 class="h-sec" id="fk-mutu">Mutu khas</h2>
      ${spec ? `<div class="table-wrap plain"><table class="simple-table"><thead><tr><th>Parameter</th><th>Nilai</th><th>Sumber</th></tr></thead><tbody>${spec.map(([a, b, k]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td class="small">${k ? srcRefs(k) : `<span class="muted">dihitung dari rumus kimia</span>`}</td></tr>`).join("")}</tbody></table></div><p class="small muted">Angka mutu adalah contoh kelas dari standar yang dirujuk, bukan batas wajib; komposisi kiriman sebenarnya selalu dilihat dari sertifikat analisis. ${spec.some((r) => r[2] === "kira") ? "Baris bersumber \"Perkiraan penyusun\" belum punya rujukan tunggal. " : ""}Metode ujinya ada di <a href="#ujilab">Uji laboratorium</a>.</p>` : `<p class="muted">Belum ada data mutu khas untuk produk ini. Lihat <a href="#ujilab">Uji laboratorium</a> untuk parameter yang umum diuji.</p>`}
      <h2 class="h-sec" id="fk-hs">Kode HS dan alasannya</h2>
      <div class="card">${chain.length ? `<ol class="fk-path">${chain.map((k) => `<li><a class="code-pill" href="#kode/${k}">${k.length === 2 ? "Bab " + k : k}</a> ${esc(D.hsDict[k])}</li>`).join("")}</ol>` : `<p><span class="code-pill">${esc(it.hs)}</span></p>`}
        <h5>Alasan</h5><p>${esc(it.h)}</p>
        ${steps.length ? `<h5>Proses yang mengubah pos</h5><ul class="tight small">${steps.map((st) => `<li><b>${esc(PR[st.pk].n)}</b>: ${esc(PR[st.pk].out)}</li>`).join("")}</ul>` : ""}</div>
      <h2 class="h-sec" id="fk-lanjut">Produk lanjutan</h2>
      ${down.size ? `<div class="fk-down-list">${[...down].map(([d, pk]) => `<div class="card bb-fk-down"><div class="chips-row">${chip(d)}</div><p class="small">${pk ? `lewat <button type="button" class="link-btn" data-proc="${pk}">${esc(PR[pk].n)}</button> · ` : ""}${esc(IT[d].d)}</p><a class="btn small" href="#fokus/${d}">Fokus ke produk ini →</a></div>`).join("")}</div>` : `<p class="muted">Di situs ini ${esc(it.n)} adalah produk akhir.</p>`}`;
    if (!quiet) requestAnimationFrame(() => { const o = $("#fkOut"); const r = o.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) o.scrollIntoView({ block: "start" }); });
  }

  /* =====================================================
     Katalog proses
     ===================================================== */
  function initProses() {
    const grid = $("#procGrid");
    grid.innerHTML = Object.entries(PR).map(([k, p]) => {
      const io = procIO(k);
      return `<article class="card bb-proc" data-q="${esc(norm(p.n + " " + p.d + " " + p.out))}"><h3><button type="button" class="link-btn" data-proc="${k}">${esc(p.n)}</button></h3><span class="pt">${esc(p.t)}</span><p>${esc(p.d)}</p>
        <div class="bb-io"><div><b>Masuk</b><div class="chips-row">${io.ins.map(chip).join("")}</div></div><div><b>Keluar</b><div class="chips-row">${io.outs.map(chip).join("")}</div></div></div>
        <p class="bb-hsout"><b>Kode HS:</b> ${esc(p.out)}</p></article>`;
    }).join("");
    $("#procQ").addEventListener("input", (e) => { const q = norm(e.target.value); $$(".bb-proc", grid).forEach((c) => (c.hidden = q && !c.dataset.q.includes(q))); });
  }

  /* =====================================================
     Kamus HS
     ===================================================== */
  let selCode = null;
  function kamusLevel(k) { return k.length === 2 ? 0 : k.length === 5 && k.includes(".") && k.indexOf(".") === 2 ? 1 : k.length <= 7 ? 2 : 3; }
  function initKamus() {
    const keys = Object.keys(D.hsDict).sort((a, b) => a.replace(/\./g, "").localeCompare(b.replace(/\./g, "")) || a.length - b.length);
    const tree = $("#kTree");
    tree.innerHTML = keys.map((k) => { const n = itemsOfCode(k).length; return `<button type="button" class="bb-kt l${kamusLevel(k)}" data-code="${k}" data-q="${esc(norm(k + " " + D.hsDict[k]))}"><span class="k">${k.length === 2 ? "Bab " + k : k}</span><span class="d">${esc(D.hsDict[k])}</span><span class="n">${n || ""}</span></button>`; }).join("");
    tree.addEventListener("click", (e) => { const b = e.target.closest("[data-code]"); if (b) { history.replaceState(null, "", "#kode/" + b.dataset.code); selectCode(b.dataset.code, true); } });
    $("#kamusQ").addEventListener("input", (e) => { const q = norm(e.target.value.trim()).replace(/\s+/g, " "); $$(".bb-kt", tree).forEach((b) => (b.hidden = q && !b.dataset.q.includes(q) && !b.dataset.code.replace(/\./g, "").startsWith(q.replace(/\./g, "")))); });
    if (!selCode) selectCode("72.02", true);
  }
  function selectCode(k, quiet) {
    if (!inited.kamus) { inited.kamus = true; initKamus(); }
    if (!D.hsDict[k]) { const ch = hsChain(k); k = ch[ch.length - 1] || "72.02"; }
    selCode = k;
    $$("#kTree .bb-kt").forEach((b) => b.classList.toggle("sel", b.dataset.code === k));
    const its = itemsOfCode(k);
    const kids = Object.keys(D.hsDict).filter((x) => x !== k && hsChain(x).includes(k) && hsChain(x)[hsChain(x).indexOf(k) + 1] === x);
    const card = $("#kCard");
    card.innerHTML = `<div class="kc-code">${k.length === 2 ? "Bab " + k : k}</div><div class="kc-desc">${esc(D.hsDict[k])}</div>
      ${hsChain(k).length > 1 ? hsPathHtml(k) : ""}
      ${kids.length ? `<div class="kc-sec"><h4>Turunan kode</h4><div class="chips-row">${kids.map((x) => `<a class="code-pill" href="#kode/${x}">${x}</a>`).join("")}</div></div>` : ""}
      <div class="kc-sec"><h4>Produk di situs ini</h4>${its.length ? `<div class="chips-row">${its.map((it) => chip(it.id)).join("")}</div>` : `<p class="small muted">Tidak ada produk yang langsung masuk kode ini.</p>`}</div>
      ${its.length ? `<div class="kc-sec"><h4>Alasan singkat</h4><ul class="tight small">${its.slice(0, 8).map((it) => `<li><b>${esc(it.n)}</b>: ${esc(it.h)}</li>`).join("")}</ul></div>` : ""}`;
    linkify($$(".kc-sec ul", card)[0] || document.createElement("div"));
    const sel = $("#kTree .bb-kt.sel"); if (sel) sel.scrollIntoView({ block: "nearest" });
    if (!quiet && innerWidth < 960) card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =====================================================
     Tabel produk
     ===================================================== */
  function initTabel() {
    let fk = "all", q = "", sortHS = false;
    $("#tabSeg").innerHTML = [["all", "Semua"], ...Object.entries(CL).map(([k, c]) => [k, c.name.split(":")[0].split(" & ")[0]])].map(([k, n]) => `<button type="button" class="seg-btn" data-k="${k}" aria-pressed="${k === "all"}">${esc(n)}</button>`).join("");
    function draw() {
      let rows = Object.values(IT).filter((it) => (fk === "all" || it.k === fk) && (!q || norm(it.n + " " + it.a + " " + it.hs).includes(q)));
      if (sortHS) rows = rows.slice().sort((a, b) => a.hs.localeCompare(b.hs));
      $("#tabT").innerHTML = `<thead><tr><th>Produk</th><th>Klaster</th><th class="srt" data-sort>Kode HS ${sortHS ? "▲" : "↕"}</th><th>Alasan singkat</th></tr></thead><tbody>${rows.map((it) => `<tr><td><button type="button" class="link-btn pn" data-item="${it.id}">${esc(it.n)}</button><span class="pa">${esc(it.a)}</span></td><td class="small"><span class="cl-dot" style="${cvar(it.k)}"></span>${esc(CL[it.k].name)}</td><td>${hsPill(it.hs)}</td><td class="small">${esc(it.h)}</td></tr>`).join("")}</tbody>`;
    }
    $("#tabSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; fk = b.dataset.k; $$("#tabSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); });
    $("#tabQ").addEventListener("input", (e) => { q = norm(e.target.value.trim()); draw(); });
    $("#tabT").addEventListener("click", (e) => { if (e.target.closest("[data-sort]")) { sortHS = !sortHS; draw(); } });
    draw();
  }

  /* =====================================================
     Latihan
     ===================================================== */
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b, d = 1) => Math.round((a + Math.random() * (b - a)) * 10 ** d) / 10 ** d;
  const KONSEP = [
    ["Syarat kadar besi minimum agar suatu paduan dapat disebut paduan fero (Catatan 1(c) Bab 72) adalah…", ["4 % atau lebih", "10 % atau lebih", "Lebih dari 50 %", "Tidak ada syarat kadar besi"], "Catatan 1(c) Bab 72: paduan fero mengandung besi 4 % atau lebih menurut berat."],
    ["Fero-mangan dengan C 7 % dan Mn 78 % masuk subpos…", ["7202.11.00", "7202.19.00", "7202.30.00", "8111.00.90"], "Fero-mangan dengan karbon lebih dari 2 % → 7202.11.00."],
    ["Batas silikon yang memisahkan 7202.21 dan 7202.29 adalah…", ["Lebih dari 55 % Si", "Lebih dari 75 % Si", "Lebih dari 45 % Si", "Lebih dari 8 % Si"], "7202.21: fero-silikon mengandung silikon lebih dari 55 % menurut berat."],
    ["Batas karbon yang memisahkan 7202.41 dan 7202.49 adalah…", ["Lebih dari 4 % C", "Lebih dari 2 % C", "Lebih dari 6 % C", "Lebih dari 0,5 % C"], "7202.41: fero-kromium mengandung karbon lebih dari 4 %."],
    ["Paduan besi karbon dengan Mn 20 % dan C 5 % (besi cermin) masuk…", ["7201.50.00", "7202.11.00", "7202.19.00", "7201.10.00"], "Catatan 1(b) Bab 72: Mn lebih dari 6 % tetapi tidak lebih dari 30 % → besi cermin, digabung dengan besi pig paduan di 7201.50."],
    ["Feronikel kasar yang mengandung belerang 0,5 % atau lebih dan harus dimurnikan dulu masuk…", ["7501.20.00", "7202.60.00", "7201.50.00", "7502.20.00"], "EN 75.01: feronikel tak murni yang harus dimurnikan sebelum dipakai di industri baja → produk antara metalurgi nikel 7501.20."],
    ["Nickel pig iron (NPI) dari RKEF dengan Ni 12 % dan C 2,5 % umumnya masuk…", ["7202.60.00", "7201.50.00", "7501.20.00", "7502.10.00"], "Ni 12 % > 10 % membuat syarat 'unsur lain > 10 %' terpenuhi; satu-satunya unsur di atas batas adalah Ni → fero-nikel biner 7202.60."],
    ["Kalsium silisida dengan Fe 3 % masuk…", ["2850.00.00", "7202.99.00", "3824.99", "7202.29.00"], "EN 72.02 pengecualian (a): kalsium silisida dengan besi kurang dari 4 % → Bab 28 (pos 28.50)."],
    ["Fero-serium (batu api pemantik) diklasifikasikan ke…", ["3606.90.30", "7202.99.00", "2805.30.00", "8112.99"], "EN 72.02 pengecualian (c): fero-serium dan paduan piroforik lain → pos 36.06."],
    ["Paduan Fe-Si-Mn dengan Mn 66 % dan Si 17 % masuk…", ["7202.30.00", "7202.11.00", "7202.29.00", "7202.99.00"], "Terner fero-silikon-mangan → 7202.30.00 (Catatan Subpos 2)."],
    ["FeCr karbon tinggi yang juga mengandung Si 9 % diklasifikasikan…", ["7202.50.00 (fero-silikon-kromium)", "7202.41.00 karena C > 4 %", "7202.99.00", "7202.21.00"], "Si 9 % melewati batas 8 %, sehingga Cr dan Si sama-sama melewati batas → terner Fe-Si-Cr 7202.50 (Catatan Subpos 2)."],
    ["Menurut Catatan Subpos 2 Bab 72, 'unsur lainnya' dihitung sebagai unsur paduan bila…", ["Masing-masing melebihi 10 %", "Totalnya melebihi 10 %", "Masing-masing melebihi 2 %", "Totalnya melebihi 4 %"], "Untuk menentukan biner/terner/kuaterner, unsur lain dihitung hanya bila masing-masing > 10 %."],
    ["Fero-silikon berbentuk bubuk untuk media berat (dense media) diklasifikasikan…", ["Tetap pos 72.02", "Pos 72.05 sebagai bubuk besi", "Bab 38 sebagai preparat", "Pos 26.19"], "Catatan 1(c) Bab 72 menyebut paduan fero juga dalam bentuk butir atau bubuk, diaglomerasi maupun tidak; EN 72.02 menyebut FeSi media berat secara tegas. Pos 72.05 untuk butir dan bubuk besi pig, besi cermin, besi, atau baja."],
    ["Mangan logam elektrolitik (Mn 99,7 %, Fe < 4 %) masuk…", ["8111.00.90", "7202.19.00", "7202.11.00", "2602.00.00"], "Fe < 4 % → bukan paduan fero; mangan dan barangnya → 81.11, bentuk tidak ditempa 8111.00.90 di BTKI."],
    ["Silikon logam dengan Si 98,8 % masuk…", ["2804.69.00", "7202.21.00", "2804.61.00", "8112.99"], "Silikon adalah unsur bukan logam di Bab 28; Si < 99,99 % → 2804.69.00."],
    ["Oksida molibdenum (produk kimia) yang dipakai seperti paduan fero di pabrik baja masuk…", ["Bab 28 (pos 28.25)", "7202.70.00", "2613.10.00", "8102.94.00"], "EN 72.02 pengecualian (a): oksida molibdenum keluar dari 72.02 (masuk Bab 28)."],
    ["Feronikel yang dapat ditempa dan tidak dipakai sebagai bahan tambahan diklasifikasikan…", ["Di 72.18–72.29 atau Bab 75", "7202.60.00", "7501.20.00", "7201.50.00"], "EN 72.02 pengecualian (d)."],
    ["Bijih mangan masuk pos…", ["26.02", "72.02", "25.30", "28.20"], "Bijih dan konsentrat mangan → 2602.00.00."],
    ["Terak dari pembuatan feronikel yang digranulasi dengan air masuk…", ["2618.00.00", "2619.00.00", "2620.99", "6806.20"], "Analisis penyusun: terak peleburan paduan fero diperlakukan sebagai terak pembuatan besi atau baja; terak butiran (pasir terak) → 26.18, terak bukan butiran → 26.19."],
    ["Mikrosilika (silica fume) hasil samping tanur FeSi/Si masuk…", ["2811.22.10", "2505.10.00", "7202.21.00", "2620.99"], "Analisis penyusun: silikon dioksida amorf dari penangkap debu, dalam bentuk bubuk → 2811.22.10."],
    ["Karbon pada Catatan 1(c) Bab 72…", ["Tidak dihitung sebagai 'unsur lainnya'", "Dihitung jika lebih dari 2 %", "Dihitung bersama silikon", "Menentukan pos 72.02 atau 72.01 sendirian"], "Catatan 1(c) menyebut unsur lain total > 10 % 'tidak termasuk karbon'."],
    ["Briket silikomangan yang diikat dengan pengikat organik diklasifikasikan…", ["Tetap 7202.30.00", "Pos 38.24", "Pos 27.04", "7202.99.00"], "Catatan 1(c) Bab 72 mencakup paduan fero yang diaglomerasi; briket tetap di 72.02 sesuai komposisinya."]
  ];
  function genQ(kind) {
    if (kind === "hs") {
      const pool = Object.values(IT).filter((it) => /^\d/.test(it.hs));
      const it = pool[Math.floor(Math.random() * pool.length)];
      const dg = (h) => h.replace(/[–-].*$/, "").replace(/\D/g, "");
      const rel = (a, b) => dg(a).startsWith(dg(b)) || dg(b).startsWith(dg(a));
      const others = shuffle([...new Set(pool.map((x) => x.hs))].filter((h) => !rel(h, it.hs))).slice(0, 3);
      return { kind: "Kode HS produk", q: `Kode HS yang paling tepat untuk <b>${esc(it.n)}</b> (${esc(it.a)}) adalah…`, opts: shuffle([it.hs, ...others]), ans: it.hs, ex: it.h };
    }
    if (kind === "istilah") {
      const g = D.glos[Math.floor(Math.random() * D.glos.length)];
      const same = D.glos.filter((x) => x !== g && x.c === g.c), rest = D.glos.filter((x) => x !== g && x.c !== g.c);
      const ds = shuffle(same).concat(shuffle(rest)).slice(0, 3).map((x) => x.d);
      return { kind: "Istilah · " + g.c, q: `Apa yang dimaksud dengan <b>${esc(g.t)}</b>?`, opts: shuffle([g.d, ...ds]), ans: g.d, ex: `${g.t}${g.a.length ? " (" + g.a.join(", ") + ")" : ""}: ${g.d}` };
    }
    if (kind === "hitung") {
      const P = PRESETS[Math.floor(Math.random() * PRESETS.length)];
      const cq = Object.assign({}, P[1]);
      if (cq.Fe == null) cq.Fe = Math.max(0, Math.round((100 - Object.values(cq).reduce((a, b) => a + b, 0)) * 100) / 100);
      const r = classify72(cq, { bentuk: "asal", murni: P[2] || "auto" });
      const pool = ["7201.50.00", "7202.11.00", "7202.19.00", "7202.21.00", "7202.29.00", "7202.30.00", "7202.41.00", "7202.49.00", "7202.50.00", "7202.60.00", "7202.70.00", "7202.92.00", "7202.99.00", "7501.20.00", "8111.00.90", "2804.69.00", "2850.00.00"];
      const opts = shuffle([r.code, ...shuffle(pool.filter((x) => x !== r.code)).slice(0, 3)]);
      const comp = Object.entries(P[1]).map(([e, v]) => `${e} ${fmt(v, v < 1 ? 2 : 1)} %`).join(" · ");
      return { kind: "Hitungan pos/subpos", data: `${comp} · Fe = sisa (${fmt(r.c.Fe, 1)} %)${P[2] === "tidak" ? " · harus dimurnikan sebelum dipakai" : ""} · bentuk bongkah`, q: "Paduan dengan komposisi di atas masuk pos tarif…", opts, ans: r.code, ex: r.steps.map((x) => x[1]).slice(-3).join(" ") };
    }
    const k = KONSEP[Math.floor(Math.random() * KONSEP.length)];
    return { kind: "Konsep", q: esc(k[0]), opts: shuffle(k[1]), ans: k[1][0], ex: k[2] };
  }
  function initLatihan() {
    const KINDS = [["campur", "Campuran"], ["konsep", "Konsep"], ["hs", "Kode HS produk"], ["hitung", "Hitungan pos/subpos"], ["istilah", "Istilah"]];
    let kind = "campur", cur = null;
    const sc = store.get("fa-quiz", { b: 0, n: 0 });
    $("#qzSeg").innerHTML = KINDS.map(([k, n]) => `<button type="button" class="seg-btn" data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join("");
    const score = () => ($("#qzScore").textContent = sc.n ? `Benar ${sc.b} dari ${sc.n} (${Math.round((sc.b / sc.n) * 100)} %)` : "Belum ada jawaban");
    function next() {
      const k = kind === "campur" ? ["konsep", "hs", "hitung", "istilah", "konsep"][Math.floor(Math.random() * 5)] : kind;
      cur = genQ(k);
      $("#qzBox").innerHTML = `<p class="qz-kind">${esc(cur.kind)}</p>${cur.data ? `<div class="qz-data">${esc(cur.data)}</div>` : ""}<p class="qz-q">${cur.q}</p><div class="qz-opts">${cur.opts.map((o, i) => `<button type="button" class="qz-opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><div id="qzEx"></div>`;
    }
    $("#qzBox").addEventListener("click", (e) => {
      const b = e.target.closest(".qz-opt");
      if (b && !b.disabled) {
        const ok = cur.opts[+b.dataset.i] === cur.ans;
        sc.n++; if (ok) sc.b++; store.set("fa-quiz", sc); score();
        $$(".qz-opt", $("#qzBox")).forEach((x) => { x.disabled = true; if (cur.opts[+x.dataset.i] === cur.ans) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        $("#qzEx").innerHTML = `<div class="qz-ex"><b>${ok ? "Benar." : "Belum tepat."}</b> ${esc(cur.ex)}</div><button type="button" class="btn primary qz-next">Soal berikutnya →</button>`;
        linkify($(".qz-ex", $("#qzBox")));
        return;
      }
      if (e.target.closest(".qz-next")) next();
    });
    $("#qzSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; $$("#qzSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); next(); });
    score(); next();
  }

  /* =====================================================
     Glosarium
     ===================================================== */
  window.GLOS_AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  function initGlos() {
    const cats = ["Semua", ...new Set(D.glos.map((g) => g.c))];
    let cat = "Semua", q = "";
    $("#glSeg").innerHTML = cats.map((c) => `<button type="button" class="seg-btn" data-c="${c}" aria-pressed="${c === cat}">${c}</button>`).join("");
    function draw() {
      const rows = D.glos.map((g, i) => ({ g, i })).filter(({ g }) => (cat === "Semua" || g.c === cat) && (!q || norm(g.t + " " + g.a.join(" ") + " " + g.d).includes(q))).sort((a, b) => a.g.t.localeCompare(b.g.t, "id"));
      const L = $("#glList");
      let last = "";
      const letter = (t) => { const L = norm(t).charAt(0).toUpperCase(); return /[A-Z]/.test(L) ? L : "#"; };
      L.innerHTML = rows.length ? rows.map(({ g, i }) => { const Lt = letter(g.t); const h = Lt !== last ? `<h3 class="glos-letter no-term" id="gl-${Lt}">${Lt}</h3>` : ""; last = Lt; return h + `<div class="gl-i" data-self="g:${i}"><dt>${esc(g.t)}${g.a.length ? `<small>${esc(g.a.join(" · "))}</small>` : ""}<span class="gl-c">${esc(g.c)}</span></dt><dd>${esc(g.d)}</dd></div>`; }).join("") : `<p class="muted">Tidak ada istilah yang cocok.</p>`;
      $$(".gl-i", L).forEach((el) => { const dd = $("dd", el); dd.dataset.selfTerm = el.dataset.self; linkify(dd); });
      document.dispatchEvent(new CustomEvent("pagechange", { detail: { id: "glosarium" } }));
    }
    $("#glSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; $$("#glSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); });
    $("#glQ").addEventListener("input", (e) => { q = norm(e.target.value.trim()); draw(); });
    draw();
  }

  /* =====================================================
     Inisialisasi per bab
     ===================================================== */
  const INIT = {
    mindmap: initMind,
    apa: initUnsur,
    pohon: initPohon,
    proses: initProses,
    hs: initHS,
    penentu: initPenentu,
    kamus: initKamus,
    tabel: initTabel,
    ujilab: initLab,
    tambah: initTambah,
    latihan: initLatihan,
    glosarium: initGlos,
    fokus: initFokus
  };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const n = e.target.closest && e.target.closest("g[data-item], g[data-proc]");
    if (n) { e.preventDefault(); n.dataset.item ? openItem(n.dataset.item) : openProc(n.dataset.proc); }
  });
  $$("[data-src]").forEach((el) => { el.classList.add("no-term"); el.insertAdjacentHTML("afterbegin", `<b>Sumber:</b> ${srcRefs(el.dataset.src)}. `); });
  $("#srcList").innerHTML = Object.entries(SRC).map(([k, [l, full, url]]) => `<li id="src-${k}"><b>${esc(l)}</b>: ${esc(full)}${url ? ` <a href="${url}" target="_blank" rel="noopener">tautan</a>` : ""}</li>`).join("");
  watch($("#main")); watch(dBody);
  window.APP = { show, route, PAGE, ORDER, current: () => current };
  route();
})();
