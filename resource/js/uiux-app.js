/* ==========================================================================
   Y.Liang Chen — UI/UX 130 RASTER Gallery, Detail Lab Router & ⌘K Palette
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.UIUX_DATA;
  const DEMOS = window.UIUX_DEMOS || {};
  const main = document.getElementById("uiux-main");
  if (!DATA || !main) return;

  const PALETTE = ["#ffffff", "#171717", "#6e6e6e", "#d8d8d8"];

  const state = {
    cats: [],
    query: "",
    sort: "num", // "num" | "az" | "rand"
    randOrder: null,
    galleryScrollY: 0,
    cleanups: []
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isMotionOn() {
    return window.YChenInteractive ? window.YChenInteractive.isMotionOn() : true;
  }

  function runCleanups() {
    while (state.cleanups.length) {
      const fn = state.cleanups.pop();
      try {
        fn();
      } catch (_) {
        /* ignore cleanup errors */
      }
    }
  }

  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------------------
  // 64x64 Bespoke Monochrome Pixel Infographic Renderer (130 unique diagrams)
  // Uses horizontal run-length merging for crisp 60fps assemble & invert wave.
  // ------------------------------------------------------------------------
  function mountCardCanvas(canvas, term, skipAssemble) {
    const GLYPHS = window.UIUX_GLYPHS;
    const N = GLYPHS ? GLYPHS.size : 64;
    const grid = GLYPHS ? GLYPHS.build(term) : new Uint8Array(N * N);
    const rng = makeRng(term.num * 7919);
    const fg = [];
    for (let i = 0; i < N * N; i++) {
      if (grid[i] !== 0) fg.push(i);
    }
    for (let i = fg.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = fg[i]; fg[i] = fg[j]; fg[j] = tmp;
    }
    const rank = new Int16Array(N * N).fill(-1);
    fg.forEach((pos, idx) => { rank[pos] = idx; });

    let assembled = !isMotionOn() || Boolean(skipAssemble);
    let assembleStart = 0;
    let waveDir = 0;
    let waveStart = 0;
    let swapped = false;
    let raf = 0;
    let cssSize = 0;
    const maxDiag = (N - 1) * 2;

    function size() {
      const w = Math.round(canvas.getBoundingClientRect().width);
      if (w <= 0 || w === cssSize) return cssSize > 0;
      cssSize = w;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
      const g = canvas.getContext("2d");
      if (g) g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    }

    function draw(now) {
      raf = 0;
      const g = canvas.getContext("2d");
      if (!g || cssSize <= 0) return;
      const cell = cssSize / N;
      const bgIdx = swapped && waveDir === 0 ? 1 : 0;
      g.fillStyle = PALETTE[bgIdx];
      g.fillRect(0, 0, cssSize, cssSize);

      let limit = fg.length;
      if (!assembled) {
        const p = Math.min(1, Math.max(0, (now - assembleStart) / 380));
        limit = Math.floor(p * fg.length);
        if (p >= 1) assembled = true;
      }

      let waveElapsed = -1, waveDone = true;
      if (waveDir !== 0) {
        waveElapsed = now - waveStart;
        if (waveElapsed < 280) waveDone = false;
        else { swapped = waveDir === 1; waveDir = 0; }
      }

      // Merge horizontal runs per row for sharp zero-seam rendering
      for (let y = 0; y < N; y++) {
        const y0 = Math.floor(y * cell);
        const yH = Math.ceil((y + 1) * cell) - y0;
        let runStart = 0;
        let runIdx = -1;
        for (let x = 0; x <= N; x++) {
          let idx = -1;
          if (x < N) {
            const pos = y * N + x;
            idx = grid[pos];
            if (!assembled && idx !== 0 && rank[pos] >= limit) idx = 0;

            let inv = swapped;
            if (waveDir !== 0) {
              const thr = ((x + y) / maxDiag) * 280;
              inv = waveDir === 1 ? waveElapsed >= thr : waveElapsed < thr;
            }
            if (inv) {
              if (idx === 0) idx = 1;
              else if (idx === 1) idx = 0;
              else if (idx === 2) idx = 3;
              else if (idx === 3) idx = 2;
            }
          }
          if (x === 0) {
            runIdx = idx;
            runStart = 0;
          } else if (x === N || idx !== runIdx) {
            if (runIdx !== bgIdx && runIdx >= 0) {
              const x0 = Math.floor(runStart * cell);
              const xW = Math.ceil(x * cell) - x0;
              g.fillStyle = PALETTE[runIdx];
              g.fillRect(x0, y0, xW, yH);
            }
            runStart = x;
            runIdx = idx;
          }
        }
      }

      if (!assembled || !waveDone) {
        raf = requestAnimationFrame(draw);
      }
    }

    function trigger(toInv) {
      if (!size()) return;
      if (!isMotionOn()) {
        swapped = toInv; waveDir = 0; draw(performance.now()); return;
      }
      waveDir = toInv ? 1 : -1;
      waveStart = performance.now();
      if (!raf) raf = requestAnimationFrame(draw);
    }

    const link = canvas.closest("a") || canvas;
    link.addEventListener("mouseenter", () => trigger(true));
    link.addEventListener("mouseleave", () => trigger(false));
    link.addEventListener("focusin", () => trigger(true));
    link.addEventListener("focusout", () => trigger(false));

    return {
      appear() {
        if (!size()) return;
        if (!isMotionOn() || skipAssemble) {
          assembled = true; draw(performance.now());
        } else {
          assembled = false; assembleStart = performance.now();
          if (!raf) raf = requestAnimationFrame(draw);
        }
      },
      destroy() {
        if (raf) cancelAnimationFrame(raf);
      }
    };
  }

  // ------------------------------------------------------------------------
  // Route 1: Gallery Index (#/ or #/cat/<id>) — Mirrors RASTER/27 Speakers
  // ------------------------------------------------------------------------
  function renderGallery() {
    document.title = "YCHen — 130 UI/UX Principles";
    main.innerHTML = `
      <section class="uiux-sec">
        <div class="uiux-grid">
          <div class="ux-col-1-3 uiux-meta-col">
            <span class="uiux-micro">(UI/UX · 130)</span>
            <span class="uiux-micro uiux-muted" id="ux-count-readout">(130 / 130)</span>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
              <button type="button" class="uiux-chip uiux-micro" id="ux-open-cmd">(⌘K Jump)</button>
              <a class="uiux-chip uiux-micro" href="about.html" style="text-decoration:none;">(← About)</a>
            </div>
          </div>

          <div class="ux-col-5-12">
            <h1 class="uiux-h1" tabindex="-1">130 UI/UX Principles</h1>
            <p class="uiux-body" style="margin-top:14px;">
              130 个决定产品高级感的 UI/UX 专业术语与交互实验室。点击任意卡片即可进入该术语的专属互动实验台，亲手体验微交互、动效物理、视觉工艺与 AI 协作背后的底层机制。
            </p>

            <div class="uiux-controls-bar">
              <div class="uiux-search-sort-row">
                <input type="search" id="ux-search" class="uiux-input" value="${esc(state.query)}" placeholder="搜索术语、英文原词或编号 (如 弹簧 / Fitts / 092)..." aria-label="Search UI/UX terms">
                <div class="uiux-seg-group" role="group" aria-label="Sort terms">
                  <button type="button" class="uiux-chip uiux-micro" data-sort="num" aria-pressed="${state.sort === "num"}">(001–130)</button>
                  <button type="button" class="uiux-chip uiux-micro" data-sort="az" aria-pressed="${state.sort === "az"}">(A–Z)</button>
                  <button type="button" class="uiux-chip uiux-micro" data-sort="rand" aria-pressed="${state.sort === "rand"}">(Shuffle)</button>
                </div>
              </div>

              <div class="uiux-cat-toggles" id="ux-cat-toggles" role="group" aria-label="Filter by category">
                <button type="button" class="uiux-chip uiux-micro" data-cat="all" aria-pressed="${state.cats.length === 0}">(All · 130)</button>
                ${DATA.categories.map((c) => {
                  const active = state.cats.includes(c.id);
                  const count = DATA.terms.filter((t) => t.cat === c.id).length;
                  return `<button type="button" class="uiux-chip" data-cat="${c.id}" aria-pressed="${active}">
                    <span class="uiux-chip-swatch" style="background:${c.shade};"></span>
                    <span>${c.code} ${esc(c.zh)}</span>
                    <span class="uiux-mono uiux-muted" style="font-size:10px;">(${count})</span>
                  </button>`;
                }).join("")}
              </div>
            </div>
          </div>

          <div class="ux-col-full">
            <div class="uiux-gallery-head">
              <span class="uiux-micro" id="ux-active-label">(All Categories)</span>
              <span class="uiux-micro uiux-muted">Click any card to open its live interactive lab ↗</span>
            </div>
            <div id="ux-grid-wrap"></div>
          </div>
        </div>
      </section>
    `;

    const gridWrap = document.getElementById("ux-grid-wrap");
    const searchEl = document.getElementById("ux-search");
    const countEl = document.getElementById("ux-count-readout");
    const activeLabel = document.getElementById("ux-active-label");
    const catBtns = Array.from(document.querySelectorAll("#ux-cat-toggles .uiux-chip"));
    const sortBtns = Array.from(document.querySelectorAll("[data-sort]"));

    document.getElementById("ux-open-cmd").addEventListener("click", openCmdPalette);

    let cardIO = null;
    let mountedCards = [];

    function teardownCards() {
      if (cardIO) { cardIO.disconnect(); cardIO = null; }
      mountedCards.forEach((c) => c.destroy());
      mountedCards = [];
    }
    state.cleanups.push(teardownCards);

    function getFilteredList() {
      const q = state.query.trim().toLowerCase();
      let list = DATA.terms.filter((t) => {
        if (state.cats.length > 0 && !state.cats.includes(t.cat)) return false;
        if (!q) return true;
        const cat = DATA.categoryById(t.cat);
        return (
          t.id.includes(q) ||
          String(t.num) === q ||
          t.zh.toLowerCase().includes(q) ||
          t.en.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          cat.zh.toLowerCase().includes(q)
        );
      });

      if (state.sort === "az") {
        list = list.slice().sort((a, b) => a.en.localeCompare(b.en));
      } else if (state.sort === "rand") {
        if (!state.randOrder) {
          state.randOrder = new Map(
            DATA.terms.map((t) => [t.num, Math.random()])
          );
        }
        list = list.slice().sort((a, b) => state.randOrder.get(a.num) - state.randOrder.get(b.num));
      }
      return list;
    }

    function drawList(skipFade) {
      const list = getFilteredList();
      countEl.textContent = `(${list.length} / ${DATA.terms.length})`;
      if (state.cats.length === 0) {
        activeLabel.textContent = state.query ? `(Search: "${state.query}" · ${list.length})` : "(All 13 Categories · 130 Interactive Labs)";
      } else {
        const names = state.cats.map((id) => DATA.categoryById(id).code + " " + DATA.categoryById(id).zh).join(" + ");
        activeLabel.textContent = `(${names} · ${list.length})`;
      }

      const doRender = () => {
        teardownCards();
        if (list.length === 0) {
          gridWrap.innerHTML = `<div class="uiux-empty">
            <p class="uiux-lead">未找到匹配 “${esc(state.query)}” 的术语。</p>
            <p class="uiux-small uiux-muted">可以试试清空筛选或搜索 “弹簧 / Fitts / 光学 / AI”。</p>
            <button type="button" class="uiux-chip is-active" id="ux-reset-all">(Reset Filters)</button>
          </div>`;
          gridWrap.querySelector("#ux-reset-all").addEventListener("click", () => {
            state.cats = []; state.query = ""; searchEl.value = ""; syncCatButtons(); drawList(false);
          });
          return;
        }

        gridWrap.innerHTML = `<div class="uiux-index-grid">
          ${list.map((t) => {
            const cat = DATA.categoryById(t.cat);
            return `<figure class="uiux-card" data-tid="${t.id}">
              <a class="uiux-card-link" href="#/term/${t.id}" data-no-wipe data-tip="${esc(cat.code + " · " + cat.zh)}">
                <canvas class="uiux-card-canvas" data-num="${t.num}" role="img" aria-label="${esc(t.zh + " — " + t.en)}"></canvas>
                <span class="uiux-card-badge">${t.id}</span>
                <span class="uiux-card-arrow" aria-hidden="true">LAB ↗</span>
              </a>
              <figcaption class="uiux-card-figcap">
                <div class="uiux-card-meta uiux-micro">
                  <span>${cat.code} · ${esc(cat.zh)}</span>
                </div>
                <h2 class="uiux-card-title"><a class="u-anim" href="#/term/${t.id}" data-no-wipe>${esc(t.zh)}</a></h2>
                <p class="uiux-card-en">${esc(t.en)}</p>
                <p class="uiux-card-summary">(${esc(t.summary)})</p>
              </figcaption>
            </figure>`;
          }).join("")}
        </div>`;

        const canvases = Array.from(gridWrap.querySelectorAll(".uiux-card-canvas"));
        const controllerMap = new WeakMap();
        canvases.forEach((cv) => {
          const term = DATA.termByNum(cv.dataset.num);
          if (!term) return;
          const ctrl = mountCardCanvas(cv, term, !skipFade);
          mountedCards.push(ctrl);
          controllerMap.set(cv, ctrl);
        });

        cardIO = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const ctrl = controllerMap.get(entry.target);
              if (ctrl) ctrl.appear();
              cardIO.unobserve(entry.target);
            }
          },
          { rootMargin: "140px 0px" }
        );
        canvases.forEach((cv) => cardIO.observe(cv));
      };

      const existing = Array.from(gridWrap.querySelectorAll(".uiux-card"));
      if (!skipFade && isMotionOn() && existing.length > 0) {
        const keep = new Set(list.map((t) => t.id));
        const leaving = existing.filter((el) => !keep.has(el.dataset.tid));
        if (leaving.length > 0) {
          leaving.forEach((el) => el.classList.add("is-leaving"));
          window.setTimeout(doRender, 150);
          return;
        }
      }
      doRender();
    }

    function syncCatButtons() {
      catBtns.forEach((btn) => {
        const c = btn.dataset.cat;
        const pressed = c === "all" ? state.cats.length === 0 : state.cats.includes(Number(c));
        btn.setAttribute("aria-pressed", String(pressed));
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = btn.dataset.cat;
        if (c === "all") {
          state.cats = [];
        } else {
          const id = Number(c);
          const idx = state.cats.indexOf(id);
          if (idx === -1) state.cats.push(id);
          else state.cats.splice(idx, 1);
        }
        syncCatButtons();
        drawList(false);
      });
    });

    sortBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sort = btn.dataset.sort;
        if (state.sort === "rand") state.randOrder = null;
        sortBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        drawList(false);
      });
    });

    searchEl.addEventListener("input", () => {
      state.query = searchEl.value;
      drawList(true);
    });

    // Save scroll position when clicking into a term
    const onSaveScroll = () => { state.galleryScrollY = window.scrollY; };
    window.addEventListener("scroll", onSaveScroll, { passive: true });
    state.cleanups.push(() => window.removeEventListener("scroll", onSaveScroll));

    drawList(true);
    if (state.galleryScrollY > 0) {
      window.requestAnimationFrame(() => window.scrollTo(0, state.galleryScrollY));
    }
  }

  // ------------------------------------------------------------------------
  // Route 2: Term Interactive Detail Lab (#/term/<id>) — Mirrors Speaker Detail
  // ------------------------------------------------------------------------
  function renderTermDetail(num) {
    const term = DATA.termByNum(num);
    if (!term) {
      window.location.hash = "#/";
      return;
    }

    const total = DATA.terms.length;
    const prevTerm = DATA.termByNum(term.num === 1 ? total : term.num - 1);
    const nextTerm = DATA.termByNum(term.num === total ? 1 : term.num + 1);
    const cat = DATA.categoryById(term.cat);
    const siblings = DATA.terms.filter((t) => t.cat === term.cat);

    document.title = `${term.id} ${term.zh} (${term.en}) — YCHen UI/UX`;
    main.innerHTML = `
      <section class="uiux-sec">
        <div class="uiux-grid">
          <div class="uiux-detail-topbar">
            <a class="uiux-chip uiux-micro" href="#/" data-no-wipe>(← All 130 Terms)</a>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="uiux-chip uiux-micro" id="ux-det-rand">(Random Lab)</button>
              <button type="button" class="uiux-chip uiux-micro" id="ux-det-cmd">(⌘K Jump)</button>
            </div>
          </div>

          <div class="ux-col-1-6 uiux-lab-panel">
            <div class="uiux-lab-frame">
              <div class="uiux-lab-header">
                <span class="uiux-micro">(Interactive Lab · ${term.id})</span>
                <span class="demo-tag is-inv" id="ux-lab-badge">LIVE</span>
              </div>
              <div class="uiux-lab-stage" id="ux-lab-stage"></div>
              <div class="uiux-lab-controls" id="ux-lab-controls"></div>
            </div>
            <p class="uiux-micro uiux-lab-hint">(${esc(term.demoHint)})</p>
          </div>

          <div class="ux-col-7-12 uiux-detail-info">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="uiux-micro">(Term ${term.id}/${total})</span>
              <button type="button" class="uiux-cat-pill" id="ux-cat-jump" style="cursor:pointer;">${cat.code} · ${esc(cat.zh)}</button>
            </div>

            <h1 class="uiux-h1" tabindex="-1" style="margin-top:12px;">${esc(term.zh)}</h1>
            <p class="uiux-lead uiux-muted" style="margin-top:8px;">${esc(term.en)}</p>

            <div class="uiux-detail-summary">${esc(term.summary)}</div>
            <p class="uiux-body uiux-detail-body">${esc(term.detail)}</p>

            <div class="uiux-siblings-head">
              <span class="uiux-micro">同类术语 · ${cat.code} ${esc(cat.zh)}</span>
              <span class="uiux-micro uiux-muted">(${siblings.length})</span>
            </div>
            <div class="uiux-siblings-list">
              ${siblings.map((s) => `
                <a class="uiux-sibling-row ${s.num === term.num ? "is-current" : ""}" href="#/term/${s.id}" data-no-wipe>
                  <span><span class="uiux-mono" style="margin-right:8px;">${s.id}</span>${esc(s.zh)}</span>
                  <span class="uiux-micro" style="opacity:0.75;">${esc(s.en)}</span>
                </a>
              `).join("")}
            </div>

            <div class="uiux-prev-next">
              <a class="u-anim uiux-small" href="#/term/${prevTerm.id}" data-no-wipe>(Previous: ${prevTerm.id} ${esc(prevTerm.zh)})</a>
              <a class="u-anim uiux-small" href="#/term/${nextTerm.id}" data-no-wipe>(Next: ${nextTerm.id} ${esc(nextTerm.zh)})</a>
            </div>
          </div>
        </div>
      </section>
    `;

    // Wire buttons
    document.getElementById("ux-det-cmd").addEventListener("click", openCmdPalette);
    document.getElementById("ux-det-rand").addEventListener("click", () => {
      const r = Math.floor(Math.random() * total) + 1;
      window.location.hash = "#/term/" + String(r).padStart(3, "0");
    });
    document.getElementById("ux-cat-jump").addEventListener("click", () => {
      state.cats = [term.cat];
      state.query = "";
      state.galleryScrollY = 0;
      window.location.hash = "#/";
    });

    // Mount bespoke interactive demo for this term
    const stageEl = document.getElementById("ux-lab-stage");
    const controlsEl = document.getElementById("ux-lab-controls");
    const badgeEl = document.getElementById("ux-lab-badge");
    const builder = DEMOS[term.num];

    if (typeof builder === "function") {
      try {
        builder({
          stage: stageEl,
          controls: controlsEl,
          term: term,
          isMotionOn: isMotionOn,
          onCleanup: function (fn) {
            if (typeof fn === "function") state.cleanups.push(fn);
          },
          setBadge: function (txt) {
            if (badgeEl) badgeEl.textContent = String(txt);
          }
        });
      } catch (err) {
        stageEl.innerHTML = `<div class="demo-box">Demo Error: ${esc(err && err.message)}</div>`;
      }
    } else {
      stageEl.innerHTML = `<div class="demo-box">Interactive demo #${term.id} unavailable.</div>`;
    }

    // Keyboard ← / → term stepping when not inside an input/slider/demo control
    const onDetailKey = (e) => {
      if (cmdOpen) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (stageEl.contains(document.activeElement)) return;
      if (e.key === "ArrowLeft") window.location.hash = "#/term/" + prevTerm.id;
      if (e.key === "ArrowRight") window.location.hash = "#/term/" + nextTerm.id;
    };
    window.addEventListener("keydown", onDetailKey);
    state.cleanups.push(() => window.removeEventListener("keydown", onDetailKey));

    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------------
  // Global ⌘K / Ctrl+K Command Palette
  // ------------------------------------------------------------------------
  const cmdBackdrop = document.getElementById("uiux-cmd");
  const cmdInput = document.getElementById("uiux-cmd-input");
  const cmdList = document.getElementById("uiux-cmd-list");
  const cmdClose = document.getElementById("uiux-cmd-close");
  let cmdOpen = false;
  let cmdIdx = 0;
  let cmdMatches = DATA.terms.slice(0, 20);

  function renderCmdList() {
    const q = cmdInput.value.trim().toLowerCase();
    cmdMatches = DATA.terms
      .filter((t) => {
        if (!q) return true;
        const cat = DATA.categoryById(t.cat);
        return (
          t.id.includes(q) ||
          String(t.num) === q ||
          t.zh.toLowerCase().includes(q) ||
          t.en.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          cat.zh.toLowerCase().includes(q)
        );
      })
      .slice(0, 24);
    cmdIdx = Math.max(0, Math.min(cmdMatches.length - 1, cmdIdx));
    cmdList.innerHTML =
      cmdMatches
        .map(
          (t, i) => `
      <li class="uiux-cmd-item ${i === cmdIdx ? "is-selected" : ""}" data-id="${t.id}" role="option" aria-selected="${i === cmdIdx}">
        <span><span class="uiux-mono" style="margin-right:8px;">${t.id}</span><strong>${esc(t.zh)}</strong> <span class="uiux-muted">— ${esc(t.en)}</span></span>
        <span class="uiux-micro uiux-muted">${DATA.categoryById(t.cat).code}</span>
      </li>`
        )
        .join("") ||
      `<li class="uiux-cmd-item"><span>未找到匹配术语</span></li>`;

    cmdList.querySelectorAll("[data-id]").forEach((li) => {
      li.addEventListener("click", () => {
        closeCmdPalette();
        window.location.hash = "#/term/" + li.dataset.id;
      });
    });
  }

  function openCmdPalette() {
    if (!cmdBackdrop) return;
    cmdOpen = true;
    cmdBackdrop.classList.add("is-open");
    cmdInput.value = "";
    cmdIdx = 0;
    renderCmdList();
    cmdInput.focus();
  }

  function closeCmdPalette() {
    if (!cmdBackdrop) return;
    cmdOpen = false;
    cmdBackdrop.classList.remove("is-open");
  }

  if (cmdBackdrop) {
    cmdClose.addEventListener("click", closeCmdPalette);
    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closeCmdPalette();
    });
    cmdInput.addEventListener("input", () => {
      cmdIdx = 0;
      renderCmdList();
    });
    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCmdPalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (cmdMatches.length) { cmdIdx = (cmdIdx + 1) % cmdMatches.length; renderCmdList(); }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (cmdMatches.length) { cmdIdx = (cmdIdx - 1 + cmdMatches.length) % cmdMatches.length; renderCmdList(); }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = cmdMatches[cmdIdx];
        if (chosen) {
          closeCmdPalette();
          window.location.hash = "#/term/" + chosen.id;
        }
      }
    });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdOpen) closeCmdPalette();
        else openCmdPalette();
      }
    });
  }

  // ------------------------------------------------------------------------
  // Hash Router
  // ------------------------------------------------------------------------
  function route() {
    runCleanups();
    const h = window.location.hash || "#/";
    const m = h.match(/^#\/term\/(\d+)/);
    if (m) {
      renderTermDetail(Number(m[1]));
    } else {
      renderGallery();
    }
  }

  window.addEventListener("hashchange", route);
  route();
})();
