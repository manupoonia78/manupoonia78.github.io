(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = window.PROJECTS, CATS = window.CATEGORIES, LC = window.LANG_COLORS;
  const byRepo = Object.fromEntries(P.map((p) => [p.repo.toLowerCase(), p]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const GH = "https://github.com/manupoonia78/";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ───────────────────────── theme */
  const root = document.documentElement;
  const stored = localStorage.getItem("theme");
  root.dataset.theme = stored || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const setTheme = (t) => { root.dataset.theme = t; localStorage.setItem("theme", t); };
  const toggleTheme = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  $("#theme").addEventListener("click", toggleTheme);

  /* ───────────────────────── small bits */
  $("#yr").textContent = new Date().getFullYear();
  $("#clock").textContent = "now shipping fiveplate + AdmitStories";
  if (fine) addEventListener("pointermove", (e) => { root.style.setProperty("--mx", e.clientX + "px"); root.style.setProperty("--my", e.clientY + "px"); }, { passive: true });

  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  // active nav link
  const secs = ["flagships", "work", "timeline", "terminal", "contact"].map((id) => document.getElementById(id));
  const navIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) $$(".nav nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach((s) => navIO.observe(s));

  // magnetic buttons
  if (fine && !reduce) $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left - r.width / 2) * 0.18 + "px"); b.style.setProperty("--y", (e.clientY - r.top - r.height / 2) * 0.28 + "px"); });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--x", "0px"); b.style.setProperty("--y", "0px"); });
  });

  // rotating word
  const words = ["ships.", "builds.", "listens.", "measures.", "iterates.", "ships."];
  let wi = 0; const rot = $("#rotator");
  if (!reduce) setInterval(() => {
    rot.classList.add("out");
    setTimeout(() => { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove("out"); rot.classList.add("in"); setTimeout(() => rot.classList.remove("in"), 500); }, 340);
  }, 2600);

  // stats count-up
  const langs = new Set(P.map((p) => p.lang)).size;
  const live = new Set(P.filter((p) => p.live).map((p) => p.live)).size;
  const targets = { projects: P.length, live, langs };
  const statIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$("[data-count]").forEach((el) => {
      const to = targets[el.dataset.count]; const t0 = performance.now(); const d = reduce ? 1 : 1200;
      const tick = (t) => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    statIO.disconnect();
  }));
  statIO.observe($(".stats"));

  /* ───────────────────────── orbit canvas */
  const cv = $("#orbit"), cx = cv.getContext("2d");
  let W = 0, H = 0, DPR = Math.min(2, devicePixelRatio || 1), mouse = { x: 0.68, y: 0.45 }, center = { x: 0.68, y: 0.45 };
  const colors = ["#34D399", "#22D3EE", "#F5B544", "#A78BFA", "#22D3EE"];
  const bodies = Array.from({ length: 5 }, (_, i) => ({ r: 90 + i * 46, s: (0.0042 - i * 0.00055) * (i % 2 ? -1 : 1), a: i * 1.3, c: colors[i], z: 5.5 - i * 0.5 }));
  const dust = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: 0.00004 + Math.random() * 0.00012, s: Math.random() * 1.6 + 0.3 }));
  const resize = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  resize(); addEventListener("resize", resize);
  $(".hero").addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; });
  const draw = (t) => {
    const light = root.dataset.theme === "light";
    cx.clearRect(0, 0, W, H);
    center.x += (mouse.x - center.x) * 0.04; center.y += (mouse.y - center.y) * 0.04;
    const ox = center.x * W, oy = center.y * H, sc = Math.min(1, W / 1100);
    for (const d of dust) { d.y -= d.v * 16; if (d.y < 0) d.y = 1; cx.fillStyle = light ? "rgba(10,14,20,.18)" : "rgba(255,255,255,.22)"; cx.beginPath(); cx.arc(d.x * W, d.y * H, d.s, 0, 7); cx.fill(); }
    const pts = [];
    bodies.forEach((b) => {
      cx.strokeStyle = light ? "rgba(10,14,20,.07)" : "rgba(255,255,255,.06)"; cx.lineWidth = 1;
      cx.setLineDash(b.r % 2 ? [3, 8] : []); cx.beginPath(); cx.ellipse(ox, oy, b.r * sc, b.r * sc * 0.82, -0.25, 0, 7); cx.stroke();
      if (!reduce) b.a += b.s;
      const x = ox + Math.cos(b.a) * b.r * sc, y = oy + Math.sin(b.a) * b.r * sc * 0.82;
      pts.push([x, y, b.c]);
    });
    cx.setLineDash([]);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const g = cx.createLinearGradient(pts[i][0], pts[i][1], pts[j][0], pts[j][1]); g.addColorStop(0, pts[i][2] + "33"); g.addColorStop(1, pts[j][2] + "33");
      cx.strokeStyle = g; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.lineTo(pts[j][0], pts[j][1]); cx.stroke();
    }
    const pulse = 1 + Math.sin(t / 700) * 0.08;
    const core = cx.createRadialGradient(ox, oy, 0, ox, oy, 70 * sc * pulse); core.addColorStop(0, "#22D3EEcc"); core.addColorStop(0.45, "#34D39955"); core.addColorStop(1, "#34D39900");
    cx.fillStyle = core; cx.beginPath(); cx.arc(ox, oy, 70 * sc * pulse, 0, 7); cx.fill();
    pts.forEach(([x, y, c], i) => {
      const halo = cx.createRadialGradient(x, y, 0, x, y, 26); halo.addColorStop(0, c + "66"); halo.addColorStop(1, c + "00");
      cx.fillStyle = halo; cx.beginPath(); cx.arc(x, y, 26, 0, 7); cx.fill();
      cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, bodies[i].z, 0, 7); cx.fill();
    });
    if (!reduce) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  /* ───────────────────────── Body Score demo */
  const sl = ["fiber", "protein", "hydration", "lipids", "logging"].map((id) => $("#" + id));
  const fmt = { fiber: (v) => v + "/7", protein: (v) => v + "%", hydration: (v) => v + "/7", lipids: (v) => v, logging: (v) => v + "/7" };
  const labels = { fiber: "fiber", protein: "protein", hydration: "hydration", lipids: "your lipid panel", logging: "logging consistency" };
  const scoreOut = $("#score-out"), arc = $("#score-arc"), note = $("#score-note");
  let shown = 0;
  const updateScore = () => {
    const v = Object.fromEntries(sl.map((s) => [s.id, +s.value]));
    sl.forEach((s) => { s.style.setProperty("--p", ((s.value - s.min) / (s.max - s.min)) * 100 + "%"); $(`output[data-for="${s.id}"]`).textContent = fmt[s.id](s.value); });
    const comp = { fiber: (v.fiber / 7) * 100, protein: Math.min(100, v.protein), hydration: (v.hydration / 7) * 100, lipids: v.lipids, logging: (v.logging / 7) * 100 };
    const score = Math.round(Object.values(comp).reduce((a, b) => a + b, 0) / 5);
    arc.style.strokeDashoffset = 527.8 * (1 - score / 100);
    const from = shown, t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 500); scoreOut.textContent = Math.round(from + (score - from) * k); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); shown = score;
    const weakest = Object.entries(comp).sort((a, b) => a[1] - b[1])[0][0];
    note.innerHTML = score >= 90 ? "Elite week. Every component is pulling its weight." : `Biggest lever right now: <b>${labels[weakest]}</b>. Five components, 20% each, simplified from <code>bodyScore.ts</code>.`;
  };
  sl.forEach((s) => s.addEventListener("input", updateScore));
  updateScore();

  /* ───────────────────────── essay revision demo */
  const essay = $("#essay"), wc = $("#wc");
  const V = {
    base: { n: 199, html: `<mark>“The plant went live at 2 a.m., and I was the only one who knew the rollback plan.”</mark> That night taught me what ownership really costs. I had joined the project six months earlier as an analyst, mostly to clean data, but when our manager left in the final sprint, the go-live landed on me. <mark>“I didn’t have the title, so I had to have the plan.”</mark> I mapped every failure point and rehearsed the cut-over twice with the night shift.` },
    cut: { n: 187, html: `<mark>“The plant went live at 2 a.m., and I was the only one who knew the rollback plan.”</mark> That night taught me what ownership <del>really</del> costs. I had joined <del>the project</del> six months earlier as an analyst<del>, mostly to clean data, but</del><ins>;</ins> when our manager left in the final sprint, the go-live landed on me. <mark>“I didn’t have the title, so I had to have the plan.”</mark> I mapped every failure point and rehearsed the cut-over twice <del>with the night shift</del>.` },
    story: { n: 196, html: `<ins><mark>“My grandmother kept the village accounts in a school notebook, and nobody ever caught her wrong.”</mark> I think of that notebook every time I build a plan.</ins> When our manager left in the final sprint, the go-live landed on me. <mark>“I didn’t have the title, so I had to have the plan.”</mark> I mapped every failure point and rehearsed the cut-over twice with the night shift.` },
  };
  const hist = ["base"];
  const show = (k) => { essay.innerHTML = V[k].html; wc.textContent = `${V[k].n} / 200`; };
  $$("[data-rev]").forEach((b) => b.addEventListener("click", () => {
    const r = b.dataset.rev;
    if (r === "undo") { if (hist.length > 1) hist.pop(); } else if (hist.at(-1) !== r) hist.push(r);
    show(hist.at(-1));
    $$("[data-rev]").forEach((x) => x.classList.toggle("on", x.dataset.rev === hist.at(-1)));
  }));
  show("base");

  /* ───────────────────────── lab */
  const grid = $("#grid"), filters = $("#filters"), q = $("#q");
  let cat = "All";
  const glyph = (t) => t.replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || t.slice(0, 2);
  filters.innerHTML = CATS.map((c) => `<button class="chip${c === "All" ? " on" : ""}" role="tab" aria-selected="${c === "All"}" data-cat="${esc(c)}">${esc(c)}<sup>${c === "All" ? P.length : P.filter((p) => p.cats.includes(c)).length}</sup></button>`).join("");
  grid.innerHTML = P.map((p) => `
    <button class="card${p.flagship ? " flagship" : ""}" data-repo="${esc(p.repo)}" style="--a:${p.color};--b:${p.color2};--lc:${LC[p.lang] || "#888"}" aria-label="${esc(p.title)}: ${esc(p.tagline)}">
      ${p.flagship ? `<span class="badge">live</span>` : ""}
      <span class="glyph" aria-hidden="true">${esc(glyph(p.title))}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.tagline)}</p>
      <span class="meta"><span class="lang">${esc(p.lang)}</span><span>${p.year}</span><span class="go">Open →</span></span>
    </button>`).join("");
  const cards = $$(".card", grid);
  const applyFilter = () => {
    const term = q.value.trim().toLowerCase(); let n = 0;
    cards.forEach((c) => {
      const p = byRepo[c.dataset.repo.toLowerCase()];
      const hay = [p.title, p.tagline, p.desc, p.lang, ...p.stack, ...p.cats].join(" ").toLowerCase();
      const ok = (cat === "All" || p.cats.includes(cat)) && (!term || hay.includes(term));
      c.classList.toggle("hide", !ok); if (ok) n++;
    });
    $("#empty").hidden = n > 0;
  };
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    cat = b.dataset.cat; $$(".chip", filters).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    applyFilter();
  });
  q.addEventListener("input", applyFilter);
  grid.addEventListener("click", (e) => { const c = e.target.closest(".card"); if (c) openProject(c.dataset.repo); });
  if (fine && !reduce) cards.forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--cx", x * 100 + "%"); c.style.setProperty("--cy", y * 100 + "%");
      c.style.setProperty("--ry", (x - 0.5) * 9 + "deg"); c.style.setProperty("--rx", (0.5 - y) * 9 + "deg");
    });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });

  /* ───────────────────────── timeline */
  const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
  $("#tl").innerHTML = years.map((y) => {
    const ps = P.filter((p) => p.year === y);
    return `<div class="yr"><h4>${y}</h4><span class="node"></span><div class="dots">${ps.map((p) => `<button data-repo="${esc(p.repo)}" style="--a:${p.color};--b:${p.color2}" aria-label="${esc(p.title)}, ${y}"><span>${esc(p.title)}</span></button>`).join("") || `<small class="dim">·</small>`}</div></div>`;
  }).join("");
  $("#tl").addEventListener("click", (e) => { const b = e.target.closest("[data-repo]"); if (b) openProject(b.dataset.repo); });

  /* ───────────────────────── project modal */
  const modal = $("#modal"); let current = -1;
  function openProject(repo, { updateHash = true } = {}) {
    const i = P.findIndex((p) => p.repo.toLowerCase() === String(repo).toLowerCase()); if (i < 0) return false;
    current = i; const p = P[i];
    $(".modal-inner").style.setProperty("--a", p.color);
    $("#m-tag").textContent = `${p.cats.join(" · ")} · ${p.year} · ${p.lang}`;
    $("#m-title").textContent = p.title; $("#m-tagline").textContent = p.tagline; $("#m-desc").textContent = p.desc;
    $("#m-points").innerHTML = p.points.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#m-stack").innerHTML = p.stack.map((x) => `<span>${esc(x)}</span>`).join("");
    $("#m-links").innerHTML = (p.live ? `<a class="btn primary small" href="${p.live}" target="_blank" rel="noopener">Open ${esc(new URL(p.live).host)} ↗</a>` : "") +
      `<a class="btn ${p.live ? "ghost" : "primary"} small" href="${GH}${p.repo}" target="_blank" rel="noopener">View on GitHub ↗</a>`;
    if (!modal.open) modal.showModal();
    if (updateHash) history.replaceState(null, "", "#" + p.repo);
    return true;
  }
  const closeModal = () => { modal.close(); };
  modal.addEventListener("close", () => { if (P.some((p) => "#" + p.repo === location.hash)) history.replaceState(null, "", location.pathname + location.search); });
  $("#m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  const step = (d) => openProject(P[(current + d + P.length) % P.length].repo);
  $("#m-prev").addEventListener("click", () => step(-1)); $("#m-next").addEventListener("click", () => step(1));
  modal.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  $$("[data-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openProject(a.dataset.open); }));
  $$("[data-jump]").forEach((b) => b.addEventListener("click", () => { document.getElementById(b.dataset.jump).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => $("#term-in").focus({ preventScroll: true }), 600); }));

  // deep links from READMEs: manupoonia78.github.io/#fiveplate
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && byRepo[h.toLowerCase()]) { $("#work").scrollIntoView(); setTimeout(() => openProject(h, { updateHash: false }), 250); } };
  addEventListener("hashchange", fromHash); fromHash();

  /* ───────────────────────── command palette */
  const pal = $("#palette"), pq = $("#pq"), plist = $("#plist");
  const go = (id) => () => document.getElementById(id).scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  const actions = [
    { label: "Go to Flagships", hint: "section", run: go("flagships"), c: "#34D399" },
    { label: "Go to the Lab", hint: "section", run: go("work"), c: "#22D3EE" },
    { label: "Go to Timeline", hint: "section", run: go("timeline"), c: "#A78BFA" },
    { label: "Open the Terminal", hint: "section", run: () => { go("terminal")(); setTimeout(() => $("#term-in").focus({ preventScroll: true }), 500); }, c: "#F5B544" },
    { label: "Toggle light / dark theme", hint: "action", run: toggleTheme, c: "#8B949E" },
    { label: "Email Manu", hint: "contact", run: () => (location.href = "mailto:manupoonia78@gmail.com"), c: "#F87171" },
    { label: "Open LinkedIn", hint: "contact", run: () => open("https://www.linkedin.com/in/manupoonia/", "_blank"), c: "#0A66C2" },
    { label: "Open GitHub profile", hint: "contact", run: () => open("https://github.com/manupoonia78", "_blank"), c: "#8B949E" },
  ];
  const items = [...P.map((p) => ({ label: p.title, hint: p.cats[0], run: () => openProject(p.repo), c: p.color, k: [p.repo, p.tagline, p.lang, ...p.stack].join(" ") })), ...actions];
  let sel = 0, shownItems = items;
  const renderPal = () => {
    const t = pq.value.toLowerCase().trim();
    shownItems = items.filter((it) => !t || (it.label + " " + (it.k || "") + " " + it.hint).toLowerCase().includes(t)).slice(0, 12);
    sel = Math.min(sel, Math.max(0, shownItems.length - 1));
    plist.innerHTML = shownItems.map((it, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}"><span class="sw" style="background:${it.c}"></span>${esc(it.label)}<small>${esc(it.hint)}</small></li>`).join("") || `<li class="dim">No matches</li>`;
  };
  const openPal = () => { if (modal.open) modal.close(); pq.value = ""; sel = 0; renderPal(); pal.showModal(); pq.focus(); };
  const runSel = (i = sel) => { const it = shownItems[i]; if (!it) return; pal.close(); setTimeout(it.run, 60); };
  $("#open-palette").addEventListener("click", openPal);
  pq.addEventListener("input", () => { sel = 0; renderPal(); });
  pq.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { sel = (sel + 1) % shownItems.length; renderPal(); e.preventDefault(); }
    if (e.key === "ArrowUp") { sel = (sel - 1 + shownItems.length) % shownItems.length; renderPal(); e.preventDefault(); }
    if (e.key === "Enter") runSel();
  });
  plist.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) runSel(+li.dataset.i); });
  pal.addEventListener("click", (e) => { if (e.target === pal) pal.close(); });
  addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : openPal(); }
    else if (e.key === "/" && !typing && !pal.open) { e.preventDefault(); openPal(); }
  });

  /* ───────────────────────── terminal */
  const tb = $("#term-body"), tin = $("#term-in");
  const out = (html, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; tb.appendChild(d); tb.scrollTop = tb.scrollHeight; };
  const hist2 = []; let hi = 0;
  const repos = P.map((p) => p.repo);
  const C = {
    help: () => out(
`<span class="c">whoami</span>          who is this
<span class="c">flagships</span>       what's live right now
<span class="c">ls</span> [category]   list projects  <span class="m">(products, ai, security, web3, backend, mobile, games)</span>
<span class="c">cat</span> &lt;project&gt;   read about a project
<span class="c">open</span> &lt;project&gt;  open a project card  <span class="m">(also: linkedin, github, email)</span>
<span class="c">stack</span>           languages, by project count
<span class="c">contact</span>         how to reach me
<span class="c">theme</span> [dark|light]
<span class="c">clear</span>           clear the screen
<span class="m">tab completes · ↑↓ history · try: sudo hire manu</span>`),
    whoami: () => out(`<span class="ok">Manu</span> · product lead who ships.\nBuilding <span class="c">fiveplate</span> (predictive health) and <span class="c">AdmitStories</span> (MBA essays in your own voice).\nBefore that: ML models, security tools, web3 and backends. Shipping since 2020.`),
    flagships: () => out(P.filter((p) => p.flagship).map((p) => `<span class="ok">●</span> <span class="c">${p.repo.padEnd(18)}</span>${esc(p.tagline)}  <a href="${p.live}" target="_blank" rel="noopener">${new URL(p.live).host}</a>`).join("\n")),
    ls: (a) => {
      const map = { products: "Products", ai: "AI & ML", ml: "AI & ML", security: "Security", web3: "Web3", backend: "Backend", mobile: "Mobile", games: "Games" };
      const c = a ? map[a.toLowerCase()] : null;
      if (a && !c) return out(`ls: no such category: ${esc(a)}`, "e");
      const list = P.filter((p) => !c || p.cats.includes(c));
      out(list.map((p) => `<span style="color:${p.color}">${p.repo.padEnd(28)}</span><span class="m">${p.lang.padEnd(11)}${p.year}</span>`).join("\n"));
    },
    cat: (a) => { const p = a && byRepo[a.toLowerCase()]; if (!p) return out(`cat: ${esc(a || "")}: no such project. try <span class="c">ls</span>`, "e"); out(`<span class="ok">${esc(p.title)}</span> · <span class="m">${p.year} · ${p.lang}</span>\n${esc(p.desc)}\n<span class="m">stack:</span> ${esc(p.stack.join(", "))}\n<a href="${GH}${p.repo}" target="_blank" rel="noopener">${GH}${p.repo}</a>`); },
    open: (a) => {
      const ext = { linkedin: "https://www.linkedin.com/in/manupoonia/", github: "https://github.com/manupoonia78", email: "mailto:manupoonia78@gmail.com" };
      if (a && ext[a.toLowerCase()]) { out(`opening ${a}…`, "m"); return open(ext[a.toLowerCase()], "_blank"); }
      if (!openProject(a || "")) out(`open: ${esc(a || "")}: no such project`, "e"); else out(`opened ${esc(a)}`, "m");
    },
    stack: () => {
      const n = {}; P.forEach((p) => (n[p.lang] = (n[p.lang] || 0) + 1));
      const max = Math.max(...Object.values(n));
      out(Object.entries(n).sort((a, b) => b[1] - a[1]).map(([l, k]) => `${l.padEnd(11)} <span style="color:${LC[l] || "#888"}">${"█".repeat(Math.round((k / max) * 24))}</span> ${k}`).join("\n"));
    },
    contact: () => out(`linkedin  <a href="https://www.linkedin.com/in/manupoonia/" target="_blank" rel="noopener">linkedin.com/in/manupoonia</a>\nemail     <a href="mailto:manupoonia78@gmail.com">manupoonia78@gmail.com</a>\ngithub    <a href="https://github.com/manupoonia78" target="_blank" rel="noopener">github.com/manupoonia78</a>`),
    theme: (a) => { if (a === "dark" || a === "light") setTheme(a); else toggleTheme(); out(`theme → ${root.dataset.theme}`, "m"); },
    clear: () => (tb.innerHTML = ""),
    date: () => out(new Date().toString(), "m"),
    echo: (...a) => out(esc(a.join(" "))),
    sudo: (...a) => a.join(" ").toLowerCase() === "hire manu"
      ? (out(`[sudo] password for recruiter: ********\n<span class="ok">✓ permission granted.</span> opening LinkedIn…`), setTimeout(() => open("https://www.linkedin.com/in/manupoonia/", "_blank"), 900))
      : out(`sudo: ${esc(a.join(" "))}: nice try`, "w"),
    exit: () => out(`there is no escape. (try <span class="c">open fiveplate</span>)`, "w"),
  };
  C.projects = C.ls; C.about = C.whoami;
  out(`<span class="ok">Last login:</span> ${new Date().toDateString()} on ttys000\nWelcome. Type <span class="c">help</span> to look around, or <span class="c">flagships</span> to see what's live.`);
  $("#term-form").addEventListener("submit", (e) => {
    e.preventDefault(); const line = tin.value.trim(); tin.value = "";
    out(`<span class="ps1">manu@portfolio ~ %</span> ${esc(line)}`);
    if (!line) return; hist2.push(line); hi = hist2.length;
    const [cmd, ...args] = line.split(/\s+/);
    (C[cmd.toLowerCase()] || (() => out(`zsh: command not found: ${esc(cmd)}. try <span class="c">help</span>`, "e")))(...args);
  });
  tin.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); tin.value = hist2[hi] || ""; e.preventDefault(); }
    if (e.key === "ArrowDown") { hi = Math.min(hist2.length, hi + 1); tin.value = hist2[hi] || ""; e.preventDefault(); }
    if (e.key === "Tab") {
      e.preventDefault(); const parts = tin.value.split(/\s+/); const last = parts.pop().toLowerCase();
      const pool = parts.length ? [...repos, "linkedin", "github", "email", "products", "ai", "security", "web3", "backend", "mobile", "games"] : Object.keys(C);
      const hits = pool.filter((r) => r.toLowerCase().startsWith(last));
      if (hits.length === 1) tin.value = [...parts, hits[0]].join(" ") + " ";
      else if (hits.length > 1) out(hits.join("  "), "m");
    }
  });
  $("#term").addEventListener("click", (e) => { if (!e.target.closest("a")) tin.focus({ preventScroll: true }); });
})();
