/* ==========================================================================
   UI/UX Interactive Demos Part 1: Terms 001–030
   Cat 1: 操作手感与交互精度 (1–16) | Cat 2: 响应速度与动效 (17–30)
   ========================================================================== */
(function () {
  "use strict";
  const D = (window.UIUX_DEMOS = window.UIUX_DEMOS || {});

  function setupCanvas(canvas, h) {
    const cssW = Math.max(260, canvas.clientWidth || 420);
    const cssH = h || 210;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = cssH + "px";
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w: cssW, h: cssH };
  }

  // 1. 触摸容差 Touch Slop
  D[1] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d1-cv"></canvas>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>容差半径 Slop</span><input type="range" id="d1-r" min="0" max="40" value="12"><strong class="uiux-mono" id="d1-rv">12px</strong></div>
      <div class="demo-row"><span class="demo-stat">位移 <strong id="d1-dist">0px</strong></span><span class="demo-stat">判定 <strong id="d1-res">等待操作</strong></span></div>`;
    const cv = ctx.stage.querySelector("#d1-cv");
    const sl = ctx.controls.querySelector("#d1-r");
    const rv = ctx.controls.querySelector("#d1-rv");
    const distEl = ctx.controls.querySelector("#d1-dist");
    const resEl = ctx.controls.querySelector("#d1-res");
    let slop = 12, down = false, sx = 0, sy = 0, cx = 0, cy = 0, mode = "IDLE";

    function draw() {
      const { g, w, h } = setupCanvas(cv, 210);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#ececec";
      for (let x = 20; x < w; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 20; y < h; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      if (mode === "IDLE") {
        g.fillStyle = "#666"; g.font = "12px monospace"; g.textAlign = "center";
        g.fillText("按住并移动指针测试点击 / 拖动判定", w / 2, h / 2);
        return;
      }
      g.strokeStyle = "#171717"; g.setLineDash([4, 3]); g.beginPath(); g.arc(sx, sy, slop, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "#171717"; g.beginPath(); g.moveTo(sx, sy); g.lineTo(cx, cy); g.stroke();
      g.fillStyle = "#171717"; g.fillRect(sx - 3, sy - 3, 6, 6);
      g.fillStyle = mode === "DRAG" ? "#171717" : "#777";
      g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill();
    }

    sl.addEventListener("input", () => { slop = Number(sl.value); rv.textContent = slop + "px"; draw(); });
    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      sx = cx = e.clientX - r.left; sy = cy = e.clientY - r.top;
      down = true; mode = "PRESS"; distEl.textContent = "0px"; resEl.textContent = "TAP 候选"; ctx.setBadge("TAP 候选");
      cv.setPointerCapture(e.pointerId); draw();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!down) return;
      const r = cv.getBoundingClientRect();
      cx = e.clientX - r.left; cy = e.clientY - r.top;
      const d = Math.hypot(cx - sx, cy - sy);
      distEl.textContent = Math.round(d) + "px";
      if (d > slop) { mode = "DRAG"; resEl.textContent = "DRAG 拖动"; ctx.setBadge("DRAG"); }
      else if (mode !== "DRAG") { resEl.textContent = "TAP 候选"; }
      draw();
    });
    cv.addEventListener("pointerup", () => {
      if (!down) return; down = false;
      if (mode !== "DRAG") { mode = "TAP"; resEl.textContent = "确认为 TAP 点击"; ctx.setBadge("TAP"); }
      else { resEl.textContent = "确认为 DRAG 拖动"; }
      draw();
    });
    draw();
  };

  // 2. 滞回机制 Hysteresis
  D[2] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-between">
        <span class="uiux-micro">当前状态</span>
        <span class="demo-tag" id="d2-state">OFF</span>
        <span class="demo-stat">切换次数 <strong id="d2-flips">0</strong></span>
      </div>
      <div style="position:relative;height:46px;border:1px solid #171717;background:#fafafa;overflow:hidden;">
        <div id="d2-band" style="position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,#e5e5e5,#e5e5e5 4px,#fff 4px,#fff 8px);border-left:1px dashed #171717;border-right:1px dashed #171717;"></div>
        <div id="d2-needle" style="position:absolute;top:0;bottom:0;width:3px;background:#171717;left:50%;"></div>
      </div>
      <div class="demo-slider-row"><span>输入值</span><input type="range" id="d2-val" min="0" max="100" value="50"><strong class="uiux-mono" id="d2-vv">50</strong></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>滞回带宽</span><input type="range" id="d2-gap" min="0" max="30" value="16"><strong class="uiux-mono" id="d2-gv">16</strong></div>
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d2-jit" aria-pressed="true">模拟信号抖动 (±4): 开</button>
        <button type="button" class="demo-btn" id="d2-rst">重置计数</button>
      </div>`;
    let base = 50, gap = 16, jitter = true, on = false, flips = 0;
    const band = ctx.stage.querySelector("#d2-band");
    const needle = ctx.stage.querySelector("#d2-needle");
    const stEl = ctx.stage.querySelector("#d2-state");
    const flEl = ctx.stage.querySelector("#d2-flips");
    const valSl = ctx.stage.querySelector("#d2-val");
    const vv = ctx.stage.querySelector("#d2-vv");
    const gapSl = ctx.controls.querySelector("#d2-gap");
    const gv = ctx.controls.querySelector("#d2-gv");
    const jitBtn = ctx.controls.querySelector("#d2-jit");

    function updateBand() {
      const lo = 50 - gap / 2, hi = 50 + gap / 2;
      band.style.left = lo + "%"; band.style.width = Math.max(1, hi - lo) + "%";
    }
    function sample(v) {
      const lo = 50 - gap / 2, hi = 50 + gap / 2;
      const next = on ? v >= lo : v >= hi;
      if (next !== on) { on = next; flips++; flEl.textContent = String(flips); }
      needle.style.left = Math.max(0, Math.min(100, v)) + "%";
      stEl.textContent = on ? "ON" : "OFF";
      stEl.classList.toggle("is-inv", on);
      ctx.setBadge(on ? "ON" : "OFF");
    }
    valSl.addEventListener("input", () => { base = Number(valSl.value); vv.textContent = String(base); sample(base); });
    gapSl.addEventListener("input", () => { gap = Number(gapSl.value); gv.textContent = String(gap); updateBand(); });
    jitBtn.addEventListener("click", () => {
      jitter = !jitter; jitBtn.setAttribute("aria-pressed", String(jitter));
      jitBtn.textContent = "模拟信号抖动 (±4): " + (jitter ? "开" : "关");
    });
    ctx.controls.querySelector("#d2-rst").addEventListener("click", () => { flips = 0; flEl.textContent = "0"; });
    updateBand();
    const timer = window.setInterval(() => {
      if (!jitter) return;
      sample(base + (Math.random() - 0.5) * 8);
    }, 90);
    ctx.onCleanup(() => window.clearInterval(timer));
  };

  // 3. 输入缓冲 Input Buffering
  D[3] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-between"><span class="uiux-micro">动作冷却进度</span><span class="demo-tag" id="d3-st">就绪</span></div>
      <div style="position:relative;height:28px;border:1px solid #171717;background:#fff;">
        <div id="d3-win" style="position:absolute;right:0;top:0;bottom:0;width:25%;background:#e5e5e5;border-left:1px dashed #171717;"></div>
        <div id="d3-bar" style="position:relative;height:100%;width:100%;background:#171717;"></div>
      </div>
      <div class="demo-row" style="justify-content:center;padding:12px 0;">
        <button type="button" class="demo-btn is-primary" id="d3-act" style="min-width:160px;height:44px;">触发动作 (Space / Click)</button>
      </div>
      <div class="demo-row"><span class="demo-stat">成功执行 <strong id="d3-ok">0</strong></span><span class="demo-stat">缓冲命中 <strong id="d3-buf">0</strong></span><span class="demo-stat">被吞输入 <strong id="d3-drop">0</strong></span></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d3-tog" aria-pressed="true">输入缓冲 (250ms): 开</button></div>`;
    let bufOn = true, cooling = false, startT = 0, buffered = false, ok = 0, bufHit = 0, dropped = 0;
    const CD = 1000, WIN = 250;
    const bar = ctx.stage.querySelector("#d3-bar");
    const win = ctx.stage.querySelector("#d3-win");
    const st = ctx.stage.querySelector("#d3-st");
    const okEl = ctx.stage.querySelector("#d3-ok");
    const bufEl = ctx.stage.querySelector("#d3-buf");
    const drEl = ctx.stage.querySelector("#d3-drop");
    const tog = ctx.controls.querySelector("#d3-tog");

    function fire(fromBuf) {
      cooling = true; buffered = false; startT = performance.now();
      ok++; if (fromBuf) bufHit++;
      okEl.textContent = String(ok); bufEl.textContent = String(bufHit);
      st.textContent = fromBuf ? "缓冲自动触发!" : "执行中"; st.classList.add("is-inv");
      ctx.setBadge(fromBuf ? "BUFFERED" : "ACTIVE");
    }
    function press() {
      if (!cooling) { fire(false); return; }
      const rem = CD - (performance.now() - startT);
      if (bufOn && rem <= WIN) { buffered = true; st.textContent = "已缓存 · 即将执行"; }
      else { dropped++; drEl.textContent = String(dropped); st.textContent = "冷却中 · 输入被吞"; }
    }
    ctx.stage.querySelector("#d3-act").addEventListener("click", press);
    const onKey = (e) => { if (e.code === "Space" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); press(); } };
    window.addEventListener("keydown", onKey);
    tog.addEventListener("click", () => {
      bufOn = !bufOn; tog.setAttribute("aria-pressed", String(bufOn));
      tog.textContent = "输入缓冲 (250ms): " + (bufOn ? "开" : "关");
      win.style.opacity = bufOn ? "1" : "0.1";
    });
    let raf = 0;
    function tick(now) {
      if (cooling) {
        const p = Math.min(1, (now - startT) / CD);
        bar.style.width = (p * 100) + "%";
        if (p >= 1) {
          cooling = false;
          if (buffered) fire(true);
          else { st.textContent = "就绪"; st.classList.remove("is-inv"); ctx.setBadge("READY"); }
        }
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); });
  };

  // 4. 手势消歧 Gesture Disambiguation
  D[4] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d4-pad" class="demo-box" style="height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;touch-action:none;user-select:none;position:relative;">
        <div id="d4-ring" style="width:44px;height:44px;border:2px solid #171717;display:flex;align-items:center;justify-content:center;font-weight:700;font-family:var(--ux-mono);">?</div>
        <span class="uiux-small" id="d4-txt">在此单击 / 双击 / 长按(500ms) / 滑动</span>
      </div>
      <div class="demo-log" id="d4-log">等待手势输入...</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">长按阈值 <strong>500ms</strong></span><span class="demo-stat">双击窗口 <strong>260ms</strong></span><span class="demo-stat">滑动阈值 <strong>28px</strong></span></div>`;
    const pad = ctx.stage.querySelector("#d4-pad");
    const ring = ctx.stage.querySelector("#d4-ring");
    const txt = ctx.stage.querySelector("#d4-txt");
    const logEl = ctx.stage.querySelector("#d4-log");
    let sx = 0, sy = 0, down = false, lpT = 0, tapT = 0, tapCount = 0, resolved = false;
    const logs = [];
    function emit(name) {
      resolved = true; ring.textContent = name.slice(0, 2); txt.textContent = name;
      ctx.setBadge(name); logs.unshift(new Date().toLocaleTimeString() + " → " + name);
      if (logs.length > 6) logs.pop(); logEl.textContent = logs.join("\n");
    }
    pad.addEventListener("pointerdown", (e) => {
      sx = e.clientX; sy = e.clientY; down = true; resolved = false;
      pad.setPointerCapture(e.pointerId);
      ring.style.background = "#f0f0f0";
      lpT = window.setTimeout(() => { if (down && !resolved) emit("LONG PRESS"); }, 500);
    });
    pad.addEventListener("pointermove", (e) => {
      if (!down || resolved) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 28) {
        window.clearTimeout(lpT);
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "→" : "←") : (dy > 0 ? "↓" : "↑");
        emit("SWIPE " + dir);
      }
    });
    pad.addEventListener("pointerup", () => {
      if (!down) return; down = false; window.clearTimeout(lpT); ring.style.background = "#fff";
      if (resolved) return;
      tapCount++;
      if (tapCount === 2) { window.clearTimeout(tapT); tapCount = 0; emit("DOUBLE TAP"); }
      else { tapT = window.setTimeout(() => { tapCount = 0; emit("SINGLE TAP"); }, 260); }
    });
    ctx.onCleanup(() => { window.clearTimeout(lpT); window.clearTimeout(tapT); });
  };

  // 5. 指针捕获 Pointer Capture
  D[5] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d5-track" style="position:relative;height:72px;border:1px solid #171717;background:#fafafa;display:flex;align-items:center;padding:0 16px;touch-action:none;">
        <div style="width:100%;height:2px;background:#171717;"></div>
        <div id="d5-knob" style="position:absolute;left:50%;width:26px;height:42px;transform:translateX(-50%);background:#171717;color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;cursor:ew-resize;user-select:none;">||</div>
      </div>
      <div class="demo-row"><span class="demo-stat">数值 <strong id="d5-v">50%</strong></span><span class="demo-stat">状态 <strong id="d5-st">请快速拖出边框外测试</strong></span></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d5-cap" aria-pressed="true">setPointerCapture: 开</button></div>`;
    let capOn = true, dragging = false;
    const track = ctx.stage.querySelector("#d5-track");
    const knob = ctx.stage.querySelector("#d5-knob");
    const vEl = ctx.stage.querySelector("#d5-v");
    const st = ctx.stage.querySelector("#d5-st");
    const btn = ctx.controls.querySelector("#d5-cap");

    function update(clientX) {
      const r = track.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, Math.round(((clientX - r.left) / r.width) * 100)));
      knob.style.left = pct + "%"; vEl.textContent = pct + "%"; ctx.setBadge(pct + "%");
    }
    knob.addEventListener("pointerdown", (e) => {
      dragging = true; st.textContent = capOn ? "已捕获指针 · 拖出框外仍跟随" : "未捕获 · 移出黑块立即脱手";
      if (capOn) knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener("pointermove", (e) => { if (dragging) update(e.clientX); });
    knob.addEventListener("pointerup", () => { dragging = false; st.textContent = "已松手"; });
    knob.addEventListener("pointerleave", () => { if (!capOn && dragging) { dragging = false; st.textContent = "脱手了! (指针滑出元素)"; ctx.setBadge("LOST"); } });
    btn.addEventListener("click", () => {
      capOn = !capOn; btn.setAttribute("aria-pressed", String(capOn));
      btn.textContent = "setPointerCapture: " + (capOn ? "开" : "关");
    });
  };

  // 6. 指针取消 Pointer Cancel
  D[6] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-col" style="align-items:center;padding:20px 0;gap:14px;">
        <button type="button" id="d6-btn" class="demo-btn" style="height:52px;min-width:210px;font-size:13px;">按住此处 · 拖出框外再松手反悔</button>
        <div class="demo-row"><span class="demo-stat">状态 <strong id="d6-st">IDLE</strong></span><span class="demo-stat">已提交 <strong id="d6-ok">0</strong></span><span class="demo-stat">已反悔取消 <strong id="d6-can">0</strong></span></div>
      </div>`;
    ctx.controls.innerHTML = `<p class="uiux-micro uiux-muted" style="margin:0;">真正的提交仅在指针仍在按钮内释放时触发。</p>`;
    const btn = ctx.stage.querySelector("#d6-btn");
    const st = ctx.stage.querySelector("#d6-st");
    const okEl = ctx.stage.querySelector("#d6-ok");
    const canEl = ctx.stage.querySelector("#d6-can");
    let armed = false, inside = false, ok = 0, can = 0;

    btn.addEventListener("pointerdown", (e) => {
      armed = true; inside = true; btn.setPointerCapture(e.pointerId);
      btn.classList.add("is-primary"); st.textContent = "ARMED (内)"; ctx.setBadge("ARMED");
    });
    btn.addEventListener("pointermove", (e) => {
      if (!armed) return;
      const r = btn.getBoundingClientRect();
      inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      btn.classList.toggle("is-primary", inside);
      st.textContent = inside ? "ARMED (松手将提交)" : "OUTSIDE (松手将取消)";
    });
    btn.addEventListener("pointerup", () => {
      if (!armed) return; armed = false; btn.classList.remove("is-primary");
      if (inside) { ok++; okEl.textContent = String(ok); st.textContent = "COMMITTED ✓"; ctx.setBadge("COMMITTED"); }
      else { can++; canEl.textContent = String(can); st.textContent = "CANCELLED (安全反悔)"; ctx.setBadge("CANCELLED"); }
    });
  };

  // 7. 触觉反馈 Haptic Feedback
  D[7] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-col" style="align-items:center;gap:14px;">
        <div id="d7-dial" style="width:128px;height:128px;border:2px solid #171717;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative;transition:transform 70ms steps(2);">
          <div id="d7-val" class="uiux-h1" style="font-size:32px;font-family:var(--ux-mono);">05</div>
        </div>
        <div class="demo-slider-row" style="width:100%;"><span>档位刻度</span><input type="range" id="d7-sl" min="0" max="12" step="1" value="5"></div>
      </div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d7-snd" aria-pressed="true">轻机械滴答音: 开</button>
        <button type="button" class="demo-btn" id="d7-conf">触发双段确认脉冲</button>
      </div>`;
    let soundOn = true, audioCtx = null;
    const dial = ctx.stage.querySelector("#d7-dial");
    const valEl = ctx.stage.querySelector("#d7-val");
    const sl = ctx.stage.querySelector("#d7-sl");
    const sndBtn = ctx.controls.querySelector("#d7-snd");

    function pulse(heavy) {
      dial.style.transform = heavy ? "scale(1.07)" : "scale(1.03)";
      dial.style.background = heavy ? "#171717" : "#f0f0f0";
      dial.style.color = heavy ? "#ffffff" : "#171717";
      window.setTimeout(() => { dial.style.transform = ""; dial.style.background = "#fff"; dial.style.color = "#171717"; }, heavy ? 110 : 60);
      if (navigator.vibrate) navigator.vibrate(heavy ? [12, 40, 18] : 6);
      if (soundOn) {
        try {
          audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle"; osc.frequency.value = heavy ? 180 : 520;
          gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (heavy ? 0.05 : 0.02));
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(); osc.stop(audioCtx.currentTime + 0.06);
        } catch (_) {}
      }
    }
    sl.addEventListener("input", () => {
      const v = Number(sl.value); valEl.textContent = String(v).padStart(2, "0");
      ctx.setBadge("TICK " + v); pulse(v === 0 || v === 12);
    });
    ctx.controls.querySelector("#d7-conf").addEventListener("click", () => { pulse(true); ctx.setBadge("CONFIRMED"); });
    sndBtn.addEventListener("click", () => {
      soundOn = !soundOn; sndBtn.setAttribute("aria-pressed", String(soundOn));
      sndBtn.textContent = "轻机械滴答音: " + (soundOn ? "开" : "关");
    });
  };

  // 8. 惯性滚动 Inertial Scrolling
  D[8] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d8-cv"></canvas>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>摩擦系数 Friction</span><input type="range" id="d8-f" min="0.82" max="0.98" step="0.01" value="0.94"><strong class="uiux-mono" id="d8-fv">0.94</strong></div>
      <div class="demo-row"><span class="demo-stat">瞬时速度 <strong id="d8-vel">0.0</strong></span><span class="demo-stat">位移 <strong id="d8-pos">0</strong></span></div>`;
    const cv = ctx.stage.querySelector("#d8-cv");
    const sl = ctx.controls.querySelector("#d8-f");
    const fv = ctx.controls.querySelector("#d8-fv");
    const velEl = ctx.controls.querySelector("#d8-vel");
    const posEl = ctx.controls.querySelector("#d8-pos");
    let offset = 0, vel = 0, fric = 0.94, drag = false, lastX = 0;

    sl.addEventListener("input", () => { fric = Number(sl.value); fv.textContent = fric.toFixed(2); });
    cv.addEventListener("pointerdown", (e) => { drag = true; lastX = e.clientX; vel = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - lastX; lastX = e.clientX; offset += dx; vel = dx * 0.85 + vel * 0.15;
    });
    cv.addEventListener("pointerup", () => { drag = false; });

    let raf = 0;
    function tick() {
      if (!drag) { offset += vel; vel *= fric; if (Math.abs(vel) < 0.08) vel = 0; }
      const { g, w, h } = setupCanvas(cv, 195);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      const step = 48;
      const start = ((offset % step) + step) % step;
      for (let x = start - step; x < w + step; x += step) {
        const idx = Math.round((x - offset) / step);
        g.strokeStyle = "#171717"; g.strokeRect(x, 42, 36, 90);
        g.fillStyle = "#171717"; g.font = "11px monospace"; g.textAlign = "center";
        g.fillText(String(idx), x + 18, 92);
      }
      g.fillStyle = "#171717"; g.fillRect(w / 2, 152, Math.max(-w / 2 + 12, Math.min(w / 2 - 12, vel * 5)), 8);
      velEl.textContent = vel.toFixed(1); posEl.textContent = String(Math.round(offset));
      ctx.setBadge(Math.abs(vel) > 0.2 ? "GLIDING" : "REST");
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 9. 滚动吸附 Scroll Snap
  D[9] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d9-strip" style="display:flex;gap:14px;overflow-x:auto;padding:14px 40px;border:1px solid #171717;scroll-snap-type:x mandatory;scroll-behavior:smooth;">
        ${[1, 2, 3, 4, 5, 6].map((n) => `<div style="flex:0 0 180px;height:130px;border:1px solid #171717;background:#fafafa;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;"><span class="uiux-mono" style="font-size:24px;font-weight:700;">0${n}</span><span class="uiux-micro uiux-muted">CARD SNAP</span></div>`).join("")}
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d9-tog" aria-pressed="true">scroll-snap: mandatory</button><span class="demo-stat">当前居中 <strong id="d9-cur">01</strong></span></div>`;
    const strip = ctx.stage.querySelector("#d9-strip");
    const tog = ctx.controls.querySelector("#d9-tog");
    const cur = ctx.controls.querySelector("#d9-cur");
    let on = true;
    tog.addEventListener("click", () => {
      on = !on; tog.setAttribute("aria-pressed", String(on));
      strip.style.scrollSnapType = on ? "x mandatory" : "none";
      tog.textContent = on ? "scroll-snap: mandatory" : "scroll-snap: none";
    });
    strip.addEventListener("scroll", () => {
      const idx = Math.max(1, Math.min(6, Math.round(strip.scrollLeft / 194) + 1));
      cur.textContent = "0" + idx; ctx.setBadge("CARD 0" + idx);
    }, { passive: true });
  };

  // 10. 橡皮筋效应 Rubber-Banding
  D[10] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d10-vp" style="height:210px;border:1px solid #171717;overflow:hidden;position:relative;background:#171717;touch-action:none;cursor:ns-resize;user-select:none;">
        <div id="d10-sheet" style="height:100%;background:#ffffff;padding:16px;display:flex;flex-direction:column;justify-content:space-between;">
          <div class="uiux-micro uiux-muted">↑ 顶部边界 (向下拉过边界感受阻尼)</div>
          <div style="text-align:center;font-weight:600;">按住上下拉动 · 松手回弹</div>
          <div class="uiux-micro uiux-muted">↓ 底部边界 (向上拉过边界感受阻尼)</div>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">原始拉动 <strong id="d10-raw">0px</strong></span><span class="demo-stat">阻尼后位移 <strong id="d10-damp">0px</strong></span></div>`;
    const vp = ctx.stage.querySelector("#d10-vp");
    const sheet = ctx.stage.querySelector("#d10-sheet");
    const rawEl = ctx.controls.querySelector("#d10-raw");
    const dampEl = ctx.controls.querySelector("#d10-damp");
    let down = false, sy = 0, dy = 0, vel = 0;

    function rubber(x) {
      const c = 85; const sign = x < 0 ? -1 : 1; const ax = Math.abs(x);
      return sign * (ax * c) / (ax + c);
    }
    vp.addEventListener("pointerdown", (e) => { down = true; sy = e.clientY; vel = 0; vp.setPointerCapture(e.pointerId); });
    vp.addEventListener("pointermove", (e) => {
      if (!down) return;
      const raw = e.clientY - sy; dy = rubber(raw);
      rawEl.textContent = Math.round(raw) + "px"; dampEl.textContent = Math.round(dy) + "px";
      sheet.style.transform = `translateY(${dy.toFixed(1)}px)`; ctx.setBadge("PULL " + Math.round(dy) + "px");
    });
    vp.addEventListener("pointerup", () => { down = false; });
    let raf = 0;
    function tick() {
      if (!down && (Math.abs(dy) > 0.2 || Math.abs(vel) > 0.2)) {
        vel = (vel + (-dy) * 0.16) * 0.76; dy += vel;
        sheet.style.transform = `translateY(${dy.toFixed(1)}px)`;
        dampEl.textContent = Math.round(dy) + "px";
      } else if (!down && dy !== 0) {
        dy = 0; vel = 0; sheet.style.transform = ""; dampEl.textContent = "0px"; rawEl.textContent = "0px"; ctx.setBadge("REST");
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 11. 悬停意图 Hover Intent
  D[11] = function (ctx) {
    const items = ["Archive", "Sculpture", "Audio", "Typography", "Systems"];
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;" id="d11-row">
        ${items.map((it, i) => `<div class="demo-box d11-item" data-i="${i}" style="text-align:center;padding:18px 4px;cursor:default;font-size:12px;font-weight:600;">${it}</div>`).join("")}
      </div>
      <div class="demo-box-subtle" id="d11-preview" style="min-height:64px;display:flex;align-items:center;justify-content:space-between;">
        <span class="uiux-small">快速扫过上方 5 格，再试着停留在某一格上</span>
        <span class="demo-stat">弹窗触发次数 <strong id="d11-cnt">0</strong></span>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d11-tog" aria-pressed="true">悬停意图延迟 (180ms): 开</button><button type="button" class="demo-btn" id="d11-rst">清零</button></div>`;
    let intentOn = true, cnt = 0, timer = 0;
    const prev = ctx.stage.querySelector("#d11-preview span");
    const cntEl = ctx.stage.querySelector("#d11-cnt");
    const tog = ctx.controls.querySelector("#d11-tog");
    const cells = Array.from(ctx.stage.querySelectorAll(".d11-item"));

    function activate(cell) {
      cells.forEach((c) => { c.style.background = "#fff"; c.style.color = "#171717"; });
      cell.style.background = "#171717"; cell.style.color = "#fff";
      cnt++; cntEl.textContent = String(cnt);
      prev.textContent = "已展开预览面板 → " + cell.textContent;
      ctx.setBadge("OPEN: " + cell.textContent);
    }
    cells.forEach((c) => {
      c.addEventListener("pointerenter", () => {
        window.clearTimeout(timer);
        if (!intentOn) activate(c);
        else timer = window.setTimeout(() => activate(c), 180);
      });
      c.addEventListener("pointerleave", () => window.clearTimeout(timer));
    });
    tog.addEventListener("click", () => {
      intentOn = !intentOn; tog.setAttribute("aria-pressed", String(intentOn));
      tog.textContent = "悬停意图延迟 (180ms): " + (intentOn ? "开" : "关");
    });
    ctx.controls.querySelector("#d11-rst").addEventListener("click", () => { cnt = 0; cntEl.textContent = "0"; });
    ctx.onCleanup(() => window.clearTimeout(timer));
  };

  // 12. 安全三角 Safe Triangle
  D[12] = function (ctx) {
    const cats = ["Installations", "Performances", "Video Games", "Photography"];
    const subs = {
      0: ["Abyss Archive", "Screaming Minerals", "Iterative Live"],
      1: ["SA(f)E SPACE", "Naked Container", "Live Audio"],
      2: ["Road Rage", "The Window", "Prototype 04"],
      3: ["Urban & Arch", "Portraits", "Land & Atmos"]
    };
    ctx.stage.innerHTML = `
      <div id="d12-wrap" style="position:relative;display:grid;grid-template-columns:1fr 1.2fr;border:1px solid #171717;min-height:176px;">
        <div id="d12-left" style="border-right:1px solid #171717;">
          ${cats.map((c, i) => `<div class="d12-p" data-i="${i}" style="padding:11px 12px;border-bottom:1px solid #e5e5e5;font-size:12px;cursor:default;display:flex;justify-content:space-between;"><span>${c}</span><span>→</span></div>`).join("")}
        </div>
        <div id="d12-right" style="padding:10px 12px;background:#fafafa;"></div>
        <svg id="d12-svg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"><polygon id="d12-tri" fill="rgba(23,23,23,0.12)" stroke="#171717" stroke-dasharray="3 2"></polygon></svg>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d12-tog" aria-pressed="true">安全三角保护: 开</button><span class="uiux-micro uiux-muted">悬停首项后斜移到右侧子项</span></div>`;
    const wrap = ctx.stage.querySelector("#d12-wrap");
    const right = ctx.stage.querySelector("#d12-right");
    const tri = ctx.stage.querySelector("#d12-tri");
    const pEls = Array.from(ctx.stage.querySelectorAll(".d12-p"));
    const tog = ctx.controls.querySelector("#d12-tog");
    let safeOn = true, active = 0, anchor = null;

    function renderSub(i) {
      active = i;
      pEls.forEach((el, k) => { el.style.background = k === i ? "#171717" : "#fff"; el.style.color = k === i ? "#fff" : "#171717"; });
      right.innerHTML = `<div class="uiux-micro uiux-muted" style="margin-bottom:8px;">${cats[i]}</div>` +
        subs[i].map((s) => `<div style="padding:6px 8px;border:1px solid #d9d9d9;background:#fff;margin-bottom:6px;font-size:12px;">${s}</div>`).join("");
      ctx.setBadge(cats[i]);
    }
    function inTri(px, py, ax, ay, bx, by, cx, cy) {
      const s = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
      const d1 = s(px, py, ax, ay, bx, by), d2 = s(px, py, bx, by, cx, cy), d3 = s(px, py, cx, cy, ax, ay);
      return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
    }
    wrap.addEventListener("pointermove", (e) => {
      const wr = wrap.getBoundingClientRect(), rr = right.getBoundingClientRect();
      const x = e.clientX - wr.left, y = e.clientY - wr.top;
      const rx = rr.left - wr.left, ry1 = 0, ry2 = wr.height;
      if (safeOn && anchor && inTri(x, y, anchor.x, anchor.y, rx, ry1, rx, ry2)) {
        tri.setAttribute("points", `${anchor.x},${anchor.y} ${rx},${ry1} ${rx},${ry2}`);
        return;
      }
      tri.setAttribute("points", "");
      const over = e.target.closest(".d12-p");
      if (over) {
        const idx = Number(over.dataset.i);
        if (idx !== active) renderSub(idx);
        anchor = { x, y };
        if (safeOn) tri.setAttribute("points", `${x},${y} ${rx},${ry1} ${rx},${ry2}`);
      } else { anchor = null; }
    });
    wrap.addEventListener("pointerleave", () => { anchor = null; tri.setAttribute("points", ""); });
    tog.addEventListener("click", () => {
      safeOn = !safeOn; tog.setAttribute("aria-pressed", String(safeOn));
      tog.textContent = "安全三角保护: " + (safeOn ? "开" : "关");
      if (!safeOn) tri.setAttribute("points", "");
    });
    renderSub(0);
  };

  // 13. 热区扩展 Hit Area Expansion
  D[13] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d13-area" class="demo-box" style="height:175px;position:relative;display:flex;align-items:center;justify-content:center;cursor:crosshair;">
        <button type="button" id="d13-target" style="position:relative;width:14px;height:14px;padding:0;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;">
          <span style="width:14px;height:14px;border:1px solid #171717;background:#171717;color:#fff;font-size:10px;line-height:12px;display:block;">×</span>
          <span id="d13-halo" style="position:absolute;inset:-15px;border:1px dashed #171717;background:rgba(23,23,23,0.08);pointer-events:auto;"></span>
        </button>
      </div>
      <div class="demo-row"><span class="demo-stat">命中 <strong id="d13-hit">0</strong></span><span class="demo-stat">误点落空 <strong id="d13-miss">0</strong></span></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d13-exp" aria-pressed="true">热区扩展至 44×44px: 开</button>
        <button type="button" class="demo-btn is-primary" id="d13-vis" aria-pressed="true">透视热区边界</button>
      </div>`;
    let expOn = true, visOn = true, hit = 0, miss = 0;
    const halo = ctx.stage.querySelector("#d13-halo");
    const target = ctx.stage.querySelector("#d13-target");
    const area = ctx.stage.querySelector("#d13-area");
    const hitEl = ctx.stage.querySelector("#d13-hit");
    const missEl = ctx.stage.querySelector("#d13-miss");
    const expBtn = ctx.controls.querySelector("#d13-exp");
    const visBtn = ctx.controls.querySelector("#d13-vis");

    function sync() {
      halo.style.display = expOn ? "block" : "none";
      halo.style.borderColor = visOn ? "#171717" : "transparent";
      halo.style.background = visOn ? "rgba(23,23,23,0.08)" : "transparent";
    }
    target.addEventListener("click", (e) => {
      e.stopPropagation(); hit++; hitEl.textContent = String(hit); ctx.setBadge("HIT ✓");
    });
    area.addEventListener("click", () => { miss++; missEl.textContent = String(miss); ctx.setBadge("MISS ×"); });
    expBtn.addEventListener("click", () => { expOn = !expOn; expBtn.setAttribute("aria-pressed", String(expOn)); expBtn.textContent = "热区扩展至 44×44px: " + (expOn ? "开" : "关"); sync(); });
    visBtn.addEventListener("click", () => { visOn = !visOn; visBtn.setAttribute("aria-pressed", String(visOn)); sync(); });
    sync();
  };

  // 14. 磁吸档位 Magnetic Detents
  D[14] = function (ctx) {
    const detents = [0, 25, 50, 75, 100];
    ctx.stage.innerHTML = `
      <div id="d14-track" style="position:relative;height:84px;border:1px solid #171717;background:#fafafa;touch-action:none;cursor:ew-resize;user-select:none;">
        ${detents.map((p) => `<div style="position:absolute;left:${p}%;top:16px;bottom:16px;width:1px;background:#171717;opacity:0.4;"></div><span class="uiux-mono" style="position:absolute;left:${p}%;bottom:4px;transform:translateX(-50%);font-size:10px;">${p}</span>`).join("")}
        <div id="d14-knob" style="position:absolute;top:14px;left:50%;width:16px;height:40px;transform:translateX(-50%);background:#171717;"></div>
      </div>
      <div class="demo-row"><span class="demo-stat">原始值 <strong id="d14-raw">50</strong></span><span class="demo-stat">吸附输出 <strong id="d14-out">50</strong></span></div>`;
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>磁吸范围</span><input type="range" id="d14-m" min="0" max="10" value="5"><strong class="uiux-mono" id="d14-mv">±5%</strong></div>`;
    const track = ctx.stage.querySelector("#d14-track");
    const knob = ctx.stage.querySelector("#d14-knob");
    const rawEl = ctx.stage.querySelector("#d14-raw");
    const outEl = ctx.stage.querySelector("#d14-out");
    const sl = ctx.controls.querySelector("#d14-m");
    const mv = ctx.controls.querySelector("#d14-mv");
    let mag = 5, drag = false;

    function move(clientX) {
      const r = track.getBoundingClientRect();
      const raw = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
      let out = Math.round(raw), snapped = false;
      for (const d of detents) { if (Math.abs(raw - d) <= mag) { out = d; snapped = true; break; } }
      knob.style.left = out + "%"; knob.style.width = snapped ? "22px" : "14px";
      rawEl.textContent = raw.toFixed(1); outEl.textContent = String(out) + (snapped ? " (SNAP)" : "");
      ctx.setBadge(snapped ? "SNAP " + out : String(out));
    }
    sl.addEventListener("input", () => { mag = Number(sl.value); mv.textContent = "±" + mag + "%"; });
    track.addEventListener("pointerdown", (e) => { drag = true; track.setPointerCapture(e.pointerId); move(e.clientX); });
    track.addEventListener("pointermove", (e) => { if (drag) move(e.clientX); });
    track.addEventListener("pointerup", () => { drag = false; });
  };

  // 15. 轴向锁定 Axis Locking
  D[15] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d15-cv"></canvas>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d15-tog" aria-pressed="true">轴向锁定: 开</button><span class="demo-stat">锁定轴 <strong id="d15-ax">NONE</strong></span></div>`;
    const cv = ctx.stage.querySelector("#d15-cv");
    const tog = ctx.controls.querySelector("#d15-tog");
    const axEl = ctx.controls.querySelector("#d15-ax");
    let lockOn = true, drag = false, sx = 0, sy = 0, x = 0, y = 0, axis = "NONE";

    function draw() {
      const { g, w, h } = setupCanvas(cv, 200);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      const bx = drag ? sx : w / 2, by = drag ? sy : h / 2;
      g.strokeStyle = "#e5e5e5"; g.beginPath(); g.moveTo(0, by); g.lineTo(w, by); g.moveTo(bx, 0); g.lineTo(bx, h); g.stroke();
      const px = drag ? x : w / 2, py = drag ? y : h / 2;
      g.strokeStyle = "#171717"; g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke();
      g.fillStyle = "#171717"; g.fillRect(px - 14, py - 14, 28, 28);
    }
    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect(); sx = x = e.clientX - r.left; sy = y = e.clientY - r.top;
      drag = true; axis = "NONE"; axEl.textContent = "NONE"; cv.setPointerCapture(e.pointerId); draw();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const r = cv.getBoundingClientRect();
      const nx = e.clientX - r.left, ny = e.clientY - r.top;
      if (lockOn) {
        if (axis === "NONE" && Math.hypot(nx - sx, ny - sy) > 8) {
          axis = Math.abs(nx - sx) >= Math.abs(ny - sy) ? "X-AXIS" : "Y-AXIS";
          axEl.textContent = axis; ctx.setBadge(axis);
        }
        x = axis === "Y-AXIS" ? sx : nx;
        y = axis === "X-AXIS" ? sy : ny;
      } else { x = nx; y = ny; axEl.textContent = "FREE 2D"; ctx.setBadge("FREE"); }
      draw();
    });
    cv.addEventListener("pointerup", () => { drag = false; draw(); });
    tog.addEventListener("click", () => { lockOn = !lockOn; tog.setAttribute("aria-pressed", String(lockOn)); tog.textContent = "轴向锁定: " + (lockOn ? "开" : "关"); });
    draw();
  };

  // 16. 滚动穿透遏制 Scroll Chaining Containment
  D[16] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d16-outer" style="height:205px;overflow-y:auto;border:1px solid #171717;padding:12px;background:#f5f5f5;">
        <div class="uiux-micro uiux-muted" style="margin-bottom:8px;">外层背景列表 (观察是否被意外带滚)</div>
        <div id="d16-inner" style="height:110px;overflow-y:auto;border:2px solid #171717;background:#ffffff;padding:8px;overscroll-behavior:contain;">
          ${Array.from({ length: 12 }, (_, i) => `<div style="padding:5px 0;border-bottom:1px solid #eee;font-size:12px;">弹窗内条目 #${i + 1}</div>`).join("")}
        </div>
        ${Array.from({ length: 10 }, (_, i) => `<div style="padding:10px 0;border-bottom:1px solid #e0e0e0;font-size:12px;color:#666;">外层底层内容行 ${i + 1}</div>`).join("")}
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d16-tog" aria-pressed="true">overscroll-behavior: contain</button><span class="demo-stat">外层滚动 <strong id="d16-os">0px</strong></span></div>`;
    const outer = ctx.stage.querySelector("#d16-outer");
    const inner = ctx.stage.querySelector("#d16-inner");
    const os = ctx.controls.querySelector("#d16-os");
    const tog = ctx.controls.querySelector("#d16-tog");
    let contain = true;
    tog.addEventListener("click", () => {
      contain = !contain; tog.setAttribute("aria-pressed", String(contain));
      inner.style.overscrollBehavior = contain ? "contain" : "auto";
      tog.textContent = contain ? "overscroll-behavior: contain" : "overscroll-behavior: auto";
    });
    outer.addEventListener("scroll", () => { os.textContent = Math.round(outer.scrollTop) + "px"; ctx.setBadge(outer.scrollTop > 2 ? "CHAINED" : "CONTAINED"); }, { passive: true });
  };

  // 17. 感知延迟 Perceived Latency
  D[17] = function (ctx) {
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="demo-box" style="min-height:150px;"><div class="uiux-micro uiux-muted" style="margin-bottom:8px;">空白等待 (1.8s)</div><div id="d17-a" style="font-size:12px;color:#666;">点击下方开始对比</div></div>
        <div class="demo-box" style="min-height:150px;"><div class="uiux-micro uiux-muted" style="margin-bottom:8px;">骨架屏 + 分段进度 (1.8s)</div><div id="d17-b" style="font-size:12px;color:#666;">点击下方开始对比</div></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d17-run">同步启动 1800ms 加载对比</button><span class="demo-stat">实际耗时 <strong id="d17-t">0ms</strong></span></div>`;
    const a = ctx.stage.querySelector("#d17-a"), b = ctx.stage.querySelector("#d17-b"), tEl = ctx.controls.querySelector("#d17-t");
    let t1 = 0, iv = 0;
    ctx.controls.querySelector("#d17-run").addEventListener("click", () => {
      window.clearTimeout(t1); window.clearInterval(iv);
      const start = performance.now();
      a.innerHTML = `<div style="height:86px;display:flex;align-items:center;justify-content:center;color:#999;">Loading...</div>`;
      b.innerHTML = `
        <div style="height:3px;background:#e5e5e5;margin-bottom:10px;"><div id="d17-p" style="height:100%;width:18%;background:#171717;transition:width 180ms steps(6);"></div></div>
        <div style="height:14px;width:65%;background:#e5e5e5;margin-bottom:8px;"></div>
        <div style="height:10px;width:92%;background:#efefef;margin-bottom:6px;"></div>
        <div style="height:10px;width:78%;background:#efefef;margin-bottom:10px;"></div>
        <div class="uiux-micro uiux-muted" id="d17-step">正在连接档案库...</div>`;
      ctx.setBadge("LOADING");
      iv = window.setInterval(() => {
        const dt = Math.min(1800, Math.round(performance.now() - start));
        tEl.textContent = dt + "ms";
        const p = b.querySelector("#d17-p"), st = b.querySelector("#d17-step");
        if (p && st) {
          if (dt > 1100) { p.style.width = "84%"; st.textContent = "渲染高清视图..."; }
          else if (dt > 500) { p.style.width = "52%"; st.textContent = "解码元数据..."; }
        }
      }, 60);
      t1 = window.setTimeout(() => {
        window.clearInterval(iv); tEl.textContent = "1800ms";
        const done = `<strong>Abyss Archive</strong><p style="margin:6px 0 0;font-size:12px;">两栏耗时完全一致，但右侧明显显得更快。</p>`;
        a.innerHTML = done; b.innerHTML = done; ctx.setBadge("DONE 1800ms");
      }, 1800);
    });
    ctx.onCleanup(() => { window.clearTimeout(t1); window.clearInterval(iv); });
  };

  // 18. 帧间隔稳定性 Frame Pacing
  D[18] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d18-cv"></canvas>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d18-spk">注入卡顿掉帧尖峰</button><span class="demo-stat">下方抖动级别 <strong id="d18-lv">中</strong></span></div>`;
    const cv = ctx.stage.querySelector("#d18-cv");
    let x1 = 20, x2 = 20, last = performance.now(), lagAccum = 0, spikeFrames = 0;
    const hist = new Array(40).fill(16.6);
    ctx.controls.querySelector("#d18-spk").addEventListener("click", () => { spikeFrames = 14; ctx.setBadge("STUTTER!"); });
    let raf = 0;
    function tick(now) {
      const dt = Math.min(40, now - last); last = now;
      const { g, w, h } = setupCanvas(cv, 200);
      x1 = (x1 + dt * 0.14) % (w - 30);
      lagAccum += dt;
      let frameCost = 16.6;
      const threshold = spikeFrames > 0 ? 75 : (Math.random() < 0.25 ? 52 : 16);
      if (spikeFrames > 0) spikeFrames--;
      if (lagAccum >= threshold) { x2 = (x2 + lagAccum * 0.14) % (w - 30); frameCost = lagAccum; lagAccum = 0; }
      hist.push(frameCost); if (hist.length > 40) hist.shift();

      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#666"; g.font = "11px monospace";
      g.fillText("稳定 16.6ms 帧间隔", 10, 22);
      g.fillStyle = "#171717"; g.fillRect(x1 + 10, 32, 22, 22);
      g.fillStyle = "#666"; g.fillText("帧间隔抖动 (平均帧率相同但明显卡顿)", 10, 82);
      g.fillStyle = "#171717"; g.fillRect(x2 + 10, 92, 22, 22);
      // Frame time bar graph
      const bw = (w - 20) / 40;
      g.strokeStyle = "#d9d9d9"; g.beginPath(); g.moveTo(10, 175); g.lineTo(w - 10, 175); g.stroke();
      hist.forEach((ms, i) => {
        const bh = Math.min(52, ms * 0.7);
        g.fillStyle = ms > 28 ? "#171717" : "#999";
        g.fillRect(10 + i * bw, 190 - bh, Math.max(2, bw - 2), bh);
      });
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 19. 弹簧动画 Spring Physics
  D[19] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d19-cv"></canvas>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>刚度 Stiffness</span><input type="range" id="d19-k" min="40" max="400" value="180"><strong class="uiux-mono" id="d19-kv">180</strong></div>
      <div class="demo-slider-row"><span>阻尼 Damping</span><input type="range" id="d19-d" min="4" max="36" value="12"><strong class="uiux-mono" id="d19-dv">12</strong></div>`;
    const cv = ctx.stage.querySelector("#d19-cv");
    const kSl = ctx.controls.querySelector("#d19-k"), dSl = ctx.controls.querySelector("#d19-d");
    const kv = ctx.controls.querySelector("#d19-kv"), dv = ctx.controls.querySelector("#d19-dv");
    let k = 180, d = 12, x = 80, tx = 280, v = 0;
    const wave = [];
    kSl.addEventListener("input", () => { k = Number(kSl.value); kv.textContent = String(k); });
    dSl.addEventListener("input", () => { d = Number(dSl.value); dv.textContent = String(d); });
    cv.addEventListener("pointerdown", (e) => { const r = cv.getBoundingClientRect(); tx = Math.max(24, Math.min(r.width - 24, e.clientX - r.left)); ctx.setBadge("TARGET " + Math.round(tx)); });
    let raf = 0;
    function tick() {
      const dt = 0.016;
      const force = -k * (x - tx) - d * v;
      v += force * dt; x += v * dt;
      wave.push(x); if (wave.length > 140) wave.shift();
      const { g, w, h } = setupCanvas(cv, 200);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#d9d9d9"; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(tx, 16); g.lineTo(tx, 95); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "#171717"; g.beginPath(); g.moveTo(20, 56); g.lineTo(w - 20, 56); g.stroke();
      g.fillStyle = "#171717"; g.fillRect(x - 16, 40, 32, 32);
      // Waveform
      g.strokeStyle = "#171717"; g.beginPath();
      wave.forEach((val, i) => {
        const px = 12 + (i / 140) * (w - 24);
        const py = 182 - (val / Math.max(1, w)) * 65;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.stroke();
      g.fillStyle = "#666"; g.font = "10px monospace"; g.fillText("点击画布任意位置触发弹簧目标", 12, 18);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 20. 可中断动画 Interruptible Animation
  D[20] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-col" style="gap:14px;">
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">不可中断 (必须播完 800ms 才能转向)</div>
          <div style="height:36px;border:1px solid #171717;position:relative;"><div id="d20-a" style="position:absolute;top:4px;left:4px;width:44px;height:26px;background:#777;"></div></div></div>
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">可中断弹簧 (随时从当前瞬时位置丝滑转向)</div>
          <div style="height:36px;border:1px solid #171717;position:relative;"><div id="d20-b" style="position:absolute;top:4px;left:4px;width:44px;height:26px;background:#171717;"></div></div></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d20-go">快速反复点击切换左右端</button><span class="demo-stat">中断转向次数 <strong id="d20-ic">0</strong></span></div>`;
    const a = ctx.stage.querySelector("#d20-a"), b = ctx.stage.querySelector("#d20-b"), ic = ctx.controls.querySelector("#d20-ic");
    let target = 0, locked = false, bx = 0, bv = 0, ax = 0, aStart = 0, aFrom = 0, aTo = 0, interrupts = 0;
    ctx.controls.querySelector("#d20-go").addEventListener("click", () => {
      target = target === 0 ? 1 : 0;
      if (locked) { interrupts++; ic.textContent = String(interrupts); ctx.setBadge("INTERRUPTED"); }
      else { locked = true; aFrom = ax; aTo = target; aStart = performance.now(); }
    });
    let raf = 0;
    function tick(now) {
      const max = Math.max(80, (a.parentElement.clientWidth || 300) - 54);
      if (locked) {
        const p = Math.min(1, (now - aStart) / 800);
        ax = aFrom + (aTo - aFrom) * (1 - Math.pow(1 - p, 3));
        if (p >= 1) locked = false;
      }
      bv = (bv + (target - bx) * 0.14) * 0.78; bx += bv;
      a.style.transform = `translateX(${(ax * max).toFixed(1)}px)`;
      b.style.transform = `translateX(${(bx * max).toFixed(1)}px)`;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 21. 速度连续性 Velocity Continuity
  D[21] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d21-box" style="height:205px;border:1px solid #171717;position:relative;overflow:hidden;background:#fafafa;touch-action:none;user-select:none;">
        <div id="d21-card" style="position:absolute;left:16px;right:16px;height:96px;top:92px;border:2px solid #171717;background:#fff;padding:12px;cursor:ns-resize;">
          <div style="width:36px;height:3px;background:#171717;margin:0 auto 10px;"></div>
          <div style="text-align:center;font-size:12px;font-weight:600;">快速向上/向下甩动这张卡片</div>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d21-tog" aria-pressed="true">继承手势初速: 开</button><span class="demo-stat">离手初速 <strong id="d21-v">0</strong></span></div>`;
    const card = ctx.stage.querySelector("#d21-card"), vEl = ctx.controls.querySelector("#d21-v"), tog = ctx.controls.querySelector("#d21-tog");
    let inherit = true, drag = false, y = 92, ty = 92, vy = 0, lastY = 0;
    card.addEventListener("pointerdown", (e) => { drag = true; lastY = e.clientY; vy = 0; card.setPointerCapture(e.pointerId); });
    card.addEventListener("pointermove", (e) => {
      if (!drag) return; const dy = e.clientY - lastY; lastY = e.clientY;
      y = Math.max(12, Math.min(100, y + dy)); vy = dy; card.style.top = y + "px";
    });
    card.addEventListener("pointerup", () => {
      drag = false; vEl.textContent = vy.toFixed(1) + " px/f";
      ty = (y + vy * 6 < 56) ? 14 : 94;
      if (!inherit) vy = 0;
      ctx.setBadge(ty < 50 ? "EXPAND" : "COLLAPSE");
    });
    tog.addEventListener("click", () => { inherit = !inherit; tog.setAttribute("aria-pressed", String(inherit)); tog.textContent = "继承手势初速: " + (inherit ? "开" : "关"); });
    let raf = 0;
    function tick() {
      if (!drag) { vy = (vy + (ty - y) * 0.12) * 0.78; y += vy; card.style.top = y.toFixed(1) + "px"; }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 22. 对象恒常性 Object Constancy
  D[22] = function (ctx) {
    const items = [
      { id: "A", name: "Abyss", val: 92 },
      { id: "B", name: "Minerals", val: 64 },
      { id: "C", name: "Iterative", val: 78 },
      { id: "D", name: "Polytope", val: 48 },
      { id: "E", name: "SEED", val: 85 }
    ];
    ctx.stage.innerHTML = `<div id="d22-list" style="position:relative;height:185px;"></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn" id="d22-sv">按数值排序</button>
        <button type="button" class="demo-btn" id="d22-sn">按名称排序</button>
        <button type="button" class="demo-btn is-primary" id="d22-tog" aria-pressed="true">对象恒常平移: 开</button>
      </div>`;
    const listEl = ctx.stage.querySelector("#d22-list");
    let animOn = true;
    const rows = new Map();
    items.forEach((it) => {
      const el = document.createElement("div");
      el.style.cssText = "position:absolute;left:0;right:0;height:30px;display:flex;align-items:center;gap:10px;transition:transform 320ms cubic-bezier(.2,.8,.2,1);";
      el.innerHTML = `<span class="uiux-mono" style="width:72px;font-size:12px;">${it.name}</span><div style="flex:1;height:18px;border:1px solid #171717;background:#fff;"><div style="height:100%;width:${it.val}%;background:#171717;"></div></div><span class="uiux-mono" style="width:28px;font-size:11px;text-align:right;">${it.val}</span>`;
      listEl.appendChild(el); rows.set(it.id, el);
    });
    function layout(arr) {
      arr.forEach((it, idx) => {
        const el = rows.get(it.id);
        el.style.transition = animOn ? "transform 340ms cubic-bezier(.2,.8,.2,1)" : "none";
        el.style.transform = `translateY(${idx * 36}px)`;
      });
    }
    ctx.controls.querySelector("#d22-sv").addEventListener("click", () => { items.sort((a, b) => b.val - a.val); layout(items); ctx.setBadge("BY VALUE"); });
    ctx.controls.querySelector("#d22-sn").addEventListener("click", () => { items.sort((a, b) => a.name.localeCompare(b.name)); layout(items); ctx.setBadge("BY NAME"); });
    const tog = ctx.controls.querySelector("#d22-tog");
    tog.addEventListener("click", () => { animOn = !animOn; tog.setAttribute("aria-pressed", String(animOn)); tog.textContent = "对象恒常平移: " + (animOn ? "开" : "关"); });
    layout(items);
  };

  // 23. 空间连续性 Spatial Continuity
  D[23] = function (ctx) {
    const pages = ["01 · 概览", "02 · 规格参数", "03 · 交互原型", "04 · 发布确认"];
    ctx.stage.innerHTML = `<div id="d23-vp" style="height:155px;border:1px solid #171717;overflow:hidden;position:relative;background:#fafafa;"><div id="d23-card" style="position:absolute;inset:14px;border:1px solid #171717;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;"></div></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn" id="d23-prev">← 上一步</button>
        <button type="button" class="demo-btn is-primary" id="d23-next">下一步 →</button>
        <button type="button" class="demo-btn is-primary" id="d23-tog" aria-pressed="true">空间方向一致: 开</button>
      </div>`;
    let idx = 0, consistent = true;
    const card = ctx.stage.querySelector("#d23-card");
    const tog = ctx.controls.querySelector("#d23-tog");
    function show(nextIdx, dir) {
      idx = (nextIdx + pages.length) % pages.length;
      const d = consistent ? dir : (Math.random() > 0.5 ? 1 : -1);
      card.style.transition = "none";
      card.style.transform = `translateX(${d * 60}px)`; card.style.opacity = "0";
      card.innerHTML = `<span class="uiux-micro uiux-muted">STEP ${idx + 1} / 4</span><strong style="font-size:18px;">${pages[idx]}</strong>`;
      void card.offsetWidth;
      card.style.transition = "transform 220ms steps(6), opacity 220ms steps(6)";
      card.style.transform = "translateX(0)"; card.style.opacity = "1";
      ctx.setBadge("STEP " + (idx + 1));
    }
    ctx.controls.querySelector("#d23-prev").addEventListener("click", () => show(idx - 1, -1));
    ctx.controls.querySelector("#d23-next").addEventListener("click", () => show(idx + 1, 1));
    tog.addEventListener("click", () => { consistent = !consistent; tog.setAttribute("aria-pressed", String(consistent)); tog.textContent = "空间方向一致: " + (consistent ? "开" : "关 (随机乱向)"); });
    show(0, 1);
  };

  // 24. 乐观更新 Optimistic UI
  D[24] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-box" style="display:flex;justify-content:space-between;align-items:center;">
        <div><strong>作品收藏状态</strong><div class="uiux-micro uiux-muted" id="d24-msg">点击右侧按钮 (模拟 800ms 网络延迟)</div></div>
        <button type="button" class="demo-btn" id="d24-like" style="min-width:110px;">☆ 收藏 (12)</button>
      </div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d24-opt" aria-pressed="true">乐观更新: 开</button>
        <button type="button" class="demo-btn" id="d24-err" aria-pressed="false">模拟网络失败回滚: 关</button>
      </div>`;
    let opt = true, fail = false, liked = false, count = 12, busy = false, t = 0;
    const likeBtn = ctx.stage.querySelector("#d24-like"), msg = ctx.stage.querySelector("#d24-msg");
    const optBtn = ctx.controls.querySelector("#d24-opt"), errBtn = ctx.controls.querySelector("#d24-err");
    function render() {
      likeBtn.textContent = (liked ? "★ 已收藏 (" : "☆ 收藏 (") + count + ")";
      likeBtn.classList.toggle("is-primary", liked);
    }
    likeBtn.addEventListener("click", () => {
      if (busy) return;
      const prevLiked = liked, prevCount = count;
      if (opt) {
        liked = !liked; count += liked ? 1 : -1; render();
        msg.textContent = "0ms 立即生效，后台同步中..."; ctx.setBadge("0ms UI");
      } else {
        busy = true; likeBtn.disabled = true; likeBtn.textContent = "同步中..."; msg.textContent = "等待服务器返回 (800ms)..."; ctx.setBadge("WAIT");
      }
      t = window.setTimeout(() => {
        busy = false; likeBtn.disabled = false;
        if (fail) {
          liked = prevLiked; count = prevCount; render();
          msg.textContent = "网络失败 → 已自动回滚状态"; ctx.setBadge("ROLLBACK");
        } else {
          if (!opt) { liked = !liked; count += liked ? 1 : -1; render(); }
          msg.textContent = "服务端确认成功 ✓"; ctx.setBadge("SYNCED");
        }
      }, 800);
    });
    optBtn.addEventListener("click", () => { opt = !opt; optBtn.setAttribute("aria-pressed", String(opt)); optBtn.textContent = "乐观更新: " + (opt ? "开" : "关"); });
    errBtn.addEventListener("click", () => { fail = !fail; errBtn.setAttribute("aria-pressed", String(fail)); errBtn.textContent = "模拟网络失败回滚: " + (fail ? "开" : "关"); });
    ctx.onCleanup(() => window.clearTimeout(t));
  };

  // 25. 渐进式渲染 Progressive Rendering
  D[25] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d25-view" class="demo-box" style="min-height:165px;"></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d25-prog">渐进式分层渲染</button>
        <button type="button" class="demo-btn" id="d25-blk">阻塞式整页等待</button>
      </div>`;
    const view = ctx.stage.querySelector("#d25-view");
    const timers = [];
    function clearAll() { while (timers.length) window.clearTimeout(timers.pop()); }
    function run(progressive) {
      clearAll();
      if (!progressive) {
        view.innerHTML = `<div style="height:130px;display:flex;align-items:center;justify-content:center;color:#999;">阻塞加载全部资源中 (1200ms)...</div>`;
        ctx.setBadge("BLOCKING");
        timers.push(window.setTimeout(() => {
          view.innerHTML = `<div class="uiux-micro">EXHIBITION · 2026</div><h4 style="margin:6px 0;">Abyss Archive</h4><p style="margin:0 0 10px;font-size:12px;">首屏文本与高清画框在 1200ms 后才一次性出现。</p><div style="height:52px;background:#171717;color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;">HI-RES MEDIA LOADED</div>`;
          ctx.setBadge("DONE 1200ms");
        }, 1200));
        return;
      }
      ctx.setBadge("STAGE 1/3");
      view.innerHTML = `<div class="uiux-micro">EXHIBITION · 2026</div><h4 style="margin:6px 0;">Abyss Archive</h4><p style="margin:0 0 10px;font-size:12px;">核心文案 0ms 首屏直出，立即开始阅读。</p><div id="d25-m" style="height:52px;background:#e5e5e5;display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;">LOW-RES PLACEHOLDER</div>`;
      timers.push(window.setTimeout(() => {
        const m = view.querySelector("#d25-m"); if (m) { m.style.background = "#777"; m.style.color = "#fff"; m.textContent = "PROGRESSIVE PASS 2"; }
        ctx.setBadge("STAGE 2/3");
      }, 450));
      timers.push(window.setTimeout(() => {
        const m = view.querySelector("#d25-m"); if (m) { m.style.background = "#171717"; m.style.color = "#fff"; m.textContent = "HI-RES MEDIA READY ✓"; }
        ctx.setBadge("STAGE 3/3");
      }, 1100));
    }
    ctx.controls.querySelector("#d25-prog").addEventListener("click", () => run(true));
    ctx.controls.querySelector("#d25-blk").addEventListener("click", () => run(false));
    run(true);
    ctx.onCleanup(clearAll);
  };

  // 26. 多尔蒂阈值 Doherty Threshold
  D[26] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-col" style="align-items:center;gap:14px;padding:12px 0;">
        <button type="button" id="d26-btn" class="demo-btn is-primary" style="height:54px;min-width:190px;font-size:14px;">点击计数: 0</button>
        <div class="demo-tag" id="d26-zone">120ms · 心流区内 (&lt; 400ms)</div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>响应延迟</span><input type="range" id="d26-ms" min="0" max="1000" step="20" value="120"><strong class="uiux-mono" id="d26-v">120ms</strong></div>`;
    let delay = 120, n = 0; const timers = [];
    const btn = ctx.stage.querySelector("#d26-btn"), zone = ctx.stage.querySelector("#d26-zone");
    const sl = ctx.controls.querySelector("#d26-ms"), vEl = ctx.controls.querySelector("#d26-v");
    sl.addEventListener("input", () => {
      delay = Number(sl.value); vEl.textContent = delay + "ms";
      const flow = delay <= 400;
      zone.textContent = delay + "ms · " + (flow ? "心流区内 (≤ 400ms)" : "超过多尔蒂阈值 (产生明显等待感)");
      zone.classList.toggle("is-inv", !flow);
      ctx.setBadge(flow ? "FLOW" : "SLOWER");
    });
    btn.addEventListener("click", () => {
      const t = window.setTimeout(() => { n++; btn.textContent = "点击计数: " + n; }, delay);
      timers.push(t);
    });
    ctx.onCleanup(() => timers.forEach((t) => window.clearTimeout(t)));
  };

  // 27. FLIP 动画 FLIP Animation
  D[27] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d27-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
        ${["01", "02", "03", "04", "05", "06"].map((id) => `<div class="d27-c demo-box" data-id="${id}" style="padding:14px;text-align:center;font-family:var(--ux-mono);font-weight:700;">${id}</div>`).join("")}
      </div>
      <div class="demo-log" id="d27-log">点击下方按钮执行 First → Last → Invert → Play</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d27-sw">切换网格 / 列表 (FLIP)</button><button type="button" class="demo-btn" id="d27-sh">洗牌顺序 (FLIP)</button></div>`;
    const grid = ctx.stage.querySelector("#d27-grid"), log = ctx.stage.querySelector("#d27-log");
    let listMode = false;
    function flip(mutate) {
      const cards = Array.from(grid.children);
      const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
      mutate(cards);
      const deltas = [];
      cards.forEach((c) => {
        const f = first.get(c), l = c.getBoundingClientRect();
        const dx = f.left - l.left, dy = f.top - l.top;
        deltas.push(`${c.dataset.id}: Δ(${Math.round(dx)},${Math.round(dy)})`);
        c.style.transition = "none";
        c.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      void grid.offsetWidth;
      cards.forEach((c) => { c.style.transition = "transform 360ms cubic-bezier(.2,.8,.2,1)"; c.style.transform = ""; });
      log.textContent = "Invert → Play: " + deltas.slice(0, 3).join(" · ");
      ctx.setBadge("FLIP 60FPS");
    }
    ctx.controls.querySelector("#d27-sw").addEventListener("click", () => flip(() => {
      listMode = !listMode; grid.style.gridTemplateColumns = listMode ? "1fr" : "repeat(3,1fr)";
    }));
    ctx.controls.querySelector("#d27-sh").addEventListener("click", () => flip((cards) => {
      cards.sort(() => Math.random() - 0.5).forEach((c) => grid.appendChild(c));
    }));
  };

  // 28. 共享元素转场 Shared Element Transition
  D[28] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d28-root" style="position:relative;min-height:190px;border:1px solid #171717;padding:12px;">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;" id="d28-grid">
          ${["Abyss", "Minerals", "Polytope"].map((t, i) => `<button type="button" class="d28-t demo-box" data-i="${i}" style="height:82px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;text-align:left;"><span class="uiux-mono" style="font-size:10px;">0${i + 1}</span><strong>${t}</strong></button>`).join("")}
        </div>
        <div id="d28-hero" style="display:none;position:absolute;inset:0;background:#171717;color:#fff;padding:18px;flex-direction:column;justify-content:space-between;">
          <div class="demo-between"><span class="uiux-mono" id="d28-hi">01</span><button type="button" class="demo-btn" id="d28-close">(Close)</button></div>
          <div><strong id="d28-ht" style="font-size:22px;"></strong><p style="margin:6px 0 0;font-size:12px;color:#ccc;">从原卡片的精确边界无缝形变展开至此视图。</p></div>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<p class="uiux-micro uiux-muted" style="margin:0;">点击任意缩略卡体验共享主体展开与收拢。</p>`;
    const root = ctx.stage.querySelector("#d28-root"), hero = ctx.stage.querySelector("#d28-hero");
    const hi = ctx.stage.querySelector("#d28-hi"), ht = ctx.stage.querySelector("#d28-ht");
    let sourceEl = null;
    ctx.stage.querySelectorAll(".d28-t").forEach((btn) => {
      btn.addEventListener("click", () => {
        sourceEl = btn;
        const rr = root.getBoundingClientRect(), br = btn.getBoundingClientRect();
        hi.textContent = "0" + (Number(btn.dataset.i) + 1); ht.textContent = btn.querySelector("strong").textContent;
        hero.style.display = "flex"; hero.style.transition = "none";
        const sx = br.width / rr.width, sy = br.height / rr.height;
        const dx = br.left - rr.left, dy = br.top - rr.top;
        hero.style.transformOrigin = "top left";
        hero.style.transform = `translate(${dx}px,${dy}px) scale(${sx},${sy})`;
        void hero.offsetWidth;
        hero.style.transition = "transform 300ms cubic-bezier(.2,.8,.2,1)";
        hero.style.transform = "translate(0,0) scale(1,1)";
        ctx.setBadge("EXPANDED");
      });
    });
    ctx.stage.querySelector("#d28-close").addEventListener("click", () => {
      if (!sourceEl) { hero.style.display = "none"; return; }
      const rr = root.getBoundingClientRect(), br = sourceEl.getBoundingClientRect();
      hero.style.transition = "transform 240ms cubic-bezier(.2,.8,.2,1)";
      hero.style.transform = `translate(${br.left - rr.left}px,${br.top - rr.top}px) scale(${br.width / rr.width},${br.height / rr.height})`;
      window.setTimeout(() => { hero.style.display = "none"; ctx.setBadge("COLLAPSED"); }, 240);
    });
  };

  // 29. 投机性预加载 Speculative Prefetching
  D[29] = function (ctx) {
    const pages = ["Abyss Archive", "Screaming Minerals", "Polytope XIa"];
    ctx.stage.innerHTML = `
      <div class="demo-row" id="d29-links">
        ${pages.map((p, i) => `<button type="button" class="demo-btn d29-l" data-i="${i}">${p} <span class="uiux-mono" data-st></span></button>`).join("")}
      </div>
      <div class="demo-box-subtle" id="d29-out" style="min-height:76px;font-size:12px;">先悬停任一链接约 300ms 再点击，观察打开耗时降至 0ms。</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d29-tog" aria-pressed="true">悬停预加载: 开</button><button type="button" class="demo-btn" id="d29-clr">清空缓存</button></div>`;
    let prefOn = true; const cache = new Set(); const timers = [];
    const out = ctx.stage.querySelector("#d29-out");
    const links = Array.from(ctx.stage.querySelectorAll(".d29-l"));
    links.forEach((btn) => {
      const i = btn.dataset.i, st = btn.querySelector("[data-st]");
      btn.addEventListener("pointerenter", () => {
        if (!prefOn || cache.has(i)) return;
        st.textContent = "·预取中";
        timers.push(window.setTimeout(() => { cache.add(i); st.textContent = "·已缓存"; ctx.setBadge("PREFETCHED"); }, 260));
      });
      btn.addEventListener("click", () => {
        if (cache.has(i)) {
          out.innerHTML = `<strong>${pages[i]}</strong><br>命中预加载缓存 → 打开耗时 <strong class="uiux-mono">0ms</strong>`;
          ctx.setBadge("0ms HIT");
        } else {
          out.textContent = "冷启动网络拉取中 (650ms)..."; ctx.setBadge("COLD FETCH");
          timers.push(window.setTimeout(() => {
            cache.add(i); st.textContent = "·已缓存";
            out.innerHTML = `<strong>${pages[i]}</strong><br>冷请求完成 → 耗时 <strong class="uiux-mono">650ms</strong>`;
            ctx.setBadge("650ms COLD");
          }, 650));
        }
      });
    });
    const tog = ctx.controls.querySelector("#d29-tog");
    tog.addEventListener("click", () => { prefOn = !prefOn; tog.setAttribute("aria-pressed", String(prefOn)); tog.textContent = "悬停预加载: " + (prefOn ? "开" : "关"); });
    ctx.controls.querySelector("#d29-clr").addEventListener("click", () => { cache.clear(); links.forEach((b) => { b.querySelector("[data-st]").textContent = ""; }); out.textContent = "缓存已清空。"; });
    ctx.onCleanup(() => timers.forEach((t) => window.clearTimeout(t)));
  };

  // 30. 防闪烁加载延迟 Anti-Flicker Spinner Delay
  D[30] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-box" style="min-height:110px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;">
        <div id="d30-spin" style="display:none;font-family:var(--ux-mono);font-weight:700;">[ ◐ LOADING... ]</div>
        <div id="d30-res" class="uiux-small">点击下方触发快/慢请求对比闪烁</div>
      </div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn" id="d30-fast">触发极快请求 (90ms)</button>
        <button type="button" class="demo-btn" id="d30-slow">触发慢请求 (650ms)</button>
        <button type="button" class="demo-btn is-primary" id="d30-tog" aria-pressed="true">防闪烁延迟 (200ms): 开</button>
      </div>`;
    let guard = true, tShow = 0, tDone = 0;
    const spin = ctx.stage.querySelector("#d30-spin"), res = ctx.stage.querySelector("#d30-res"), tog = ctx.controls.querySelector("#d30-tog");
    function run(ms) {
      window.clearTimeout(tShow); window.clearTimeout(tDone);
      let showedAt = 0; spin.style.display = "none"; res.textContent = "请求中...";
      if (!guard) { spin.style.display = "block"; showedAt = performance.now(); }
      else { tShow = window.setTimeout(() => { spin.style.display = "block"; showedAt = performance.now(); }, 200); }
      tDone = window.setTimeout(() => {
        window.clearTimeout(tShow);
        const finish = () => { spin.style.display = "none"; res.textContent = `完成 (${ms}ms) · ` + (showedAt ? "已平稳展示加载态" : "全程零闪烁直出结果 ✓"); ctx.setBadge(showedAt ? "SHOWN" : "NO FLASH"); };
        if (guard && showedAt > 0) {
          const rem = Math.max(0, 380 - (performance.now() - showedAt));
          tDone = window.setTimeout(finish, rem);
        } else finish();
      }, ms);
    }
    ctx.controls.querySelector("#d30-fast").addEventListener("click", () => run(90));
    ctx.controls.querySelector("#d30-slow").addEventListener("click", () => run(650));
    tog.addEventListener("click", () => { guard = !guard; tog.setAttribute("aria-pressed", String(guard)); tog.textContent = "防闪烁延迟 (200ms): " + (guard ? "开" : "关"); });
    ctx.onCleanup(() => { window.clearTimeout(tShow); window.clearTimeout(tDone); });
  };
})();
