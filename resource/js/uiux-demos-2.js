/* ==========================================================================
   UI/UX Interactive Demos Part 2: Terms 031–066
   Cat 3: 状态管理 (31–40) | Cat 4: 架构可靠性 (41–52) | Cat 5: 人机交互 (53–66)
   ========================================================================== */
(function () {
  "use strict";
  const D = (window.UIUX_DEMOS = window.UIUX_DEMOS || {});

  // 31. 滚动锚定 Scroll Anchoring
  D[31] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d31-feed" style="height:190px;overflow-y:auto;border:1px solid #171717;padding:10px;overflow-anchor:none;">
        <div id="d31-top"></div>
        ${Array.from({ length: 16 }, (_, i) => `<p style="margin:0 0 10px;padding:6px 8px;border:1px solid ${i === 7 ? "#171717" : "#eee"};background:${i === 7 ? "#f5f5f5" : "#fff"};font-size:12px;">第 ${i + 1} 段 · ${i === 7 ? "★ 你的当前阅读位置" : "滚动阅读正文内容..."}</p>`).join("")}
      </div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" id="d31-add">+ 顶部插入 70px 横幅</button>
        <button type="button" class="demo-btn is-primary" id="d31-tog" aria-pressed="true">滚动锚定补偿: 开</button>
      </div>`;
    const feed = ctx.stage.querySelector("#d31-feed"), topSlot = ctx.stage.querySelector("#d31-top"), tog = ctx.controls.querySelector("#d31-tog");
    let anchorOn = true, n = 0;
    feed.scrollTop = 240;
    ctx.controls.querySelector("#d31-add").addEventListener("click", () => {
      n++; const banner = document.createElement("div");
      banner.style.cssText = "height:64px;margin-bottom:8px;border:1px solid #171717;background:#171717;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;";
      banner.textContent = "新插入的顶部通知横幅 #" + n;
      const prevH = feed.scrollHeight;
      topSlot.prepend(banner);
      if (anchorOn) feed.scrollTop += (feed.scrollHeight - prevH);
      ctx.setBadge(anchorOn ? "ANCHORED" : "JUMPED!");
    });
    tog.addEventListener("click", () => { anchorOn = !anchorOn; tog.setAttribute("aria-pressed", String(anchorOn)); tog.textContent = "滚动锚定补偿: " + (anchorOn ? "开" : "关"); });
  };

  // 32. 滚动位置恢复 Scroll Restoration
  D[32] = function (ctx) {
    ctx.stage.innerHTML = `
      <div id="d32-list" style="height:190px;overflow-y:auto;border:1px solid #171717;padding:8px;">
        ${Array.from({ length: 30 }, (_, i) => `<button type="button" class="d32-it" data-i="${i + 1}" style="display:flex;justify-content:space-between;width:100%;padding:8px;border:0;border-bottom:1px solid #eee;background:#fff;cursor:pointer;font-size:12px;"><span>作品条目 #${String(i + 1).padStart(2, "0")}</span><span>→</span></button>`).join("")}
      </div>
      <div id="d32-det" style="display:none;height:190px;border:1px solid #171717;padding:16px;flex-direction:column;justify-content:space-between;background:#fafafa;">
        <div><strong id="d32-title"></strong><p style="font-size:12px;margin:8px 0 0;">点击下方返回，观察列表是否回到离开时的精确像素位置。</p></div>
        <button type="button" class="demo-btn is-primary" id="d32-back">← 返回列表</button>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d32-tog" aria-pressed="true">滚动位置恢复: 开</button><span class="demo-stat">已保存 scrollTop <strong id="d32-st">0px</strong></span></div>`;
    const list = ctx.stage.querySelector("#d32-list"), det = ctx.stage.querySelector("#d32-det"), title = ctx.stage.querySelector("#d32-title"), stEl = ctx.controls.querySelector("#d32-st"), tog = ctx.controls.querySelector("#d32-tog");
    let restore = true, savedY = 0;
    list.querySelectorAll(".d32-it").forEach((b) => {
      b.addEventListener("click", () => {
        savedY = list.scrollTop; stEl.textContent = Math.round(savedY) + "px";
        title.textContent = "详情页 · 作品条目 #" + b.dataset.i;
        list.style.display = "none"; det.style.display = "flex"; ctx.setBadge("DETAIL");
      });
    });
    ctx.stage.querySelector("#d32-back").addEventListener("click", () => {
      det.style.display = "none"; list.style.display = "block";
      list.scrollTop = restore ? savedY : 0;
      ctx.setBadge(restore ? "RESTORED" : "RESET TOP");
    });
    tog.addEventListener("click", () => { restore = !restore; tog.setAttribute("aria-pressed", String(restore)); tog.textContent = "滚动位置恢复: " + (restore ? "开" : "关"); });
  };

  // 33. 状态持久化 State Persistence
  D[33] = function (ctx) {
    const KEY = "ychen.demo33";
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { density: "Compact", grid: true }; } catch (_) { return { density: "Compact", grid: true }; } };
    let persisted = load(), volatile = "默认未保存草稿";
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-box" style="display:flex;flex-direction:column;gap:10px;">
          <div class="demo-between"><span class="uiux-micro">持久化配置 (localStorage)</span><span class="demo-tag is-inv">${persisted.density} · ${persisted.grid ? "GRID" : "LIST"}</span></div>
          <div class="demo-row">
            <button type="button" class="demo-btn" id="d33-den">切换密度</button>
            <button type="button" class="demo-btn" id="d33-lay">切换视图</button>
          </div>
          <div class="demo-box-subtle"><span class="uiux-micro uiux-muted">内存易失状态：</span><input class="demo-input" id="d33-vol" value="${volatile}" style="margin-top:6px;"></div>
        </div>`;
      ctx.stage.querySelector("#d33-den").addEventListener("click", () => { persisted.density = persisted.density === "Compact" ? "Spacious" : "Compact"; try { localStorage.setItem(KEY, JSON.stringify(persisted)); } catch (_) {} render(); });
      ctx.stage.querySelector("#d33-lay").addEventListener("click", () => { persisted.grid = !persisted.grid; try { localStorage.setItem(KEY, JSON.stringify(persisted)); } catch (_) {} render(); });
      ctx.stage.querySelector("#d33-vol").addEventListener("input", (e) => { volatile = e.target.value; });
    }
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d33-rel">模拟刷新重载页面</button></div>`;
    ctx.controls.querySelector("#d33-rel").addEventListener("click", () => { persisted = load(); volatile = "默认未保存草稿"; render(); ctx.setBadge("RELOADED"); });
    render();
  };

  // 34. 状态恢复 State Restoration
  D[34] = function (ctx) {
    const KEY = "ychen.demo34";
    let state = { step: 2, note: "草稿：在展厅南墙布置 3 台投影仪..." };
    try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s) state = s; } catch (_) {}
    function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
    function render(msg) {
      ctx.stage.innerHTML = `
        <div class="demo-row">${[1, 2, 3].map((n) => `<button type="button" class="demo-btn ${state.step === n ? "is-primary" : ""}" data-s="${n}">步骤 ${n}</button>`).join("")}</div>
        <textarea id="d34-ta" class="demo-input" style="height:90px;padding:8px;resize:none;">${state.note}</textarea>
        <div class="uiux-micro uiux-muted">${msg || "实时快照已记录至会话存储"}</div>`;
      ctx.stage.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { state.step = Number(b.dataset.s); save(); render(); }));
      ctx.stage.querySelector("#d34-ta").addEventListener("input", (e) => { state.note = e.target.value; save(); });
    }
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d34-cr">模拟应用崩溃并恢复现场</button></div>`;
    ctx.controls.querySelector("#d34-cr").addEventListener("click", () => {
      ctx.stage.innerHTML = `<div class="demo-box" style="text-align:center;padding:40px 12px;background:#171717;color:#fff;">PROCESS CRASHED — 正在重开应用...</div>`;
      ctx.setBadge("RESTORING");
      window.setTimeout(() => {
        try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s) state = s; } catch (_) {}
        render("✓ 已无缝恢复到步骤 " + state.step + " 与未提交草稿"); ctx.setBadge("RESTORED");
      }, 600);
    });
    render();
  };

  // 35. 焦点管理 Focus Management
  D[35] = function (ctx) {
    let items = ["检查对比度", "校准字体超调", "补充键盘快捷键", "测试移动端触控热区"];
    let smart = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d35-tog" aria-pressed="true">删除后自动移交焦点: 开</button><button type="button" class="demo-btn" id="d35-rst">重置列表</button></div>`;
    function render(focusIdx) {
      ctx.stage.innerHTML = `<div class="demo-col" id="d35-list">${items.length ? items.map((t, i) => `<div class="demo-box demo-between"><span style="font-size:13px;">${t}</span><button type="button" class="demo-btn d35-del" data-i="${i}">删除</button></div>`).join("") : `<div class="demo-box-subtle" tabindex="-1" id="d35-empty">列表已空 · 焦点安全接管至此</div>`}</div>`;
      ctx.stage.querySelectorAll(".d35-del").forEach((b) => {
        b.addEventListener("click", () => {
          const i = Number(b.dataset.i); items.splice(i, 1);
          render(smart ? Math.min(i, items.length - 1) : -99);
          ctx.setBadge(smart ? "FOCUS HANDOFF" : "FOCUS LOST");
        });
      });
      if (focusIdx >= 0) { const target = ctx.stage.querySelectorAll(".d35-del")[focusIdx]; if (target) target.focus(); }
      else if (focusIdx === -1) { const emp = ctx.stage.querySelector("#d35-empty"); if (emp) emp.focus(); }
    }
    const tog = ctx.controls.querySelector("#d35-tog");
    tog.addEventListener("click", () => { smart = !smart; tog.setAttribute("aria-pressed", String(smart)); tog.textContent = "删除后自动移交焦点: " + (smart ? "开" : "关"); });
    ctx.controls.querySelector("#d35-rst").addEventListener("click", () => { items = ["检查对比度", "校准字体超调", "补充键盘快捷键", "测试移动端触控热区"]; render(-99); });
    render(-99);
  };

  // 36. 任务恢复延迟 Resumption Lag
  D[36] = function (ctx) {
    ctx.stage.innerHTML = `
      <div style="position:relative;">
        <div class="demo-col" id="d36-fields">
          ${["项目名称", "展览地点", "作品尺寸", "技术媒介"].map((lbl, i) => `<label style="display:flex;align-items:center;gap:10px;font-size:12px;"><span style="width:64px;">${lbl}</span><input class="demo-input d36-in" data-i="${i}" placeholder="在此输入..."></label>`).join("")}
        </div>
        <div id="d36-modal" style="display:none;position:absolute;inset:0;background:#171717;color:#fff;padding:18px;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
          <strong>突发性通知打断!</strong><span class="uiux-micro">请回复确认以继续原任务</span>
          <button type="button" class="demo-btn" id="d36-ok">关闭通知返回原任务</button>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d36-int">模拟外部通知打断</button><button type="button" class="demo-btn is-primary" id="d36-anc" aria-pressed="true">返回高亮锚点提示: 开</button></div>`;
    let lastIn = ctx.stage.querySelector(".d36-in"), anc = true;
    const modal = ctx.stage.querySelector("#d36-modal");
    ctx.stage.querySelectorAll(".d36-in").forEach((inp) => inp.addEventListener("focus", () => { lastIn = inp; }));
    ctx.controls.querySelector("#d36-int").addEventListener("click", () => { modal.style.display = "flex"; ctx.setBadge("INTERRUPTED"); });
    ctx.stage.querySelector("#d36-ok").addEventListener("click", () => {
      modal.style.display = "none";
      if (anc && lastIn) {
        lastIn.focus(); lastIn.style.outline = "3px solid #171717"; lastIn.style.background = "#f0f0f0";
        window.setTimeout(() => { lastIn.style.outline = ""; lastIn.style.background = "#fff"; }, 1100);
        ctx.setBadge("ANCHOR RESUME");
      } else { ctx.setBadge("NO ANCHOR"); }
    });
    const ancBtn = ctx.controls.querySelector("#d36-anc");
    ancBtn.addEventListener("click", () => { anc = !anc; ancBtn.setAttribute("aria-pressed", String(anc)); ancBtn.textContent = "返回高亮锚点提示: " + (anc ? "开" : "关"); });
  };

  // 37. 焦点陷阱 Focus Trap
  D[37] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-row" style="margin-bottom:10px;"><button type="button" class="demo-btn" id="d37-bg1">背景按钮 A</button><button type="button" class="demo-btn" id="d37-bg2">背景按钮 B</button></div>
      <div id="d37-dlg" class="demo-box" style="border-width:2px;background:#fafafa;">
        <div class="uiux-micro" style="margin-bottom:8px;">迷你模态框 (在框内连续按 Tab 测试)</div>
        <div class="demo-row"><input class="demo-input" placeholder="框内输入框" style="flex:1;"><button type="button" class="demo-btn">确认</button><button type="button" class="demo-btn">取消</button></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d37-tog" aria-pressed="true">焦点陷阱 Focus Trap: 开</button><span class="demo-stat">当前焦点 <strong id="d37-cur">-</strong></span></div>`;
    let trap = true;
    const dlg = ctx.stage.querySelector("#d37-dlg"), cur = ctx.controls.querySelector("#d37-cur"), tog = ctx.controls.querySelector("#d37-tog");
    dlg.addEventListener("keydown", (e) => {
      if (!trap || e.key !== "Tab") return;
      const fs = Array.from(dlg.querySelectorAll("input,button"));
      const first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    const onFoc = () => {
      const a = document.activeElement;
      if (ctx.stage.contains(a)) {
        const inside = dlg.contains(a);
        cur.textContent = inside ? "模态框内 ✓" : "逃逸至背景!";
        ctx.setBadge(inside ? "TRAPPED" : "ESCAPED!");
      }
    };
    ctx.stage.addEventListener("focusin", onFoc);
    tog.addEventListener("click", () => { trap = !trap; tog.setAttribute("aria-pressed", String(trap)); tog.textContent = "焦点陷阱 Focus Trap: " + (trap ? "开" : "关"); });
  };

  // 38. 焦点归还 Focus Return
  D[38] = function (ctx) {
    ctx.stage.innerHTML = `
      <div style="position:relative;min-height:160px;">
        <div class="demo-row" style="gap:10px;">
          ${["触发按钮 1", "触发按钮 2", "触发按钮 3", "触发按钮 4"].map((t) => `<button type="button" class="demo-btn d38-tr">${t}</button>`).join("")}
        </div>
        <div id="d38-pop" style="display:none;margin-top:14px;" class="demo-box">
          <div class="demo-between"><strong>已打开配置抽屉</strong><button type="button" class="demo-btn is-primary" id="d38-cl">关闭 (Esc)</button></div>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d38-tog" aria-pressed="true">关闭后归还焦点: 开</button><span class="demo-stat">归还目标 <strong id="d38-tgt">-</strong></span></div>`;
    let ret = true, trigger = null;
    const pop = ctx.stage.querySelector("#d38-pop"), cl = ctx.stage.querySelector("#d38-cl"), tgt = ctx.controls.querySelector("#d38-tgt"), tog = ctx.controls.querySelector("#d38-tog");
    ctx.stage.querySelectorAll(".d38-tr").forEach((b) => {
      b.addEventListener("click", () => { trigger = b; pop.style.display = "block"; cl.focus(); ctx.setBadge("OPENED"); });
    });
    function close() {
      pop.style.display = "none";
      if (ret && trigger) { trigger.focus(); tgt.textContent = trigger.textContent + " ✓"; ctx.setBadge("RETURNED"); }
      else { tgt.textContent = "未归还 (丢失)"; ctx.setBadge("LOST"); }
    }
    cl.addEventListener("click", close);
    pop.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    tog.addEventListener("click", () => { ret = !ret; tog.setAttribute("aria-pressed", String(ret)); tog.textContent = "关闭后归还焦点: " + (ret ? "开" : "关"); });
  };

  // 39. 漫游索引 Roving Tabindex
  D[39] = function (ctx) {
    const tools = ["选择", "矩形", "线条", "文本", "裁切", "缩放"];
    ctx.stage.innerHTML = `
      <div role="toolbar" id="d39-tb" class="demo-row" style="gap:6px;">
        ${tools.map((t, i) => `<button type="button" class="demo-btn d39-b" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${t} <sub class="uiux-mono">${i === 0 ? "0" : "-1"}</sub></button>`).join("")}
      </div>
      <div class="uiux-micro uiux-muted" style="margin-top:10px;">点中任一工具后按 ← / → 方向键，注意下标中仅当前项为 tabindex="0"。</div>`;
    ctx.controls.innerHTML = `<span class="demo-stat">激活工具 <strong id="d39-act">选择 (tabindex=0)</strong></span>`;
    const btns = Array.from(ctx.stage.querySelectorAll(".d39-b"));
    const act = ctx.controls.querySelector("#d39-act");
    function setActive(idx) {
      btns.forEach((b, i) => {
        b.tabIndex = i === idx ? 0 : -1;
        b.classList.toggle("is-primary", i === idx);
        b.querySelector("sub").textContent = i === idx ? "0" : "-1";
      });
      btns[idx].focus(); act.textContent = tools[idx] + " (tabindex=0)"; ctx.setBadge(tools[idx]);
    }
    btns.forEach((b, i) => {
      b.addEventListener("click", () => setActive(i));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); setActive((i + 1) % btns.length); }
        if (e.key === "ArrowLeft") { e.preventDefault(); setActive((i - 1 + btns.length) % btns.length); }
      });
    });
    btns[0].classList.add("is-primary");
  };

  // 40. URL 状态真源 URL as State
  D[40] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" data-c="all">全部</button>
        <button type="button" class="demo-btn" data-c="photo">摄影</button>
        <button type="button" class="demo-btn" data-c="install">装置</button>
        <button type="button" class="demo-btn" id="d40-sort">排序: 最新</button>
      </div>
      <input class="demo-input" id="d40-q" placeholder="搜索关键词...">
      <div class="demo-box-subtle uiux-mono" id="d40-url" style="font-size:11px;word-break:break-all;">?cat=all&amp;sort=desc</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d40-load">从预设分享链接还原状态</button></div>`;
    let st = { cat: "all", sort: "desc", q: "" };
    const urlEl = ctx.stage.querySelector("#d40-url"), qEl = ctx.stage.querySelector("#d40-q"), sBtn = ctx.stage.querySelector("#d40-sort");
    function sync() {
      const p = new URLSearchParams();
      p.set("cat", st.cat); p.set("sort", st.sort); if (st.q) p.set("q", st.q);
      urlEl.textContent = "https://ylianchen.github.io/work?" + p.toString();
      ctx.stage.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("is-primary", b.dataset.c === st.cat));
      sBtn.textContent = "排序: " + (st.sort === "desc" ? "最新" : "最早");
      qEl.value = st.q; ctx.setBadge("?" + p.toString());
    }
    ctx.stage.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { st.cat = b.dataset.c; sync(); }));
    sBtn.addEventListener("click", () => { st.sort = st.sort === "desc" ? "asc" : "desc"; sync(); });
    qEl.addEventListener("input", () => { st.q = qEl.value.trim(); sync(); });
    ctx.controls.querySelector("#d40-load").addEventListener("click", () => {
      const p = new URLSearchParams("cat=install&sort=asc&q=abyss");
      st = { cat: p.get("cat"), sort: p.get("sort"), q: p.get("q") }; sync();
    });
    sync();
  };

  // 41. 优雅降级 Graceful Degradation
  D[41] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d41-out" class="demo-box" style="min-height:150px;display:flex;align-items:center;justify-content:center;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" data-t="high">高配 (实时粒子)</button><button type="button" class="demo-btn" data-t="mid">低功耗 (静态 SVG)</button><button type="button" class="demo-btn" data-t="low">极简文本兜底</button></div>`;
    const out = ctx.stage.querySelector("#d41-out");
    let raf = 0;
    function setTier(t) {
      cancelAnimationFrame(raf);
      ctx.controls.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("is-primary", b.dataset.t === t));
      ctx.setBadge(t.toUpperCase());
      if (t === "high") {
        out.innerHTML = `<canvas id="d41-c" style="width:100%;height:120px;display:block;"></canvas>`;
        const c = out.querySelector("#d41-c"); c.width = 360; c.height = 120; const g = c.getContext("2d");
        let a = 0;
        const loop = () => {
          a += 0.04; g.fillStyle = "#fff"; g.fillRect(0, 0, 360, 120); g.fillStyle = "#171717";
          for (let i = 0; i < 24; i++) { const x = 20 + i * 14, y = 60 + Math.sin(a + i * 0.4) * 32; g.fillRect(x, y, 6, 6); }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } else if (t === "mid") {
        out.innerHTML = `<svg width="260" height="80" viewBox="0 0 260 80"><path d="M10 40 Q 70 5, 130 40 T 250 40" fill="none" stroke="#171717" stroke-width="2"/><text x="130" y="72" text-anchor="middle" font-size="11" font-family="monospace">STATIC VECTOR FALLBACK</text></svg>`;
      } else {
        out.innerHTML = `<div class="uiux-mono" style="font-size:12px;">[Signal Waveform: Active · Peak 1.0 · Zero JS Required]</div>`;
      }
    }
    ctx.controls.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => setTier(b.dataset.t)));
    setTier("high");
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 42. 渐进增强 Progressive Enhancement
  D[42] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d42-box" style="min-height:140px;padding:12px;border:1px solid #171717;"></div>`;
    ctx.controls.innerHTML = `
      <div class="demo-row">
        <button type="button" class="demo-btn is-primary" disabled>Layer 1: 语义 HTML ✓</button>
        <button type="button" class="demo-btn is-primary" id="d42-css" aria-pressed="true">+ Layer 2: CSS 排版</button>
        <button type="button" class="demo-btn is-primary" id="d42-js" aria-pressed="true">+ Layer 3: JS 即时校验</button>
      </div>`;
    let cssOn = true, jsOn = true;
    const box = ctx.stage.querySelector("#d42-box");
    function render() {
      box.innerHTML = `<form id="d42-f" style="${cssOn ? "display:flex;gap:8px;align-items:center;" : ""}"><input type="email" required placeholder="name@domain.com" style="${cssOn ? "flex:1;height:36px;padding:0 10px;border:1px solid #171717;" : ""}"><button type="submit" style="${cssOn ? "height:36px;padding:0 14px;background:#171717;color:#fff;border:0;cursor:pointer;" : ""}">订阅</button></form><div id="d42-m" style="margin-top:8px;font-size:12px;color:#555;">当前层级：HTML${cssOn ? " + CSS" : ""}${jsOn ? " + JS" : ""}</div>`;
      box.querySelector("#d42-f").addEventListener("submit", (e) => {
        e.preventDefault();
        box.querySelector("#d42-m").textContent = jsOn ? "JS 异步提交成功 (无刷新 ✓)" : "原生 HTML 表单提交成功 (基础保底可用 ✓)";
        ctx.setBadge(jsOn ? "ENHANCED" : "CORE HTML");
      });
    }
    const cb = ctx.controls.querySelector("#d42-css"), jb = ctx.controls.querySelector("#d42-js");
    cb.addEventListener("click", () => { cssOn = !cssOn; cb.setAttribute("aria-pressed", String(cssOn)); render(); });
    jb.addEventListener("click", () => { jsOn = !jsOn; jb.setAttribute("aria-pressed", String(jsOn)); render(); });
    render();
  };

  // 43. 本地优先 Local-First
  D[43] = function (ctx) {
    let notes = ["校准投影帧率", "归档 2026 摄影胶片"];
    let pending = 0, t = 0;
    ctx.stage.innerHTML = `<div class="demo-row"><input class="demo-input" id="d43-in" placeholder="输入笔记回车即刻本地落盘..." style="flex:1;"><button type="button" class="demo-btn is-primary" id="d43-add">添加</button></div><div id="d43-list" class="demo-col" style="margin-top:8px;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">本地写入 <strong>0ms</strong></span><span class="demo-stat">后台同步队列 <strong id="d43-q">0</strong></span></div>`;
    const list = ctx.stage.querySelector("#d43-list"), inp = ctx.stage.querySelector("#d43-in"), qEl = ctx.controls.querySelector("#d43-q");
    function render() { list.innerHTML = notes.map((n) => `<div class="demo-box-subtle" style="font-size:12px;">✓ ${n}</div>`).join(""); qEl.textContent = String(pending); }
    function add() {
      const v = inp.value.trim(); if (!v) return;
      notes.unshift(v); inp.value = ""; pending++; render(); ctx.setBadge("LOCAL 0ms");
      window.clearTimeout(t);
      t = window.setTimeout(() => { pending = 0; render(); ctx.setBadge("CLOUD SYNCED"); }, 1100);
    }
    ctx.stage.querySelector("#d43-add").addEventListener("click", add);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    render();
    ctx.onCleanup(() => window.clearTimeout(t));
  };

  // 44. 离线优先 Offline-First
  D[44] = function (ctx) {
    let online = true, queue = [], items = ["已完成：主页交互重构"];
    ctx.stage.innerHTML = `<div class="demo-row"><input class="demo-input" id="d44-in" placeholder="断网也能继续添加任务..." style="flex:1;"><button type="button" class="demo-btn is-primary" id="d44-add">记录</button></div><div id="d44-list" class="demo-col" style="margin-top:8px;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d44-net" aria-pressed="true">网络状态: 在线 ONLINE</button><span class="demo-stat">待同步队列 <strong id="d44-q">0</strong></span></div>`;
    const list = ctx.stage.querySelector("#d44-list"), inp = ctx.stage.querySelector("#d44-in"), qEl = ctx.controls.querySelector("#d44-q"), netBtn = ctx.controls.querySelector("#d44-net");
    function render() {
      list.innerHTML = items.map((x) => `<div class="demo-box-subtle" style="font-size:12px;">${x}</div>`).join("");
      qEl.textContent = String(queue.length);
    }
    function add() {
      const v = inp.value.trim(); if (!v) return; inp.value = "";
      if (online) { items.unshift("✓ [已同步] " + v); ctx.setBadge("SYNCED"); }
      else { queue.push(v); items.unshift("◷ [离线暂存] " + v); ctx.setBadge("QUEUED " + queue.length); }
      render();
    }
    ctx.stage.querySelector("#d44-add").addEventListener("click", add);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    netBtn.addEventListener("click", () => {
      online = !online; netBtn.setAttribute("aria-pressed", String(online));
      netBtn.textContent = online ? "网络状态: 在线 ONLINE" : "网络状态: 离线 OFFLINE";
      if (online && queue.length) {
        items = items.map((s) => s.replace("◷ [离线暂存]", "✓ [重连已同步]"));
        queue = []; ctx.setBadge("FLUSHED ✓"); render();
      } else { ctx.setBadge(online ? "ONLINE" : "OFFLINE"); }
    });
    render();
  };

  // 45. 幂等性 Idempotency
  D[45] = function (ctx) {
    let idem = true, clicks = 0, charged = 0, key = "tx_" + Math.floor(Math.random() * 9000 + 1000);
    ctx.stage.innerHTML = `
      <div class="demo-col" style="align-items:center;gap:12px;">
        <button type="button" class="demo-btn is-primary" id="d45-pay" style="height:46px;min-width:200px;">疯狂连点：提交扣款 ¥49</button>
        <div class="demo-row"><span class="demo-stat">点击次数 <strong id="d45-c">0</strong></span><span class="demo-stat">实际扣款 <strong id="d45-ch">0 次 (¥0)</strong></span></div>
        <div class="uiux-mono uiux-muted" style="font-size:11px;" id="d45-k">Idempotency-Key: ${key}</div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d45-tog" aria-pressed="true">幂等键去重: 开</button><button type="button" class="demo-btn" id="d45-rst">新订单重置</button></div>`;
    const cEl = ctx.stage.querySelector("#d45-c"), chEl = ctx.stage.querySelector("#d45-ch"), kEl = ctx.stage.querySelector("#d45-k"), tog = ctx.controls.querySelector("#d45-tog");
    const processed = new Set();
    ctx.stage.querySelector("#d45-pay").addEventListener("click", () => {
      clicks++; cEl.textContent = String(clicks);
      if (idem && processed.has(key)) { ctx.setBadge("DEDUPED ✓"); return; }
      processed.add(key); charged++; chEl.textContent = `${charged} 次 (¥${charged * 49})`;
      ctx.setBadge(charged > 1 ? "DOUBLE CHARGE!" : "CHARGED ONCE");
    });
    tog.addEventListener("click", () => { idem = !idem; tog.setAttribute("aria-pressed", String(idem)); tog.textContent = "幂等键去重: " + (idem ? "开" : "关"); });
    ctx.controls.querySelector("#d45-rst").addEventListener("click", () => {
      clicks = 0; charged = 0; processed.clear(); key = "tx_" + Math.floor(Math.random() * 9000 + 1000);
      cEl.textContent = "0"; chEl.textContent = "0 次 (¥0)"; kEl.textContent = "Idempotency-Key: " + key;
    });
  };

  // 46. 竞态条件 Race Condition
  D[46] = function (ctx) {
    let guard = true, seq = 0; const timers = [];
    ctx.stage.innerHTML = `
      <div class="demo-row"><button type="button" class="demo-btn" id="d46-a">1. 发起慢搜索 “A” (900ms)</button><button type="button" class="demo-btn is-primary" id="d46-b">2. 立刻发起快搜索 “B” (160ms)</button></div>
      <div class="demo-box" style="margin-top:8px;"><span class="uiux-micro uiux-muted">当前界面显示结果：</span><div id="d46-res" style="font-size:16px;font-weight:700;margin-top:4px;">等待查询</div></div>
      <div class="demo-log" id="d46-log">请先点 1，再立刻点 2 观察 900ms 后旧响应是否覆写新结果。</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d46-tog" aria-pressed="true">请求序号/Abort 防护: 开</button></div>`;
    const res = ctx.stage.querySelector("#d46-res"), log = ctx.stage.querySelector("#d46-log"), tog = ctx.controls.querySelector("#d46-tog");
    const lines = [];
    function fire(label, ms) {
      const id = ++seq; lines.unshift(`#${id} 请求 "${label}" (${ms}ms)...`); log.textContent = lines.slice(0, 5).join("\n");
      timers.push(window.setTimeout(() => {
        if (guard && id !== seq) {
          lines.unshift(`#${id} 晚到响应 "${label}" 已被丢弃 ✓`); log.textContent = lines.slice(0, 5).join("\n");
          ctx.setBadge("STALE DROPPED"); return;
        }
        res.textContent = `搜索 "${label}" 的结果` + (id !== seq ? " (⚠ 被旧请求错覆!)" : " ✓");
        lines.unshift(`#${id} 渲染 "${label}"`); log.textContent = lines.slice(0, 5).join("\n");
        ctx.setBadge(id !== seq ? "RACE BUG!" : "RESULT " + label);
      }, ms));
    }
    ctx.stage.querySelector("#d46-a").addEventListener("click", () => fire("A", 900));
    ctx.stage.querySelector("#d46-b").addEventListener("click", () => fire("B", 160));
    tog.addEventListener("click", () => { guard = !guard; tog.setAttribute("aria-pressed", String(guard)); tog.textContent = "请求序号/Abort 防护: " + (guard ? "开" : "关"); });
    ctx.onCleanup(() => timers.forEach((t) => window.clearTimeout(t)));
  };

  // 47. 最终一致性 Eventual Consistency
  D[47] = function (ctx) {
    let a = 10, b = 10;
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="demo-box" style="text-align:center;"><div class="uiux-micro">NODE A (桌面端)</div><div id="d47-a" class="uiux-h1" style="font-size:32px;margin:8px 0;">10</div><button type="button" class="demo-btn" id="d47-pa">+1 写入</button></div>
        <div class="demo-box" style="text-align:center;"><div class="uiux-micro">NODE B (移动端)</div><div id="d47-b" class="uiux-h1" style="font-size:32px;margin:8px 0;">10</div><button type="button" class="demo-btn" id="d47-pb">+2 写入</button></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d47-sync">触发双端同步收敛</button><span class="demo-stat">状态 <strong id="d47-st">一致</strong></span></div>`;
    const aEl = ctx.stage.querySelector("#d47-a"), bEl = ctx.stage.querySelector("#d47-b"), st = ctx.controls.querySelector("#d47-st");
    let deltaA = 0, deltaB = 0;
    function draw() { aEl.textContent = String(a); bEl.textContent = String(b); st.textContent = a === b ? "已收敛一致 ✓" : "短暂分歧 (待同步)"; ctx.setBadge(a === b ? "CONSISTENT" : "DIVERGED"); }
    ctx.stage.querySelector("#d47-pa").addEventListener("click", () => { a += 1; deltaA += 1; draw(); });
    ctx.stage.querySelector("#d47-pb").addEventListener("click", () => { b += 2; deltaB += 2; draw(); });
    ctx.controls.querySelector("#d47-sync").addEventListener("click", () => {
      const merged = (a - deltaA) + deltaA + deltaB; a = merged; b = merged; deltaA = 0; deltaB = 0; draw();
    });
  };

  // 48. 有限状态机 Finite State Machine
  D[48] = function (ctx) {
    const trans = { IDLE: { FETCH: "LOADING" }, LOADING: { RESOLVE: "SUCCESS", REJECT: "ERROR" }, SUCCESS: { RESET: "IDLE" }, ERROR: { RETRY: "LOADING", RESET: "IDLE" } };
    let st = "IDLE";
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;" id="d48-nodes">
        ${["IDLE", "LOADING", "SUCCESS", "ERROR"].map((s) => `<div class="demo-box d48-n" data-s="${s}" style="text-align:center;font-family:var(--ux-mono);font-size:11px;font-weight:700;">${s}</div>`).join("")}
      </div>
      <div class="demo-log" id="d48-log">当前状态: IDLE · 非法事件将被自动拒绝</div>`;
    ctx.controls.innerHTML = `<div class="demo-row">${["FETCH", "RESOLVE", "REJECT", "RETRY", "RESET"].map((ev) => `<button type="button" class="demo-btn d48-e" data-e="${ev}">${ev}</button>`).join("")}</div>`;
    const log = ctx.stage.querySelector("#d48-log");
    function draw(msg) {
      ctx.stage.querySelectorAll(".d48-n").forEach((n) => {
        const active = n.dataset.s === st;
        n.style.background = active ? "#171717" : "#fff"; n.style.color = active ? "#fff" : "#171717";
      });
      ctx.controls.querySelectorAll(".d48-e").forEach((b) => {
        const ok = Boolean(trans[st][b.dataset.e]);
        b.classList.toggle("is-primary", ok);
      });
      if (msg) log.textContent = msg;
      ctx.setBadge(st);
    }
    ctx.controls.querySelectorAll(".d48-e").forEach((b) => {
      b.addEventListener("click", () => {
        const ev = b.dataset.e, next = trans[st][ev];
        if (!next) { draw(`✗ 非法转移：在 ${st} 状态下不能触发 ${ev}`); return; }
        const prev = st; st = next; draw(`✓ ${prev} --[${ev}]--> ${st}`);
      });
    });
    draw();
  };

  // 49. CRDT 协同 CRDT Collaboration
  D[49] = function (ctx) {
    let setA = new Set(["网格规范", "字体对齐"]), setB = new Set(["网格规范", "字体对齐"]), split = true;
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="demo-box"><div class="uiux-micro">协作者 A</div><div id="d49-a" style="font-size:12px;margin:8px 0;min-height:56px;"></div><button type="button" class="demo-btn" id="d49-aa">+ 添加“热区”</button></div>
        <div class="demo-box"><div class="uiux-micro">协作者 B</div><div id="d49-b" style="font-size:12px;margin:8px 0;min-height:56px;"></div><button type="button" class="demo-btn" id="d49-bb">+ 添加“暗色”</button></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d49-m">重连并 CRDT 无冲突合并</button><span class="uiux-micro uiux-muted">G-Set 满足交换律与幂等律</span></div>`;
    const aEl = ctx.stage.querySelector("#d49-a"), bEl = ctx.stage.querySelector("#d49-b");
    let ca = 1, cb = 1;
    function draw() {
      aEl.innerHTML = Array.from(setA).map((x) => `• ${x}`).join("<br>");
      bEl.innerHTML = Array.from(setB).map((x) => `• ${x}`).join("<br>");
      ctx.setBadge(setA.size === setB.size ? "MERGED" : "CONCURRENT");
    }
    ctx.stage.querySelector("#d49-aa").addEventListener("click", () => { setA.add("热区 #" + ca++); draw(); });
    ctx.stage.querySelector("#d49-bb").addEventListener("click", () => { setB.add("暗色 #" + cb++); draw(); });
    ctx.controls.querySelector("#d49-m").addEventListener("click", () => {
      const merged = new Set([...setA, ...setB]); setA = new Set(merged); setB = new Set(merged); draw();
    });
    draw();
  };

  // 50. 单一数据源 Single Source of Truth
  D[50] = function (ctx) {
    let ssot = true, v = 64, vCopy = 64;
    ctx.stage.innerHTML = `
      <div class="demo-slider-row"><span>滑块源</span><input type="range" id="d50-sl" min="0" max="100" value="64"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;">
        <div class="demo-box"><div class="uiux-micro">视图 A (进度条)</div><div style="height:14px;border:1px solid #171717;margin-top:8px;"><div id="d50-bar" style="height:100%;width:64%;background:#171717;"></div></div></div>
        <div class="demo-box"><div class="uiux-micro">视图 B (独立数值框)</div><input type="number" id="d50-num" class="demo-input" value="64" min="0" max="100" style="margin-top:6px;"></div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d50-tog" aria-pressed="true">单一数据源 SSOT: 开</button></div>`;
    const sl = ctx.stage.querySelector("#d50-sl"), bar = ctx.stage.querySelector("#d50-bar"), num = ctx.stage.querySelector("#d50-num"), tog = ctx.controls.querySelector("#d50-tog");
    function sync(val, from) {
      if (ssot) { v = vCopy = val; sl.value = val; num.value = val; bar.style.width = val + "%"; ctx.setBadge("SYNC " + val); }
      else {
        if (from === "sl") { v = val; bar.style.width = val + "%"; }
        else { vCopy = val; }
        ctx.setBadge(v === vCopy ? "MATCH" : "DESYNC!");
      }
    }
    sl.addEventListener("input", () => sync(Number(sl.value), "sl"));
    num.addEventListener("input", () => sync(Math.max(0, Math.min(100, Number(num.value) || 0)), "num"));
    tog.addEventListener("click", () => { ssot = !ssot; tog.setAttribute("aria-pressed", String(ssot)); tog.textContent = "单一数据源 SSOT: " + (ssot ? "开" : "关 (双副本失步)"); if (ssot) sync(v, "sl"); });
  };

  // 51. 过期重验证 Stale-While-Revalidate
  D[51] = function (ctx) {
    let ver = 1, t = 0;
    ctx.stage.innerHTML = `<div class="demo-box" id="d51-card"><div class="demo-between"><strong>作品浏览统计</strong><span class="demo-tag" id="d51-tag">CACHED v1</span></div><div id="d51-num" class="uiux-h1" style="font-size:32px;margin:10px 0;">1,240</div><div class="uiux-micro uiux-muted" id="d51-sub">点击下方打开，体验 0ms 先出缓存再静默拉新</div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d51-open">重新打开仪表盘 (SWR)</button></div>`;
    const tag = ctx.stage.querySelector("#d51-tag"), num = ctx.stage.querySelector("#d51-num"), sub = ctx.stage.querySelector("#d51-sub");
    ctx.controls.querySelector("#d51-open").addEventListener("click", () => {
      window.clearTimeout(t);
      tag.textContent = "STALE · 后台验证中..."; tag.classList.remove("is-inv");
      sub.textContent = "0ms 秒开本地缓存，无白屏阻塞，正在静默拉取最新数据..."; ctx.setBadge("REVALIDATING");
      t = window.setTimeout(() => {
        ver++; const next = 1240 + ver * 37;
        num.textContent = next.toLocaleString(); tag.textContent = "FRESH v" + ver; tag.classList.add("is-inv");
        sub.textContent = "新数据到达，已无感更新至最新版本 ✓"; ctx.setBadge("FRESH v" + ver);
      }, 700);
    });
    ctx.onCleanup(() => window.clearTimeout(t));
  };

  // 52. 虚拟化渲染 Virtualized Rendering
  D[52] = function (ctx) {
    const TOTAL = 10000, ROW_H = 30, VP_H = 190;
    ctx.stage.innerHTML = `<div id="d52-vp" style="height:${VP_H}px;overflow-y:auto;border:1px solid #171717;position:relative;"><div id="d52-sp" style="height:${TOTAL * ROW_H}px;position:relative;"></div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">数据总量 <strong>10,000</strong></span><span class="demo-stat">真实 DOM 节点 <strong id="d52-dom">0</strong></span><span class="demo-stat">视口区间 <strong id="d52-rng">1–8</strong></span></div>`;
    const vp = ctx.stage.querySelector("#d52-vp"), sp = ctx.stage.querySelector("#d52-sp"), domEl = ctx.controls.querySelector("#d52-dom"), rngEl = ctx.controls.querySelector("#d52-rng");
    function render() {
      const top = vp.scrollTop;
      const start = Math.max(0, Math.floor(top / ROW_H) - 2);
      const end = Math.min(TOTAL, Math.ceil((top + VP_H) / ROW_H) + 2);
      let html = "";
      for (let i = start; i < end; i++) {
        html += `<div style="position:absolute;top:${i * ROW_H}px;left:0;right:0;height:${ROW_H}px;padding:0 10px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center;font-size:12px;font-family:var(--ux-mono);"><span>ROW #${String(i + 1).padStart(5, "0")}</span><span>VIRTUAL ITEM</span></div>`;
      }
      sp.innerHTML = html;
      domEl.textContent = String(end - start); rngEl.textContent = `${start + 1}–${end}`;
      ctx.setBadge((end - start) + " DOM");
    }
    vp.addEventListener("scroll", render, { passive: true });
    render();
  };

  // 53. 直接操纵 Direct Manipulation
  D[53] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d53-area" style="height:190px;border:1px solid #171717;position:relative;background:#fafafa;touch-action:none;user-select:none;"><div id="d53-box" style="position:absolute;left:50px;top:40px;width:110px;height:74px;border:2px solid #171717;background:#fff;cursor:grab;display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;">DRAG ME<div id="d53-rz" style="position:absolute;right:-5px;bottom:-5px;width:12px;height:12px;background:#171717;cursor:nwse-resize;"></div></div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">X <strong id="d53-x">50</strong></span><span class="demo-stat">Y <strong id="d53-y">40</strong></span><span class="demo-stat">W×H <strong id="d53-wh">110×74</strong></span></div>`;
    const area = ctx.stage.querySelector("#d53-area"), box = ctx.stage.querySelector("#d53-box"), rz = ctx.stage.querySelector("#d53-rz");
    const xe = ctx.controls.querySelector("#d53-x"), ye = ctx.controls.querySelector("#d53-y"), whe = ctx.controls.querySelector("#d53-wh");
    let x = 50, y = 40, w = 110, h = 74, mode = "", sx = 0, sy = 0, ox = 0, oy = 0, ow = 0, oh = 0;
    function sync() { box.style.left = x + "px"; box.style.top = y + "px"; box.style.width = w + "px"; box.style.height = h + "px"; xe.textContent = Math.round(x); ye.textContent = Math.round(y); whe.textContent = `${Math.round(w)}×${Math.round(h)}`; }
    box.addEventListener("pointerdown", (e) => {
      mode = e.target === rz ? "resize" : "move"; sx = e.clientX; sy = e.clientY; ox = x; oy = y; ow = w; oh = h;
      box.setPointerCapture(e.pointerId); ctx.setBadge(mode.toUpperCase());
    });
    box.addEventListener("pointermove", (e) => {
      if (!mode) return; const ar = area.getBoundingClientRect();
      if (mode === "move") { x = Math.max(0, Math.min(ar.width - w, ox + e.clientX - sx)); y = Math.max(0, Math.min(ar.height - h, oy + e.clientY - sy)); }
      else { w = Math.max(54, Math.min(ar.width - x, ow + e.clientX - sx)); h = Math.max(40, Math.min(ar.height - y, oh + e.clientY - sy)); }
      sync();
    });
    box.addEventListener("pointerup", () => { mode = ""; });
  };

  // 54. 自然映射 Natural Mapping
  D[54] = function (ctx) {
    let natural = true, target = 1, hits = 0, errs = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d54-tog" aria-pressed="true">自然空间映射 (2×2): 开</button><span class="demo-stat">正确 <strong id="d54-ok">0</strong></span><span class="demo-stat">误触 <strong id="d54-er">0</strong></span></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-between" style="align-items:center;gap:16px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:128px;">
            ${[0, 1, 2, 3].map((i) => `<div style="height:54px;border:2px solid #171717;background:${i === target ? "#171717" : "#fff"};color:${i === target ? "#fff" : "#171717"};display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;">${i === target ? "目标灯" : "○"}</div>`).join("")}
          </div>
          <div style="flex:1;display:grid;grid-template-columns:${natural ? "1fr 1fr" : "repeat(4,1fr)"};gap:6px;">
            ${[0, 1, 2, 3].map((i) => `<button type="button" class="demo-btn d54-sw" data-i="${i}" style="height:44px;">${natural ? "●" : ["A", "B", "C", "D"][i]}</button>`).join("")}
          </div>
        </div>`;
      ctx.stage.querySelectorAll(".d54-sw").forEach((b) => {
        b.addEventListener("click", () => {
          if (Number(b.dataset.i) === target) { hits++; target = (target + 1 + Math.floor(Math.random() * 3)) % 4; ctx.setBadge("HIT ✓"); }
          else { errs++; ctx.setBadge("MISMATCH ×"); }
          ctx.controls.querySelector("#d54-ok").textContent = String(hits);
          ctx.controls.querySelector("#d54-er").textContent = String(errs);
          render();
        });
      });
    }
    const tog = ctx.controls.querySelector("#d54-tog");
    tog.addEventListener("click", () => { natural = !natural; tog.setAttribute("aria-pressed", String(natural)); tog.textContent = natural ? "自然空间映射 (2×2): 开" : "错位一字排布: 开"; render(); });
    render();
  };

  // 55. 可供性 Affordance
  D[55] = function (ctx) {
    ctx.stage.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
        <button type="button" id="d55-p" style="height:96px;border:2px solid #171717;background:#fff;box-shadow:4px 4px 0 #171717;cursor:pointer;font-weight:700;">按压板<br><span class="uiux-micro uiux-muted">PUSH</span></button>
        <div style="height:96px;border:1px solid #171717;background:#f5f5f5;padding:12px;display:flex;flex-direction:column;justify-content:center;gap:8px;"><span class="uiux-micro uiux-muted">滑槽 SLIDE</span><input type="range" id="d55-s" min="0" max="100" value="40" style="accent-color:#171717;"></div>
        <button type="button" id="d55-r" style="height:96px;border:2px solid #171717;border-radius:50%;width:96px;margin:0 auto;background:#fff;cursor:pointer;font-weight:700;position:relative;"><span id="d55-dot" style="position:absolute;top:8px;left:50%;width:6px;height:12px;background:#171717;transform:translateX(-50%);"></span>旋钮</button>
      </div>`;
    ctx.controls.innerHTML = `<span class="demo-stat">最近触发 <strong id="d55-st">尝试操作上方三个形态各异的控件</strong></span>`;
    const st = ctx.controls.querySelector("#d55-st"), p = ctx.stage.querySelector("#d55-p"), r = ctx.stage.querySelector("#d55-r");
    let ang = 0;
    p.addEventListener("pointerdown", () => { p.style.boxShadow = "0 0 0 #171717"; p.style.transform = "translate(4px,4px)"; st.textContent = "立体投影传达可按压性 (Push)"; ctx.setBadge("PUSHED"); });
    p.addEventListener("pointerup", () => { p.style.boxShadow = "4px 4px 0 #171717"; p.style.transform = ""; });
    ctx.stage.querySelector("#d55-s").addEventListener("input", (e) => { st.textContent = "线性凹槽传达滑动可能: " + e.target.value + "%"; ctx.setBadge(e.target.value + "%"); });
    r.addEventListener("click", () => { ang += 45; r.style.transform = `rotate(${ang}deg)`; st.textContent = "圆形刻痕传达旋转可能: " + (ang % 360) + "°"; ctx.setBadge((ang % 360) + "°"); });
  };

  // 56. 意符 Signifiers
  D[56] = function (ctx) {
    let show = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d56-tog" aria-pressed="true">显示视觉意符: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-col" style="gap:10px;">
          <div id="d56-a" style="padding:12px;border:1px solid ${show ? "#171717" : "#eaeaea"};cursor:${show ? "pointer" : "default"};display:flex;justify-content:space-between;">
            <span style="${show ? "text-decoration:underline;font-weight:600;" : "color:#555;"}">查看完整作品档案</span><span>${show ? "↗" : ""}</span>
          </div>
          <div style="padding:12px;border:1px solid #eaeaea;display:flex;justify-content:space-between;align-items:center;">
            <span>纯静态说明文字 (不可点击)</span><span class="uiux-micro uiux-muted">${show ? "STATIC" : ""}</span>
          </div>
          <div id="d56-b" style="padding:12px;border:1px solid ${show ? "#171717" : "#eaeaea"};background:${show ? "#171717" : "#fff"};color:${show ? "#fff" : "#555"};cursor:${show ? "pointer" : "default"};display:flex;justify-content:space-between;">
            <span>下载 PDF 规格表</span><span>${show ? "↓" : ""}</span>
          </div>
        </div>`;
      ctx.stage.querySelector("#d56-a").addEventListener("click", () => ctx.setBadge("LINK CLICKED"));
      ctx.stage.querySelector("#d56-b").addEventListener("click", () => ctx.setBadge("DOWNLOADED"));
    }
    const tog = ctx.controls.querySelector("#d56-tog");
    tog.addEventListener("click", () => { show = !show; tog.setAttribute("aria-pressed", String(show)); tog.textContent = "显示视觉意符: " + (show ? "开" : "关 (极难辨认哪里可点)"); render(); });
    render();
  };

  // 57. 执行鸿沟 Gulf of Execution
  D[57] = function (ctx) {
    let clear = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d57-tog" aria-pressed="true">意图直达命名: 开</button></div>`;
    function render() {
      const btns = clear
        ? [["导出黑白 PDF", true], ["压缩网页图", false], ["分享只读链接", false]]
        : [["Rasterize Buffer", false], ["Flush Mono Stream", true], ["Serialize DOM", false]];
      ctx.stage.innerHTML = `<div class="uiux-micro uiux-muted">目标任务：把当前画廊导出为黑白打印 PDF</div><div class="demo-row" style="margin-top:8px;">${btns.map(([t, ok]) => `<button type="button" class="demo-btn d57-b" data-ok="${ok}">${t}</button>`).join("")}</div><div class="demo-box-subtle" id="d57-m" style="font-size:12px;">请选择你认为正确的操作按钮</div>`;
      ctx.stage.querySelectorAll(".d57-b").forEach((b) => b.addEventListener("click", () => {
        const ok = b.dataset.ok === "true";
        ctx.stage.querySelector("#d57-m").textContent = ok ? "✓ 准确达成目标！(执行鸿沟极窄)" : "× 选错了 — 界面术语与用户意图脱节";
        ctx.setBadge(ok ? "SUCCESS" : "CONFUSED");
      }));
    }
    const tog = ctx.controls.querySelector("#d57-tog");
    tog.addEventListener("click", () => { clear = !clear; tog.setAttribute("aria-pressed", String(clear)); tog.textContent = clear ? "意图直达命名: 开" : "晦涩系统黑话: 开"; render(); });
    render();
  };

  // 58. 评估鸿沟 Gulf of Evaluation
  D[58] = function (ctx) {
    let fb = true;
    ctx.stage.innerHTML = `<div class="demo-col" style="align-items:center;gap:12px;padding:12px 0;"><button type="button" class="demo-btn is-primary" id="d58-go" style="height:44px;min-width:160px;">发布作品更新</button><div id="d58-out" class="demo-box-subtle" style="width:100%;text-align:center;font-size:12px;">等待操作...</div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d58-tog" aria-pressed="true">即时状态回执: 开</button></div>`;
    const out = ctx.stage.querySelector("#d58-out"), tog = ctx.controls.querySelector("#d58-tog");
    ctx.stage.querySelector("#d58-go").addEventListener("click", () => {
      if (fb) { out.innerHTML = `<strong>✓ 已发布至 v2 分支</strong> · ${new Date().toLocaleTimeString()} · 2 个文件已更新`; ctx.setBadge("CONFIRMED ✓"); }
      else { out.textContent = "等待操作..."; ctx.setBadge("SILENT..."); }
    });
    tog.addEventListener("click", () => { fb = !fb; tog.setAttribute("aria-pressed", String(fb)); tog.textContent = fb ? "即时状态回执: 开" : "无反馈黑箱: 开 (点了像没点)"; });
  };

  // 59. 模式错误 Mode Error
  D[59] = function (ctx) {
    let mode = "DRAW", hint = true;
    ctx.stage.innerHTML = `<div id="d59-bar" class="demo-between" style="padding:6px 10px;border:1px solid #171717;font-size:12px;"><strong id="d59-lbl">当前模式：DRAW 绘制</strong><button type="button" class="demo-btn" id="d59-sw">切换 绘制 / 擦除</button></div><div id="d59-grid" style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:8px;">${Array.from({ length: 24 }, (_, i) => `<button type="button" class="d59-c" style="height:28px;border:1px solid #171717;background:${i % 3 === 0 ? "#171717" : "#fff"};cursor:pointer;"></button>`).join("")}</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d59-h" aria-pressed="true">醒目模式视觉提示: 开</button></div>`;
    const bar = ctx.stage.querySelector("#d59-bar"), lbl = ctx.stage.querySelector("#d59-lbl"), hBtn = ctx.controls.querySelector("#d59-h");
    function sync() {
      if (hint) {
        bar.style.background = mode === "DRAW" ? "#171717" : "#fff"; bar.style.color = mode === "DRAW" ? "#fff" : "#171717";
        lbl.textContent = mode === "DRAW" ? "当前模式：■ DRAW 绘制" : "当前模式：□ ERASE 擦除";
      } else {
        bar.style.background = "#fafafa"; bar.style.color = "#555"; lbl.textContent = "模式提示已隐藏 (极易误擦/误画)";
      }
      ctx.setBadge(mode);
    }
    ctx.stage.querySelector("#d59-sw").addEventListener("click", () => { mode = mode === "DRAW" ? "ERASE" : "DRAW"; sync(); });
    ctx.stage.querySelectorAll(".d59-c").forEach((c) => c.addEventListener("click", () => { c.style.background = mode === "DRAW" ? "#171717" : "#fff"; }));
    hBtn.addEventListener("click", () => { hint = !hint; hBtn.setAttribute("aria-pressed", String(hint)); hBtn.textContent = "醒目模式视觉提示: " + (hint ? "开" : "关"); sync(); });
    sync();
  };

  // 60. 认知卸载 Cognitive Offloading
  D[60] = function (ctx) {
    let assist = true;
    ctx.stage.innerHTML = `<input class="demo-input" id="d60-in" placeholder="输入密码测试实时规则卸载..."><div id="d60-rules" class="demo-col" style="margin-top:8px;font-size:12px;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d60-tog" aria-pressed="true">界面实时校验清单: 开</button></div>`;
    const inp = ctx.stage.querySelector("#d60-in"), rules = ctx.stage.querySelector("#d60-rules"), tog = ctx.controls.querySelector("#d60-tog");
    function check() {
      const v = inp.value;
      const rs = [["至少 8 位字符", v.length >= 8], ["包含大写字母", /[A-Z]/.test(v)], ["包含数字", /\d/.test(v)]];
      if (!assist) { rules.innerHTML = `<span class="uiux-muted">请靠记忆确保密码同时满足长度、大小写与数字要求。</span>`; return; }
      rules.innerHTML = rs.map(([t, ok]) => `<div style="font-weight:${ok ? 700 : 400};color:${ok ? "#171717" : "#888"};">${ok ? "■" : "□"} ${t}</div>`).join("");
      ctx.setBadge(rs.filter((r) => r[1]).length + "/3 OK");
    }
    inp.addEventListener("input", check);
    tog.addEventListener("click", () => { assist = !assist; tog.setAttribute("aria-pressed", String(assist)); tog.textContent = "界面实时校验清单: " + (assist ? "开" : "关"); check(); });
    check();
  };

  // 61. 认知黏滞性 Viscosity
  D[61] = function (ctx) {
    let batch = true, clicks = 0;
    const items = ["Abyss Archive", "Screaming Minerals", "Polytope XIa", "SEED", "Road Rage"];
    let done = [false, false, false, false, false];
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d61-tog" aria-pressed="true">低黏滞批量操作: 开</button><span class="demo-stat">已用点击 <strong id="d61-c">0</strong></span></div>`;
    function render() {
      ctx.stage.innerHTML = `${batch ? `<div class="demo-row" style="margin-bottom:6px;"><button type="button" class="demo-btn is-primary" id="d61-all">一键全部归档 (1 步)</button><button type="button" class="demo-btn" id="d61-clr">全部复位</button></div>` : `<div class="uiux-micro uiux-muted" style="margin-bottom:6px;">高黏滞模式：必须逐条点击修改 5 次</div>`}<div class="demo-col">${items.map((t, i) => `<div class="demo-box-subtle demo-between" style="font-size:12px;"><span>${done[i] ? "■ [已归档] " : "□ "}${t}</span><button type="button" class="demo-btn d61-one" data-i="${i}">${done[i] ? "撤销" : "归档"}</button></div>`).join("")}</div>`;
      ctx.stage.querySelectorAll(".d61-one").forEach((b) => b.addEventListener("click", () => { clicks++; done[Number(b.dataset.i)] = !done[Number(b.dataset.i)]; ctx.controls.querySelector("#d61-c").textContent = String(clicks); render(); }));
      const all = ctx.stage.querySelector("#d61-all"), clr = ctx.stage.querySelector("#d61-clr");
      if (all) all.addEventListener("click", () => { clicks++; done = done.map(() => true); ctx.controls.querySelector("#d61-c").textContent = String(clicks); ctx.setBadge("1-CLICK"); render(); });
      if (clr) clr.addEventListener("click", () => { clicks = 0; done = done.map(() => false); ctx.controls.querySelector("#d61-c").textContent = "0"; render(); });
    }
    const tog = ctx.controls.querySelector("#d61-tog");
    tog.addEventListener("click", () => { batch = !batch; clicks = 0; done = done.map(() => false); tog.setAttribute("aria-pressed", String(batch)); tog.textContent = batch ? "低黏滞批量操作: 开" : "高黏滞逐条操作: 开"; ctx.controls.querySelector("#d61-c").textContent = "0"; render(); });
    render();
  };

  // 62. 过早承诺 Premature Commitment
  D[62] = function (ctx) {
    let flex = true, locked = false, size = "A4", paper = "哑光";
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d62-tog" aria-pressed="true">弹性随时可改模式: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-box demo-col">
          <div class="demo-between"><span class="uiux-micro">1. 尺寸 ${locked && !flex ? "(已锁死不可改!)" : ""}</span>
            <div class="demo-row">${["A4", "A3", "海报"].map((s) => `<button type="button" class="demo-btn ${size === s ? "is-primary" : ""}" data-s="${s}" ${locked && !flex ? "disabled" : ""}>${s}</button>`).join("")}</div>
          </div>
          <div class="demo-between"><span class="uiux-micro">2. 纸张材质</span>
            <div class="demo-row">${["哑光", "纯棉", "硫酸纸"].map((p) => `<button type="button" class="demo-btn ${paper === p ? "is-primary" : ""}" data-p="${p}">${p}</button>`).join("")}</div>
          </div>
          ${!flex && !locked ? `<button type="button" class="demo-btn is-primary" id="d62-lock">锁定步骤 1 才能选步骤 2</button>` : `<div class="uiux-micro uiux-muted">当前配置：${size} · ${paper} ${flex ? "(任意顺序随时调整 ✓)" : "(想改尺寸只能推倒重来)"}</div>`}
        </div>`;
      ctx.stage.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { size = b.dataset.s; render(); }));
      ctx.stage.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { paper = b.dataset.p; render(); }));
      const lk = ctx.stage.querySelector("#d62-lock"); if (lk) lk.addEventListener("click", () => { locked = true; ctx.setBadge("LOCKED"); render(); });
    }
    const tog = ctx.controls.querySelector("#d62-tog");
    tog.addEventListener("click", () => { flex = !flex; locked = false; tog.setAttribute("aria-pressed", String(flex)); tog.textContent = flex ? "弹性随时可改模式: 开" : "刚性锁死向导: 开"; render(); });
    render();
  };

  // 63. 心智模型 Mental Model
  D[63] = function (ctx) {
    let aligned = true, trashed = false;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d63-tog" aria-pressed="true">符合心智模型: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-between demo-box">
          <div><strong>draft_v2.fig</strong><div class="uiux-micro uiux-muted">${trashed ? (aligned ? "在回收站中 · 可随时还原" : "⚠ 已被直接彻底销毁!") : "位于工作区文件夹"}</div></div>
          <div class="demo-row">
            ${!trashed ? `<button type="button" class="demo-btn is-primary" id="d63-del">移入回收站</button>` : (aligned ? `<button type="button" class="demo-btn is-primary" id="d63-res">从回收站还原 ✓</button>` : `<button type="button" class="demo-btn" id="d63-res">重置演示</button>`)}
          </div>
        </div>`;
      const d = ctx.stage.querySelector("#d63-del"), r = ctx.stage.querySelector("#d63-res");
      if (d) d.addEventListener("click", () => { trashed = true; ctx.setBadge(aligned ? "TRASHED" : "DESTROYED!"); render(); });
      if (r) r.addEventListener("click", () => { trashed = false; ctx.setBadge("RESTORED"); render(); });
    }
    const tog = ctx.controls.querySelector("#d63-tog");
    tog.addEventListener("click", () => { aligned = !aligned; trashed = false; tog.setAttribute("aria-pressed", String(aligned)); tog.textContent = aligned ? "符合心智模型: 开" : "违背直觉预期: 开"; render(); });
    render();
  };

  // 64. 希克定律 Hick's Law
  D[64] = function (ctx) {
    let n = 4, target = 1, t0 = 0;
    ctx.controls.innerHTML = `<div class="demo-row">${[2, 4, 8, 16].map((k) => `<button type="button" class="demo-btn ${k === 4 ? "is-primary" : ""}" data-n="${k}">${k} 选项</button>`).join("")}<span class="demo-stat">决策耗时 <strong id="d64-ms">-</strong></span></div>`;
    function start() {
      target = Math.floor(Math.random() * n) + 1; t0 = performance.now();
      const cols = n <= 4 ? 2 : 4;
      ctx.stage.innerHTML = `<div class="demo-between"><span class="uiux-small">请迅速找到并点击编号 <strong>#${target}</strong></span><span class="uiux-mono uiux-muted">log₂(${n}+1)=${Math.log2(n + 1).toFixed(2)}</span></div>
        <div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;margin-top:8px;">${Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5).map((v) => `<button type="button" class="demo-btn d64-c" data-v="${v}" style="height:36px;">#${v}</button>`).join("")}</div>`;
      ctx.stage.querySelectorAll(".d64-c").forEach((b) => b.addEventListener("click", () => {
        if (Number(b.dataset.v) === target) {
          const dt = Math.round(performance.now() - t0);
          ctx.controls.querySelector("#d64-ms").textContent = dt + "ms"; ctx.setBadge(dt + "ms"); start();
        }
      }));
    }
    ctx.controls.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
      n = Number(b.dataset.n); ctx.controls.querySelectorAll("[data-n]").forEach((x) => x.classList.toggle("is-primary", x === b)); start();
    }));
    start();
  };

  // 65. 泰斯勒定律 Tesler's Law
  D[65] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>系统替用户承担复杂度</span><input type="range" id="d65-sl" min="0" max="2" step="1" value="2"><strong class="uiux-mono" id="d65-v">高 (系统扛)</strong></div>`;
    const sl = ctx.controls.querySelector("#d65-sl"), vEl = ctx.controls.querySelector("#d65-v");
    function render() {
      const lv = Number(sl.value);
      vEl.textContent = ["低 (全丢给用户)", "中 (半自动)", "高 (系统扛)"][lv];
      if (lv === 0) {
        ctx.stage.innerHTML = `<div class="demo-col"><input class="demo-input" placeholder="国家区号 (+49)"><input class="demo-input" placeholder="IANA 时区 (Europe/Berlin)"><input class="demo-input" placeholder="ISO-8601 日期 (YYYY-MM-DD)"></div>`;
      } else if (lv === 1) {
        ctx.stage.innerHTML = `<div class="demo-col"><input class="demo-input" value="2026-12-09" placeholder="日期"><select class="demo-input"><option>UTC+1 Berlin (已预设)</option></select></div>`;
      } else {
        ctx.stage.innerHTML = `<div class="demo-box"><strong>一键预约：明天 14:00</strong><p style="margin:6px 0 0;font-size:12px;color:#555;">系统已自动识别你的本地时区 (CET)、语言与日程空闲槽位，固有复杂度并未消失，而是被系统默默吸收。</p></div>`;
      }
      ctx.setBadge("LEVEL " + lv);
    }
    sl.addEventListener("input", render); render();
  };

  // 66. 雅各布定律 Jakob's Law
  D[66] = function (ctx) {
    let std = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d66-tog" aria-pressed="true">符合通用惯例: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = std
        ? `<div class="demo-box" style="padding:0;"><div class="demo-between" style="padding:10px 12px;border-bottom:1px solid #171717;"><strong>YCH LOGO</strong><div class="demo-row"><span class="uiux-micro">🔍 搜索</span><button type="button" class="demo-btn" id="d66-x">×</button></div></div><div style="padding:26px 12px;text-align:center;font-size:12px;">Logo 在左上、搜索与关闭在右上 — 无需思考即可命中。</div></div>`
        : `<div class="demo-box" style="padding:0;"><div class="demo-between" style="padding:10px 12px;border-bottom:1px solid #171717;"><button type="button" class="demo-btn" id="d66-x">×</button><span class="uiux-micro">🔍 搜索</span><strong>YCH LOGO</strong></div><div style="padding:26px 12px;text-align:center;font-size:12px;">反惯例错位：关闭跑到左上、Logo 跑到右上，肌肉记忆瞬间受挫。</div></div>`;
      ctx.stage.querySelector("#d66-x").addEventListener("click", () => ctx.setBadge(std ? "INSTANT ✓" : "AWKWARD"));
    }
    const tog = ctx.controls.querySelector("#d66-tog");
    tog.addEventListener("click", () => { std = !std; tog.setAttribute("aria-pressed", String(std)); tog.textContent = std ? "符合通用惯例: 开" : "反惯例布局: 开"; render(); });
    render();
  };
})();
