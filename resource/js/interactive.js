/* ==========================================================================
   Y.Liang Chen — Stepped Raster Interactivity Engine
   Inspired by RASTER/27 micro-interactions; keeps original page layouts intact.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_WIPE = "ychen.wipe";
  const WIPE_SHADES = ["#171717", "#262626", "#1d1d1d", "#2f2f2f"];
  const RES_LABELS = ["Original", "64 × 64", "32 × 32", "16 × 16", "8 × 8"];
  const RES_GRID_MAX = [0, 64, 32, 16, 8];

  const prefersReduce =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: fine)").matches;

  let motionOn = !prefersReduce;
  document.documentElement.classList.toggle("motion-on", motionOn);

  // Shared rAF scheduler (pauses when tab is hidden)
  const motion = (function () {
    const subs = new Set();
    let rafId = 0;

    function tick(now) {
      rafId = 0;
      if (document.visibilityState === "hidden" || subs.size === 0) return;
      for (const fn of Array.from(subs)) {
        try {
          fn(now);
        } catch (_) {
          subs.delete(fn);
        }
      }
      if (subs.size > 0 && document.visibilityState !== "hidden") {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function ensure() {
      if (!rafId && subs.size > 0 && document.visibilityState !== "hidden") {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        ensure();
      }
    });

    return {
      add(fn) {
        subs.add(fn);
        ensure();
      },
      remove(fn) {
        subs.delete(fn);
        if (subs.size === 0 && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };
  })();

  // Seeded deterministic PRNG for crisp pixel assemble sequences
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Ensure shared overlay elements exist once
  function createOverlay(tag, id, cls) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement(tag);
      el.id = id;
      if (cls) el.className = cls;
      document.body.appendChild(el);
    }
    return el;
  }

  let wipeCanvas = null;
  let tipEl = null;
  let topBtn = null;
  let wipeActive = false;

  // ------------------------------------------------------------------------
  // 1. Diagonal Pixel Wipe (cross-page & bfcache-safe)
  // ------------------------------------------------------------------------
  function setupWipeCanvas() {
    wipeCanvas = createOverlay("canvas", "yc-wipe-canvas");
    wipeCanvas.setAttribute("aria-hidden", "true");
  }

  function runWipe(mode, onComplete) {
    if (!motionOn || !wipeCanvas) {
      if (onComplete) onComplete();
      return;
    }
    const ctx = wipeCanvas.getContext("2d");
    if (!ctx) {
      if (onComplete) onComplete();
      return;
    }
    if (wipeActive && mode === "in") return;

    wipeActive = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    wipeCanvas.width = Math.round(w * dpr);
    wipeCanvas.height = Math.round(h * dpr);
    wipeCanvas.classList.add("is-active");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cell = w >= 768 ? 44 : 30;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const maxDiag = cols + rows - 2 || 1;
    const duration = 210;
    const start = performance.now();

    function draw(now) {
      const elapsed = now - start;
      const prog = Math.min(1, Math.max(0, elapsed / duration));
      const limit = prog * (maxDiag + 1);
      ctx.clearRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const visible = mode === "in" ? c + r <= limit : c + r > limit;
          if (visible) {
            ctx.fillStyle = WIPE_SHADES[(c + r) % WIPE_SHADES.length];
            ctx.fillRect(c * cell, r * cell, cell + 0.5, cell + 0.5);
          }
        }
      }

      if (prog >= 1) {
        motion.remove(draw);
        if (mode === "out") {
          wipeCanvas.classList.remove("is-active");
          wipeActive = false;
        }
        if (onComplete) onComplete();
      }
    }

    draw(start);
    motion.add(draw);
  }

  function initPageWipe() {
    setupWipeCanvas();

    try {
      if (window.sessionStorage.getItem(STORAGE_WIPE) === "1") {
        window.sessionStorage.removeItem(STORAGE_WIPE);
        runWipe("out");
      }
    } catch (_) {
      /* ignore sessionStorage failures */
    }

    window.addEventListener("pageshow", function (e) {
      if (e.persisted && wipeCanvas) {
        wipeActive = false;
        wipeCanvas.classList.remove("is-active");
      }
    });

    document.addEventListener("click", function (e) {
      if (!motionOn || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const link = e.target.closest("a[href]");
      if (!link) return;
      if (
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.hasAttribute("data-no-wipe")
      ) {
        return;
      }

      const rawHref = link.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch (_) {
        return;
      }

      if (dest.origin !== window.location.origin) return;
      if (
        dest.pathname === window.location.pathname &&
        dest.search === window.location.search
      ) {
        return;
      }

      e.preventDefault();
      try {
        window.sessionStorage.setItem(STORAGE_WIPE, "1");
      } catch (_) {
        /* ignore */
      }
      runWipe("in", function () {
        window.location.href = dest.href;
      });
    });
  }

  // ------------------------------------------------------------------------
  // 2. Shared Crisp Floating Tooltip (#yc-tip)
  // ------------------------------------------------------------------------
  let tipTimer = 0;
  let activeTipTarget = null;

  function positionTip(rect) {
    if (!tipEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    tipEl.classList.add("is-visible");
    const tw = tipEl.offsetWidth;
    const th = tipEl.offsetHeight;
    let left = rect.right + 8;
    let top = rect.top - th - 8;
    if (left + tw > vw - 8) left = Math.max(8, rect.left - tw - 8);
    if (top < 8) top = Math.min(vh - th - 8, rect.bottom + 8);
    tipEl.style.left = Math.round(left) + "px";
    tipEl.style.top = Math.round(top) + "px";
  }

  function showTip(target, text, immediate) {
    if (!tipEl || !text || !target) return;
    window.clearTimeout(tipTimer);
    const run = function () {
      tipEl.textContent = text;
      positionTip(target.getBoundingClientRect());
    };
    if (immediate) run();
    else tipTimer = window.setTimeout(run, 120);
  }

  function hideTip() {
    window.clearTimeout(tipTimer);
    activeTipTarget = null;
    if (tipEl) tipEl.classList.remove("is-visible");
  }

  function initTooltips() {
    tipEl = createOverlay("div", "yc-tip");
    tipEl.setAttribute("role", "tooltip");

    document.addEventListener("pointerover", function (e) {
      if (!finePointer) return;
      const target =
        e.target && e.target.closest ? e.target.closest("[data-tip]") : null;
      if (!target) {
        if (activeTipTarget) hideTip();
        return;
      }
      if (target !== activeTipTarget) {
        activeTipTarget = target;
        showTip(target, target.getAttribute("data-tip"), false);
      }
    });

    document.addEventListener("pointerout", function (e) {
      if (!activeTipTarget) return;
      if (!e.relatedTarget || !activeTipTarget.contains(e.relatedTarget)) {
        hideTip();
      }
    });

    document.addEventListener("focusin", function (e) {
      const target =
        e.target && e.target.closest ? e.target.closest("[data-tip]") : null;
      if (!target) return;
      try {
        if (target.matches(":focus-visible")) {
          activeTipTarget = target;
          showTip(target, target.getAttribute("data-tip"), true);
        }
      } catch (_) {
        /* ignore */
      }
    });

    document.addEventListener("focusout", hideTip);
    window.addEventListener("scroll", hideTip, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") hideTip();
    });
  }

  // ------------------------------------------------------------------------
  // 4. Stepped Header Micro-Interactions, Corner Buttons & Underlines
  // ------------------------------------------------------------------------
  function initChrome() {
    // Stepped underlines on non-active nav links, footer links, & prose links
    document
      .querySelectorAll(
        "#headerbox .headerelement:not(.active) a, footer #contact a, .text a"
      )
      .forEach((a) => {
        a.classList.add("u-anim");
      });

    // Contact tooltip hint on About footer
    document.querySelectorAll("footer #contact a[href^='mailto:']").forEach((a) => {
      if (!a.hasAttribute("data-tip")) {
        a.setAttribute("data-tip", "Send email");
      }
    });

    // Logo micro-jitter on hover (fine pointer + motionOn)
    const brandLeft = document.getElementById("headerbox_left");
    const logoImg = document.querySelector("#n_logo .logo-img");
    if (finePointer && brandLeft && logoImg) {
      const offsets = [
        [2, -1],
        [-2, 1],
        [1, 1],
        [0, 0]
      ];
      let jTimer = 0;
      brandLeft.addEventListener("mouseenter", function () {
        if (!motionOn) return;
        window.clearInterval(jTimer);
        let step = 0;
        const apply = function () {
          const pair = offsets[step];
          logoImg.style.transform = pair
            ? "translate(" + pair[0] + "px, " + pair[1] + "px)"
            : "";
          step++;
          if (step >= offsets.length) {
            window.clearInterval(jTimer);
            logoImg.style.transform = "";
          }
        };
        apply();
        jTimer = window.setInterval(apply, 55);
      });
      brandLeft.addEventListener("mouseleave", function () {
        window.clearInterval(jTimer);
        logoImg.style.transform = "";
      });
    }

    // Bottom-right Top Button
    topBtn = createOverlay("button", "yc-top-btn", "yc-corner-btn yc-top-btn");
    topBtn.type = "button";
    topBtn.textContent = "(Top)";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: motionOn ? "smooth" : "auto" });
      topBtn.blur();
    });

    const syncTopBtn = function () {
      topBtn.classList.toggle("is-visible", window.scrollY >= 360);
    };
    window.addEventListener("scroll", syncTopBtn, { passive: true });
    syncTopBtn();
  }

  // ------------------------------------------------------------------------
  // 5. Stepped Scroll-Reveal Observer
  // ------------------------------------------------------------------------
  let blockRevealIO = null;

  function observeReveals(root) {
    const scope = root || document;
    const blocks = Array.from(scope.querySelectorAll("[data-yc-reveal]"));
    if (blocks.length === 0) return;

    if (!motionOn || typeof IntersectionObserver !== "function") {
      blocks.forEach((el) => {
        el.classList.remove("yc-reveal-pending");
        el.classList.add("yc-reveal-shown");
      });
      return;
    }

    if (blockRevealIO) {
      blocks.forEach((el) => blockRevealIO.unobserve(el));
    } else {
      blockRevealIO = new IntersectionObserver(
        function (entries) {
          let batch = 0;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target;
            const delay = Math.min(batch, 6) * 40;
            batch++;
            window.setTimeout(function () {
              target.classList.remove("yc-reveal-pending");
              target.classList.add("yc-reveal-shown");
            }, delay);
            blockRevealIO.unobserve(target);
          }
        },
        { threshold: 0.08 }
      );
    }

    blocks.forEach((el) => {
      el.classList.remove("yc-reveal-shown");
      el.classList.add("yc-reveal-pending");
      blockRevealIO.observe(el);
    });
  }

  function autoMarkReveals() {
    // Exhibition detail media & typography blocks
    document
      .querySelectorAll(
        ".exhibitions .work-detail-img, .exhibitions .video-responsive, .block1 .text h3, .block1 .text p, footer #contact"
      )
      .forEach((el) => {
        if (!el.closest("#myHead") && el.id !== "myHead") {
          el.setAttribute("data-yc-reveal", "");
        }
      });
    observeReveals(document);
  }

  // ------------------------------------------------------------------------
  // 6. Shared Lightbox + RASTER Resolution Scrubber
  // ------------------------------------------------------------------------
  const lb = {
    el: null,
    items: [],
    idx: 0,
    resIdx: 0,
    dark: false,
    onChange: null,
    lastTrigger: null,
    loadedImg: null,
    prevGridSize: 0,
    sweepAnimId: 0
  };

  function buildLightbox() {
    if (lb.el) return lb.el;
    const wrap = document.createElement("div");
    wrap.className = "yc-lightbox";
    wrap.id = "yc-lightbox";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "Image inspector");

    wrap.innerHTML = `
      <div class="yc-lb-top">
        <div class="yc-lb-meta">
          <span id="yc-lb-counter">01 / 01</span>
          <span class="yc-lb-caption" id="yc-lb-caption"></span>
        </div>
        <div class="yc-lb-actions">
          <button type="button" class="yc-lb-btn" id="yc-lb-invert" aria-pressed="false">(Invert)</button>
          <button type="button" class="yc-lb-btn" id="yc-lb-close">(Close)</button>
        </div>
      </div>
      <div class="yc-lb-stage" id="yc-lb-stage">
        <img class="yc-lb-img" id="yc-lb-img" alt="">
        <canvas class="yc-lb-canvas" id="yc-lb-canvas" aria-hidden="true"></canvas>
      </div>
      <div class="yc-lb-bottom">
        <div class="yc-lb-nav">
          <button type="button" class="yc-lb-btn" id="yc-lb-prev">PREV</button>
          <button type="button" class="yc-lb-btn" id="yc-lb-next">NEXT</button>
        </div>
        <div class="yc-lb-scrubber">
          <label for="yc-lb-res">Resolution</label>
          <input type="range" id="yc-lb-res" min="0" max="4" step="1" value="0" aria-valuetext="Original">
          <output class="yc-lb-res-out" id="yc-lb-res-out" for="yc-lb-res">Original</output>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    lb.el = wrap;

    const closeBtn = wrap.querySelector("#yc-lb-close");
    const invertBtn = wrap.querySelector("#yc-lb-invert");
    const prevBtn = wrap.querySelector("#yc-lb-prev");
    const nextBtn = wrap.querySelector("#yc-lb-next");
    const resInput = wrap.querySelector("#yc-lb-res");
    const stage = wrap.querySelector("#yc-lb-stage");

    closeBtn.addEventListener("click", closeLightbox);
    invertBtn.addEventListener("click", function () {
      lb.dark = !lb.dark;
      wrap.classList.toggle("is-dark", lb.dark);
      invertBtn.setAttribute("aria-pressed", lb.dark ? "true" : "false");
    });

    prevBtn.addEventListener("click", function () {
      stepLightbox(-1);
    });
    nextBtn.addEventListener("click", function () {
      stepLightbox(1);
    });

    stage.addEventListener("click", function (e) {
      if (e.target === stage) closeLightbox();
    });

    resInput.addEventListener("input", function () {
      const nextRes = Number(resInput.value) || 0;
      const prevMax = RES_GRID_MAX[lb.resIdx] || 0;
      lb.resIdx = nextRes;
      updateLightboxResolution(prevMax);
    });

    wrap.addEventListener("keydown", function (e) {
      if (!wrap.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "i" || e.key === "I") {
        invertBtn.click();
      } else if (e.key === "Tab") {
        const focusables = Array.from(
          wrap.querySelectorAll("button:not([hidden]), input:not([disabled])")
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    return wrap;
  }

  function renderRasterCanvas(img, maxCells, prevMaxCells) {
    const stage = lb.el.querySelector("#yc-lb-stage");
    const canvas = lb.el.querySelector("#yc-lb-canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx || !img.naturalWidth || !img.naturalHeight) return;

    const stageRect = stage.getBoundingClientRect();
    const availW = Math.max(240, stageRect.width);
    const availH = Math.max(200, stageRect.height);
    const ratio = img.naturalWidth / img.naturalHeight;
    let cssW = availW;
    let cssH = cssW / ratio;
    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * ratio;
    }
    cssW = Math.round(cssW);
    cssH = Math.round(cssH);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cols = ratio >= 1 ? maxCells : Math.max(4, Math.round(maxCells * ratio));
    const rows = ratio >= 1 ? Math.max(4, Math.round(maxCells / ratio)) : maxCells;

    const sampleNew = document.createElement("canvas");
    sampleNew.width = cols;
    sampleNew.height = rows;
    const sCtxNew = sampleNew.getContext("2d");
    sCtxNew.imageSmoothingEnabled = true;
    sCtxNew.drawImage(img, 0, 0, cols, rows);

    let sampleOld = null;
    if (motionOn && prevMaxCells && prevMaxCells !== maxCells) {
      const oCols =
        ratio >= 1
          ? prevMaxCells
          : Math.max(4, Math.round(prevMaxCells * ratio));
      const oRows =
        ratio >= 1
          ? Math.max(4, Math.round(prevMaxCells / ratio))
          : prevMaxCells;
      sampleOld = document.createElement("canvas");
      sampleOld.width = oCols;
      sampleOld.height = oRows;
      const sCtxOld = sampleOld.getContext("2d");
      sCtxOld.imageSmoothingEnabled = true;
      sCtxOld.drawImage(img, 0, 0, oCols, oRows);
    } else if (motionOn && !prevMaxCells) {
      sampleOld = img;
    }

    if (lb.sweepAnimId) {
      motion.remove(lb.sweepAnimId);
      lb.sweepAnimId = 0;
    }

    if (!sampleOld || !motionOn) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sampleNew, 0, 0, cssW, cssH);
      return;
    }

    // Stepped diagonal raster sweep between resolutions (inspired by RASTER/27)
    const start = performance.now();
    const cellW = cssW / cols;
    const cellH = cssH / rows;
    const maxDiag = cols + rows - 2 || 1;

    const drawSweep = function (now) {
      const prog = Math.min(1, (now - start) / 210);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sampleOld, 0, 0, cssW, cssH);

      const limit = prog * (maxDiag + 1);
      ctx.save();
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (c + r <= limit) {
            ctx.rect(
              Math.floor(c * cellW),
              Math.floor(r * cellH),
              Math.ceil(cellW),
              Math.ceil(cellH)
            );
          }
        }
      }
      ctx.clip();
      ctx.drawImage(sampleNew, 0, 0, cssW, cssH);
      ctx.restore();

      if (prog >= 1) {
        motion.remove(drawSweep);
        lb.sweepAnimId = 0;
      }
    };

    lb.sweepAnimId = drawSweep;
    drawSweep(start);
    motion.add(drawSweep);
  }

  function updateLightboxResolution(prevMax) {
    const stage = lb.el.querySelector("#yc-lb-stage");
    const out = lb.el.querySelector("#yc-lb-res-out");
    const resInput = lb.el.querySelector("#yc-lb-res");
    const label = RES_LABELS[lb.resIdx] || "Original";
    const gridMax = RES_GRID_MAX[lb.resIdx] || 0;

    out.textContent = label;
    resInput.setAttribute("aria-valuetext", label);

    if (gridMax === 0) {
      stage.classList.remove("is-raster");
      return;
    }

    stage.classList.add("is-raster");
    const img = lb.el.querySelector("#yc-lb-img");
    if (img.complete && img.naturalWidth > 0) {
      renderRasterCanvas(img, gridMax, prevMax);
    } else {
      img.addEventListener(
        "load",
        function () {
          if (RES_GRID_MAX[lb.resIdx] === gridMax) {
            renderRasterCanvas(img, gridMax, prevMax);
          }
        },
        { once: true }
      );
    }
  }

  function showLightboxItem(idx) {
    if (!lb.items.length) return;
    const total = lb.items.length;
    lb.idx = ((idx % total) + total) % total;
    const item = lb.items[lb.idx];

    const counter = lb.el.querySelector("#yc-lb-counter");
    const caption = lb.el.querySelector("#yc-lb-caption");
    const img = lb.el.querySelector("#yc-lb-img");
    const stage = lb.el.querySelector("#yc-lb-stage");
    const prevBtn = lb.el.querySelector("#yc-lb-prev");
    const nextBtn = lb.el.querySelector("#yc-lb-next");

    counter.textContent =
      String(lb.idx + 1).padStart(2, "0") +
      " / " +
      String(total).padStart(2, "0");
    caption.textContent = item.caption || item.alt || "";
    prevBtn.hidden = total <= 1;
    nextBtn.hidden = total <= 1;

    if (motionOn) {
      stage.classList.remove("is-stepping");
      void stage.offsetWidth;
      stage.classList.add("is-stepping");
    }

    img.src = item.src;
    img.alt = item.alt || "";
    updateLightboxResolution(0);

    if (typeof lb.onChange === "function") {
      lb.onChange(lb.idx);
    }
  }

  function stepLightbox(delta) {
    showLightboxItem(lb.idx + delta);
  }

  function openLightbox(items, startIdx, opts) {
    if (!Array.isArray(items) || items.length === 0) return;
    buildLightbox();
    lb.lastTrigger = document.activeElement;
    lb.items = items;
    lb.onChange = opts && opts.onChange ? opts.onChange : null;
    lb.resIdx = 0;
    const resInput = lb.el.querySelector("#yc-lb-res");
    if (resInput) resInput.value = "0";

    lb.el.classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
    showLightboxItem(startIdx || 0);
    lb.el.querySelector("#yc-lb-close").focus();
  }

  function closeLightbox() {
    if (!lb.el) return;
    if (lb.sweepAnimId) {
      motion.remove(lb.sweepAnimId);
      lb.sweepAnimId = 0;
    }
    lb.el.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    if (lb.lastTrigger && typeof lb.lastTrigger.focus === "function") {
      lb.lastTrigger.focus();
    }
  }

  function initWorkDetailLightboxes() {
    const imgs = Array.from(document.querySelectorAll("img.work-detail-img"));
    if (imgs.length === 0) return;
    const items = imgs.map((img) => ({
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      caption: img.getAttribute("alt") || ""
    }));
    imgs.forEach((img, idx) => {
      if (!img.hasAttribute("data-tip")) {
        img.setAttribute("data-tip", "Click to inspect");
      }
      img.setAttribute("tabindex", "0");
      img.addEventListener("click", function () {
        openLightbox(items, idx);
      });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(items, idx);
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // 7. About Page Interactive Pixel Portrait Canvas
  // ------------------------------------------------------------------------
  function initAboutPortrait() {
    const img = document.getElementById("myHead");
    if (!img || !document.body.classList.contains("about-page")) return;

    function mount() {
      if (img.dataset.ycMounted === "1") return;
      img.dataset.ycMounted = "1";

      const wrap = document.createElement("div");
      wrap.className = "yc-portrait-wrap";
      wrap.setAttribute("data-tip", "Hover: reveal pixels");
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      img.style.opacity = "0";

      const canvas = document.createElement("canvas");
      canvas.className = "yc-portrait-canvas";
      canvas.setAttribute("aria-hidden", "true");
      wrap.appendChild(canvas);

      const COLS = 56;
      const ROWS = Math.max(
        24,
        Math.round(COLS * (img.naturalHeight / Math.max(1, img.naturalWidth)))
      );
      const rng = makeRng(20261208);
      const ranks = [];
      for (let i = 0; i < COLS * ROWS; i++) ranks.push(i);
      for (let i = ranks.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = ranks[i];
        ranks[i] = ranks[j];
        ranks[j] = tmp;
      }
      const orderRank = new Int16Array(COLS * ROWS);
      ranks.forEach((pos, idx) => {
        orderRank[pos] = idx;
      });

      let assembled = !motionOn;
      let assembleStart = 0;
      let animRunning = false;
      let cssW = 0;
      let cssH = 0;
      let pointerX = -9999;
      let pointerY = -9999;

      // Offscreen sampled grid (used for 4-tone raster + cursor probe)
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = COLS;
      sampleCanvas.height = ROWS;
      const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
      let cellColors = null;
      let toneColors = null;

      function extractGridColors() {
        if (!sCtx || !img.naturalWidth) return;
        sCtx.drawImage(img, 0, 0, COLS, ROWS);
        try {
          const data = sCtx.getImageData(0, 0, COLS, ROWS).data;
          cellColors = new Array(COLS * ROWS);
          toneColors = new Array(COLS * ROWS);
          const tones = ["#171717", "#5a5a5a", "#b0b0b0", "#f4f4f4"];
          for (let i = 0; i < COLS * ROWS; i++) {
            const r = data[i * 4];
            const g = data[i * 4 + 1];
            const b = data[i * 4 + 2];
            cellColors[i] = "rgb(" + r + "," + g + "," + b + ")";
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const ti = lum < 64 ? 0 : lum < 128 ? 1 : lum < 192 ? 2 : 3;
            toneColors[i] = tones[ti];
          }
        } catch (_) {
          cellColors = null;
          toneColors = null;
        }
      }

      function sizeCanvas() {
        const rect = img.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        cssW = rect.width;
        cssH = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return true;
      }

      function draw(now) {
        const ctx = canvas.getContext("2d");
        if (!ctx || cssW <= 0 || cssH <= 0) {
          animRunning = false;
          motion.remove(draw);
          return;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, cssW, cssH);
        const cellW = cssW / COLS;
        const cellH = cssH / ROWS;

        let assembleLimit = COLS * ROWS;
        if (!assembled) {
          const p = Math.min(1, Math.max(0, (now - assembleStart) / 620));
          assembleLimit = Math.floor(p * COLS * ROWS);
          if (p >= 1) assembled = true;
        }

        const radius = Math.max(60, cssW * 0.14);
        const hasPointer = pointerX > -5000 && motionOn;

        if (!cellColors) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(sampleCanvas, 0, 0, cssW, cssH);
          if (assembled && !hasPointer) {
            animRunning = false;
            motion.remove(draw);
          }
          return;
        }

        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const idx = y * COLS + x;
            const visible = assembled || orderRank[idx] < assembleLimit;

            if (!assembled && !visible) {
              ctx.fillStyle = "#f2f2f2";
              ctx.fillRect(
                Math.floor(x * cellW),
                Math.floor(y * cellH),
                Math.ceil(cellW),
                Math.ceil(cellH)
              );
              continue;
            }

            let fill = toneColors[idx];
            if (hasPointer) {
              const cx = (x + 0.5) * cellW;
              const cy = (y + 0.5) * cellH;
              const dist = Math.hypot(cx - pointerX, cy - pointerY);
              if (dist < radius) {
                fill = cellColors[idx];
              }
            }
            ctx.fillStyle = fill;
            ctx.fillRect(
              Math.floor(x * cellW),
              Math.floor(y * cellH),
              Math.ceil(cellW),
              Math.ceil(cellH)
            );
          }
        }

        if (assembled && !hasPointer) {
          animRunning = false;
          motion.remove(draw);
        }
      }

      function kick() {
        if (!animRunning) {
          animRunning = true;
          motion.add(draw);
        }
      }

      extractGridColors();
      sizeCanvas();

      const io = new IntersectionObserver(
        function (entries) {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              io.disconnect();
              sizeCanvas();
              if (!motionOn) {
                assembled = true;
                draw(performance.now());
              } else {
                assembled = false;
                assembleStart = performance.now();
                kick();
              }
            }
          }
        },
        { threshold: 0.25 }
      );
      io.observe(wrap);

      if (typeof ResizeObserver === "function") {
        let rt = 0;
        const ro = new ResizeObserver(function () {
          window.clearTimeout(rt);
          rt = window.setTimeout(function () {
            if (sizeCanvas()) draw(performance.now());
          }, 120);
        });
        ro.observe(img);
      }

      if (finePointer) {
        wrap.addEventListener(
          "pointermove",
          function (e) {
            if (!motionOn) return;
            const r = canvas.getBoundingClientRect();
            pointerX = e.clientX - r.left;
            pointerY = e.clientY - r.top;
            kick();
          },
          { passive: true }
        );
        wrap.addEventListener("pointerleave", function () {
          pointerX = -9999;
          pointerY = -9999;
          draw(performance.now());
        });
      }
    }

    if (img.complete && img.naturalWidth > 0) {
      mount();
    } else {
      img.addEventListener("load", mount, { once: true });
    }
  }

  // ------------------------------------------------------------------------
  // Bootstrap & Public API
  // ------------------------------------------------------------------------
  function initAll() {
    initPageWipe();
    initTooltips();
    initChrome();
    autoMarkReveals();
    initWorkDetailLightboxes();
    initAboutPortrait();
  }

  window.YChenInteractive = {
    isMotionOn: function () {
      return motionOn;
    },
    observeReveals: observeReveals,
    openLightbox: openLightbox,
    closeLightbox: closeLightbox,
    isLightboxOpen: function () {
      return Boolean(lb.el && lb.el.classList.contains("is-open"));
    },
    showTip: showTip,
    hideTip: hideTip
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
