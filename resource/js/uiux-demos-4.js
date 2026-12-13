/* ==========================================================================
   UI/UX Interactive Demos Part 4: Terms 105–130
   Cat 10: 无障碍 (105–110) | Cat 11: AI 交互 (111–118) | Cat 12: 容错反馈 (119–124) | Cat 13: 系统伦理 (125–130)
   ========================================================================== */
(function () {
  "use strict";
  const D = (window.UIUX_DEMOS = window.UIUX_DEMOS || {});

  // 105. 动态字号 Dynamic Type
  D[105] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>系统字体缩放</span><input type="range" id="d105-s" min="100" max="200" step="10" value="100"><strong class="uiux-mono" id="d105-v">100%</strong></div>`;
    const sl = ctx.controls.querySelector("#d105-s"), vEl = ctx.controls.querySelector("#d105-v");
    function render() {
      const pct = Number(sl.value); vEl.textContent = pct + "%";
      const stack = pct >= 150;
      ctx.stage.innerHTML = `<div class="demo-box" style="font-size:${(13 * pct) / 100}px;display:flex;flex-direction:${stack ? "column" : "row"};justify-content:space-between;align-items:${stack ? "flex-start" : "center"};gap:10px;"><div><strong>展览开放时间</strong><div style="font-size:0.85em;color:#555;">Tue–Sun · 10:00–18:00</div></div><button type="button" class="demo-btn is-primary" style="font-size:0.85em;">预约</button></div>`;
      ctx.setBadge(stack ? "REFLOW STACKED" : "ROW LAYOUT");
    }
    sl.addEventListener("input", render); render();
  };

  // 106. 情境性能力受限 Situational Impairment
  D[106] = function (ctx) {
    let env = "sun", boost = false;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" data-e="sun">户外强光洗白</button><button type="button" class="demo-btn" data-e="bus">颠簸车厢抖动</button><button type="button" class="demo-btn" id="d106-b" aria-pressed="false">开启高包容适配: 关</button></div>`;
    function render() {
      const sunStyle = env === "sun" ? (boost ? "filter:brightness(1.08) contrast(1.35);" : "filter:brightness(1.45) contrast(0.45);") : "";
      const busClass = env === "bus" ? "transform:translate(1px,-1px);" : "";
      ctx.stage.innerHTML = `<div id="d106-card" class="demo-box" style="${sunStyle}${busClass}padding:16px;"><div class="uiux-micro" style="color:${boost ? "#000" : "#999"};">STATUS</div><strong style="font-size:${boost ? "18px" : "14px"};color:${boost ? "#000" : "#777"};">下一班列车 · 3 分钟后进站</strong><div style="margin-top:12px;"><button type="button" class="demo-btn ${boost ? "is-primary" : ""}" style="height:${boost ? "48px" : "26px"};padding:0 ${boost ? "20px" : "8px"};">确认乘车</button></div></div>`;
      ctx.setBadge(boost ? "ACCESSIBLE ✓" : env.toUpperCase());
    }
    let shakeIv = window.setInterval(() => {
      const c = ctx.stage.querySelector("#d106-card");
      if (c && env === "bus") c.style.transform = `translate(${(Math.random() - 0.5) * 6}px,${(Math.random() - 0.5) * 6}px)`;
    }, 90);
    ctx.controls.querySelectorAll("[data-e]").forEach((b) => b.addEventListener("click", () => {
      env = b.dataset.e; ctx.controls.querySelectorAll("[data-e]").forEach((x) => x.classList.toggle("is-primary", x === b)); render();
    }));
    const bb = ctx.controls.querySelector("#d106-b");
    bb.addEventListener("click", () => { boost = !boost; bb.setAttribute("aria-pressed", String(boost)); bb.textContent = "开启高包容适配: " + (boost ? "开" : "关"); render(); });
    render();
    ctx.onCleanup(() => window.clearInterval(shakeIv));
  };

  // 107. 减弱动态效果 Reduced Motion
  D[107] = function (ctx) {
    let red = false, open = false;
    ctx.stage.innerHTML = `<div style="height:155px;border:1px solid #171717;overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;background:#fafafa;"><div id="d107-box" style="width:180px;padding:18px;border:2px solid #171717;background:#fff;text-align:center;font-weight:700;">VIEW PANEL</div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d107-go">触发面板切换动画</button><button type="button" class="demo-btn" id="d107-r" aria-pressed="false">prefers-reduced-motion: 关</button></div>`;
    const box = ctx.stage.querySelector("#d107-box"), rBtn = ctx.controls.querySelector("#d107-r");
    ctx.controls.querySelector("#d107-go").addEventListener("click", () => {
      open = !open;
      if (red) {
        box.style.transition = "opacity 160ms linear";
        box.style.opacity = "0.2";
        window.setTimeout(() => { box.textContent = open ? "DETAIL VIEW" : "VIEW PANEL"; box.style.opacity = "1"; }, 120);
        ctx.setBadge("GENTLE FADE");
      } else {
        box.style.transition = "transform 480ms cubic-bezier(.2,.8,.2,1)";
        box.style.transform = open ? "scale(1.18) rotate(8deg) translateX(28px)" : "scale(1) rotate(0) translateX(0)";
        box.textContent = open ? "DETAIL VIEW" : "VIEW PANEL";
        ctx.setBadge("LARGE MOTION");
      }
    });
    rBtn.addEventListener("click", () => { red = !red; rBtn.setAttribute("aria-pressed", String(red)); rBtn.textContent = "prefers-reduced-motion: " + (red ? "开" : "关"); box.style.transform = ""; });
  };

  // 108. 键盘焦点可见 Focus-Visible
  D[108] = function (ctx) {
    let fv = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d108-tog" aria-pressed="true">:focus-visible 策略: 开</button></div>`;
    ctx.stage.innerHTML = `<style id="d108-st"></style><div class="demo-row" id="d108-row" style="justify-content:center;padding:24px 0;">${["新建", "保存", "导出", "分享"].map((t) => `<button type="button" class="demo-btn d108-b">${t}</button>`).join("")}</div><div class="uiux-micro uiux-muted" style="text-align:center;">分别用鼠标点击与按 Tab 键游走，感受清晰与克制。</div>`;
    const st = ctx.stage.querySelector("#d108-st"), tog = ctx.controls.querySelector("#d108-tog");
    function sync() {
      st.textContent = fv
        ? `.d108-b:focus { outline: none; } .d108-b:focus-visible { outline: 3px solid #171717; outline-offset: 3px; }`
        : `.d108-b:focus { outline: 3px solid #171717; outline-offset: 3px; }`;
      ctx.setBadge(fv ? ":FOCUS-VISIBLE" : ":FOCUS ALWAYS");
    }
    tog.addEventListener("click", () => { fv = !fv; tog.setAttribute("aria-pressed", String(fv)); tog.textContent = fv ? ":focus-visible 策略: 开" : "朴素 :focus (鼠标点击也出黑框)"; sync(); });
    sync();
  };

  // 109. 非纯色编码 Non-Color Coding
  D[109] = function (ctx) {
    let mono = true, dual = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d109-m" aria-pressed="true">色盲/灰度模拟: 开</button><button type="button" class="demo-btn is-primary" id="d109-d" aria-pressed="true">图标 + 文字双编码: 开</button></div>`;
    function render() {
      const items = [["#16a34a", "✓", "正常 Online"], ["#eab308", "▲", "警告 Warning"], ["#dc2626", "✕", "故障 Error"]];
      ctx.stage.innerHTML = `<div class="demo-col" style="filter:${mono ? "grayscale(1)" : "none"};">${items.map(([c, ic, tx]) => `<div class="demo-box demo-between" style="font-size:13px;"><div class="demo-row"><span style="width:14px;height:14px;border-radius:50%;background:${c};display:inline-block;"></span><span>${dual ? `<strong>${ic}</strong> ${tx}` : "节点状态"}</span></div><span class="uiux-mono">${dual ? "READABLE" : "COLOR ONLY"}</span></div>`).join("")}</div>`;
      ctx.setBadge(dual ? "DUAL CODED ✓" : "COLOR ONLY");
    }
    const mb = ctx.controls.querySelector("#d109-m"), db = ctx.controls.querySelector("#d109-d");
    mb.addEventListener("click", () => { mono = !mono; mb.setAttribute("aria-pressed", String(mono)); mb.textContent = "色盲/灰度模拟: " + (mono ? "开" : "关"); render(); });
    db.addEventListener("click", () => { dual = !dual; db.setAttribute("aria-pressed", String(dual)); db.textContent = "图标 + 文字双编码: " + (dual ? "开" : "关"); render(); });
    render();
  };

  // 110. 镜像布局 RTL Mirroring
  D[110] = function (ctx) {
    let rtl = false, exp = false;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d110-r" aria-pressed="false">切换 RTL 镜像布局</button><button type="button" class="demo-btn" id="d110-e" aria-pressed="false">模拟 +35% 翻译文本膨胀</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-box" dir="${rtl ? "rtl" : "ltr"}" style="display:flex;flex-direction:column;gap:12px;">
        <div class="demo-between"><span class="uiux-micro">${rtl ? "التالي ←" : "→ Next"}</span><span class="uiux-mono">▶ 01:24 (播放键不镜像)</span></div>
        <div style="display:flex;align-items:center;gap:10px;border-inline-start:3px solid #171717;padding-inline-start:12px;">
          <div style="font-size:13px;">${rtl ? "معرض الأعمال التفاعلية والتصوير الفوتوغرافي" : (exp ? "Interactive Installation & Contemporary Photography Portfolio Archive" : "Interactive Portfolio Archive")}</div>
        </div>
      </div>`;
      ctx.setBadge(rtl ? "RTL" : "LTR");
    }
    const rb = ctx.controls.querySelector("#d110-r"), eb = ctx.controls.querySelector("#d110-e");
    rb.addEventListener("click", () => { rtl = !rtl; rb.setAttribute("aria-pressed", String(rtl)); render(); });
    eb.addEventListener("click", () => { exp = !exp; eb.setAttribute("aria-pressed", String(exp)); render(); });
    render();
  };

  // 111. 混合主动性交互 Mixed-Initiative Interaction
  D[111] = function (ctx) {
    let blocks = [{ who: "HUMAN", text: "1. 展厅入口：CRT 终端展示伪生态监测界面" }];
    const aiNext = ["2. 传感器层：Kinect 捕捉观众驻留时长触发数据裂变", "3. 出口回执：热敏纸打印 2157 年归档时间戳"];
    let aiIdx = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d111-ai">AI 顺势续写一步</button><button type="button" class="demo-btn" id="d111-hu">+ 人类手动插入节点</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-col">${blocks.map((b, i) => `<div class="demo-box-subtle demo-between" style="font-size:12px;"><span><span class="demo-tag ${b.who === "AI" ? "is-inv" : ""}">${b.who}</span> ${b.text}</span><button type="button" class="demo-btn d111-rm" data-i="${i}" style="min-height:24px;padding:2px 6px;">×</button></div>`).join("")}</div>`;
      ctx.stage.querySelectorAll(".d111-rm").forEach((b) => b.addEventListener("click", () => { blocks.splice(Number(b.dataset.i), 1); render(); }));
    }
    ctx.controls.querySelector("#d111-ai").addEventListener("click", () => {
      blocks.push({ who: "AI", text: aiNext[aiIdx % aiNext.length] }); aiIdx++; ctx.setBadge("AI TURN"); render();
    });
    ctx.controls.querySelector("#d111-hu").addEventListener("click", () => {
      blocks.push({ who: "HUMAN", text: "人类调整：增加声景低频共振段落" }); ctx.setBadge("HUMAN TURN"); render();
    });
    render();
  };

  // 112. 可调节自主性 Adjustable Autonomy
  D[112] = function (ctx) {
    const levels = [
      ["L0 纯人工", "AI 静默待命，仅在你主动提问时回答。"],
      ["L1 旁白建议", "AI 在侧边列出 2 条回复要点，由你亲自撰写。"],
      ["L2 草稿待批", "AI 已拟好完整回复草稿，等待你核对后点“发送”。"],
      ["L3 自动代执行", "低风险常规问询已自动回复，仅在汇总日志中报备。"]
    ];
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>AI 自主级别</span><input type="range" id="d112-s" min="0" max="3" step="1" value="2"><strong class="uiux-mono" id="d112-v">L2 草稿待批</strong></div>`;
    const sl = ctx.controls.querySelector("#d112-s"), vEl = ctx.controls.querySelector("#d112-v");
    function render() {
      const i = Number(sl.value); vEl.textContent = levels[i][0];
      ctx.stage.innerHTML = `<div class="demo-box demo-col"><div class="demo-between"><strong>场景：策展人发来作品布展尺寸咨询</strong><span class="demo-tag is-inv">${levels[i][0]}</span></div><p style="margin:0;font-size:12.5px;">${levels[i][1]}</p>${i === 2 ? `<div class="demo-row"><button type="button" class="demo-btn is-primary">批准并发送</button><button type="button" class="demo-btn">修改草稿</button></div>` : ""}</div>`;
      ctx.setBadge(levels[i][0]);
    }
    sl.addEventListener("input", render); render();
  };

  // 113. 信任校准 Trust Calibration
  D[113] = function (ctx) {
    let cal = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d113-tog" aria-pressed="true">信任校准呈现: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = cal
        ? `<div class="demo-box demo-col"><div class="demo-between"><strong>回答：该装置首次展出时间为 2024 年</strong><span class="demo-tag is-inv">置信度 92%</span></div><div class="demo-box-subtle" style="font-size:11.5px;">引用来源：<code>work.html#L68</code> · “Screaming Minerals (2024)”</div><div class="uiux-micro uiux-muted">⚠ 不确定边界：未检索到具体展览开幕日期，请人工核实。</div></div>`
        : `<div class="demo-box"><strong>回答：该装置于 2024 年 3 月 12 日在柏林双年展主馆开幕展出。</strong><div class="uiux-micro uiux-muted" style="margin-top:8px;">(毫无依据的盲目自信编造，极易诱导用户误信)</div></div>`;
      ctx.setBadge(cal ? "CALIBRATED ✓" : "OVERCONFIDENT");
    }
    const tog = ctx.controls.querySelector("#d113-tog");
    tog.addEventListener("click", () => { cal = !cal; tog.setAttribute("aria-pressed", String(cal)); tog.textContent = cal ? "信任校准呈现: 开" : "过度自信黑箱输出: 开"; render(); });
    render();
  };

  // 114. 人在回路 Human-in-the-Loop
  D[114] = function (ctx) {
    let st = "READY";
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d114-run">启动自动化发布流水线</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-col">
        <div class="demo-row" style="justify-content:space-between;">
          <span class="demo-tag ${st !== "READY" ? "is-inv" : ""}">1. AI 生成变更</span><span>→</span>
          <span class="demo-tag ${st === "GATE" ? "is-inv" : ""}">2. 人工审批闸门</span><span>→</span>
          <span class="demo-tag ${st === "DONE" ? "is-inv" : ""}">3. 推送生产</span>
        </div>
        ${st === "GATE" ? `<div class="demo-box" style="margin-top:8px;"><strong>⏸ 等待人类审批：</strong>即将修改 <code>index.html</code> 首页布局。<div class="demo-row" style="margin-top:8px;"><button type="button" class="demo-btn is-primary" id="d114-ok">批准执行 ✓</button><button type="button" class="demo-btn" id="d114-no">驳回终止 ×</button></div></div>` : `<div class="demo-box-subtle" style="font-size:12px;">${st === "DONE" ? "✓ 经人类确认后已安全发布" : st === "REJECTED" ? "× 已被人类拦截，未触及生产环境" : "点击下方启动流水线，观察关键节点自动暂停"}</div>`}
      </div>`;
      const ok = ctx.stage.querySelector("#d114-ok"), no = ctx.stage.querySelector("#d114-no");
      if (ok) ok.addEventListener("click", () => { st = "DONE"; ctx.setBadge("APPROVED ✓"); render(); });
      if (no) no.addEventListener("click", () => { st = "REJECTED"; ctx.setBadge("REJECTED"); render(); });
    }
    ctx.controls.querySelector("#d114-run").addEventListener("click", () => { st = "GATE"; ctx.setBadge("AWAITING HUMAN"); render(); });
    render();
  };

  // 115. 幽灵文本 Ghost Text
  D[115] = function (ctx) {
    const hints = { "hello": " world, welcome to the archive.", "design": " is how it works, not just how it looks.", "ychen": " explores media, interactivity, and visual storytelling." };
    ctx.stage.innerHTML = `<div class="demo-box" style="position:relative;font-family:var(--ux-mono);font-size:13px;padding:12px;">
      <div id="d115-bg" style="pointer-events:none;white-space:pre-wrap;color:#999;min-height:22px;"></div>
      <input id="d115-in" value="design" style="position:absolute;inset:12px;width:calc(100% - 24px);border:0;background:transparent;font:inherit;color:#171717;outline:none;">
    </div><div class="uiux-micro uiux-muted">试试输入 design / hello / ychen，然后按 <strong>Tab</strong> 键一键接纳灰字补全。</div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d115-tab">模拟按 Tab 接纳</button><button type="button" class="demo-btn" id="d115-rst">重置</button></div>`;
    const inp = ctx.stage.querySelector("#d115-in"), bg = ctx.stage.querySelector("#d115-bg");
    function getSuffix() { const v = inp.value.toLowerCase(); return hints[v] || ""; }
    function sync() {
      const suf = getSuffix();
      bg.innerHTML = `<span style="color:transparent;">${inp.value}</span><span>${suf}</span>`;
      ctx.setBadge(suf ? "TAB TO ACCEPT" : "TYPING");
    }
    function accept() { const suf = getSuffix(); if (suf) { inp.value += suf; sync(); ctx.setBadge("ACCEPTED ✓"); } }
    inp.addEventListener("input", sync);
    inp.addEventListener("keydown", (e) => { if (e.key === "Tab" && getSuffix()) { e.preventDefault(); accept(); } });
    ctx.controls.querySelector("#d115-tab").addEventListener("click", accept);
    ctx.controls.querySelector("#d115-rst").addEventListener("click", () => { inp.value = "design"; sync(); inp.focus(); });
    sync();
  };

  // 116. 差异审阅 Diff Review
  D[116] = function (ctx) {
    const hunks = [
      { old: "transition: opacity 0.5s;", next: "animation: ycClip 240ms steps(8);", state: "pending" },
      { old: "border-radius: 12px;", next: "border-radius: 0;", state: "pending" },
      { old: "font-variant: normal;", next: "font-variant-numeric: tabular-nums;", state: "pending" }
    ];
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d116-rst">全部重置为待审</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-col">${hunks.map((h, i) => `<div class="demo-box" style="padding:8px 10px;font-family:var(--ux-mono);font-size:11px;">
        <div style="text-decoration:line-through;color:#777;">- ${h.old}</div>
        <div style="font-weight:700;background:#f0f0f0;padding:2px 4px;margin:3px 0;">+ ${h.next}</div>
        <div class="demo-row" style="margin-top:6px;">
          <button type="button" class="demo-btn ${h.state === "accept" ? "is-primary" : ""}" data-a="${i}" style="min-height:24px;padding:2px 8px;">采纳</button>
          <button type="button" class="demo-btn ${h.state === "reject" ? "is-primary" : ""}" data-r="${i}" style="min-height:24px;padding:2px 8px;">拒绝</button>
          <span class="uiux-muted">${h.state.toUpperCase()}</span>
        </div>
      </div>`).join("")}</div>`;
      ctx.stage.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => { hunks[Number(b.dataset.a)].state = "accept"; render(); }));
      ctx.stage.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => { hunks[Number(b.dataset.r)].state = "reject"; render(); }));
      const acc = hunks.filter((h) => h.state === "accept").length;
      ctx.setBadge(acc + "/3 ACCEPTED");
    }
    ctx.controls.querySelector("#d116-rst").addEventListener("click", () => { hunks.forEach((h) => { h.state = "pending"; }); render(); });
    render();
  };

  // 117. 上下文显性化 Explicit Context
  D[117] = function (ctx) {
    const all = [{ n: "@about.html", tok: 420 }, { n: "@work.html", tok: 1280 }, { n: "@style.css", tok: 960 }, { n: "@selection:L12-40", tok: 180 }];
    let active = new Set([0, 1, 3]);
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">当前可见文件 <strong id="d117-c">3</strong></span><span class="demo-stat">估算 Token <strong id="d117-t">1880</strong></span></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-box demo-col"><div class="uiux-micro uiux-muted">AI 当前读取的显性上下文范围 (点击开关)：</div><div class="demo-row">${all.map((f, i) => `<button type="button" class="demo-btn ${active.has(i) ? "is-primary" : ""}" data-i="${i}">${f.n} ${active.has(i) ? "×" : "+"}</button>`).join("")}</div></div>`;
      ctx.stage.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.i); if (active.has(i)) active.delete(i); else active.add(i); render();
      }));
      const tok = Array.from(active).reduce((s, i) => s + all[i].tok, 0);
      ctx.controls.querySelector("#d117-c").textContent = String(active.size);
      ctx.controls.querySelector("#d117-t").textContent = String(tok);
      ctx.setBadge(tok + " TOK");
    }
    render();
  };

  // 118. 生成式界面 Generative UI
  D[118] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" data-i="time">意图：安排会议</button><button type="button" class="demo-btn" data-i="comp">意图：方案对比</button><button type="button" class="demo-btn" data-i="tune">意图：调节灰阶</button></div>`;
    function render(intent) {
      ctx.controls.querySelectorAll("[data-i]").forEach((b) => b.classList.toggle("is-primary", b.dataset.i === intent));
      if (intent === "time") {
        ctx.stage.innerHTML = `<div class="demo-box demo-col"><span class="uiux-micro">生成式日程选槽组件</span><div class="demo-row">${["周三 10:00", "周三 14:30", "周四 11:00"].map((s) => `<button type="button" class="demo-btn d118-pick">${s}</button>`).join("")}</div></div>`;
        ctx.stage.querySelectorAll(".d118-pick").forEach((b) => b.addEventListener("click", () => { b.classList.toggle("is-primary"); ctx.setBadge(b.textContent); }));
      } else if (intent === "comp") {
        ctx.stage.innerHTML = `<div class="demo-box"><table style="width:100%;border-collapse:collapse;font-size:12px;"><tr><th style="text-align:left;border-bottom:1px solid #171717;padding:4px;">方案</th><th style="text-align:right;border-bottom:1px solid #171717;padding:4px;">帧率</th><th style="text-align:right;border-bottom:1px solid #171717;padding:4px;">体积</th></tr><tr><td style="padding:5px 4px;">SVG Raster</td><td style="text-align:right;">60fps</td><td style="text-align:right;">4KB</td></tr><tr><td style="padding:5px 4px;">Canvas 2D</td><td style="text-align:right;">60fps</td><td style="text-align:right;">6KB</td></tr></table></div>`;
      } else {
        ctx.stage.innerHTML = `<div class="demo-box demo-col"><span class="uiux-micro">生成式实时调色滑块</span><div id="d118-sw" style="height:44px;background:#555;border:1px solid #171717;"></div><input type="range" id="d118-sl" min="0" max="255" value="85" style="accent-color:#171717;"></div>`;
        ctx.stage.querySelector("#d118-sl").addEventListener("input", (e) => { const v = e.target.value; ctx.stage.querySelector("#d118-sw").style.background = `rgb(${v},${v},${v})`; ctx.setBadge("L=" + v); });
      }
      ctx.setBadge("GEN UI: " + intent.toUpperCase());
    }
    ctx.controls.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => render(b.dataset.i)));
    render("time");
  };

  // 119. 撤销优于确认 Undo Over Confirm
  D[119] = function (ctx) {
    let list = ["作品草稿 A", "展览海报 B", "策展邮件 C"], lastDel = null, timer = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d119-rst">恢复全部</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-col">${list.map((t, i) => `<div class="demo-box-subtle demo-between" style="font-size:12.5px;"><span>${t}</span><button type="button" class="demo-btn d119-del" data-i="${i}">删除</button></div>`).join("") || `<div class="demo-box-subtle" style="font-size:12px;">全部已清空</div>`}</div>${lastDel ? `<div class="demo-box demo-between" style="background:#171717;color:#fff;margin-top:8px;"><span>已删除 “${lastDel.text}”</span><button type="button" class="demo-btn" id="d119-u">撤销 Undo (5s)</button></div>` : ""}`;
      ctx.stage.querySelectorAll(".d119-del").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.i); lastDel = { idx: i, text: list.splice(i, 1)[0] };
        window.clearTimeout(timer); timer = window.setTimeout(() => { lastDel = null; render(); }, 5000);
        ctx.setBadge("DELETED · UNDO"); render();
      }));
      const u = ctx.stage.querySelector("#d119-u");
      if (u) u.addEventListener("click", () => {
        if (lastDel) { list.splice(lastDel.idx, 0, lastDel.text); lastDel = null; window.clearTimeout(timer); ctx.setBadge("UNDONE ✓"); render(); }
      });
    }
    ctx.controls.querySelector("#d119-rst").addEventListener("click", () => { list = ["作品草稿 A", "展览海报 B", "策展邮件 C"]; lastDel = null; render(); });
    render();
    ctx.onCleanup(() => window.clearTimeout(timer));
  };

  // 120. 刻意摩擦 Deliberate Friction
  D[120] = function (ctx) {
    ctx.stage.innerHTML = `<div class="demo-box demo-col"><div class="uiux-micro">高危不可逆操作：永久删除仓库</div><div style="font-size:12px;">请输入 <strong class="uiux-mono">ylianchen/archive</strong> 以解锁删除按钮：</div><input class="demo-input" id="d120-in" placeholder="输入仓库名核对..."><button type="button" class="demo-btn is-primary" id="d120-go" disabled>永久删除仓库</button></div>`;
    ctx.controls.innerHTML = `<span class="demo-stat">状态 <strong id="d120-st">已锁定 (防误触)</strong></span>`;
    const inp = ctx.stage.querySelector("#d120-in"), btn = ctx.stage.querySelector("#d120-go"), st = ctx.controls.querySelector("#d120-st");
    inp.addEventListener("input", () => {
      const ok = inp.value.trim() === "ylianchen/archive";
      btn.disabled = !ok; st.textContent = ok ? "已核对解锁" : "已锁定 (防误触)"; ctx.setBadge(ok ? "UNLOCKED" : "LOCKED");
    });
    btn.addEventListener("click", () => { st.textContent = "已执行高危删除 ✓"; ctx.setBadge("DELETED"); inp.value = ""; btn.disabled = true; });
  };

  // 121. 宽容输入 Forgiving Input
  D[121] = function (ctx) {
    ctx.stage.innerHTML = `<input class="demo-input" id="d121-in" value="2026.12.9" placeholder="试试 2026/12/09 · Dec 9 2026 · 138 0013 8000"><div class="demo-box-subtle" id="d121-out" style="margin-top:8px;font-family:var(--ux-mono);font-size:12px;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row">${["2026.12.9", "Dec 9, 2026", "  +49 170-889 1234 "].map((s) => `<button type="button" class="demo-btn d121-p">${s.trim()}</button>`).join("")}</div>`;
    const inp = ctx.stage.querySelector("#d121-in"), out = ctx.stage.querySelector("#d121-out");
    function parse() {
      const raw = inp.value.trim();
      const d = new Date(raw.replace(/\./g, "-"));
      const digits = raw.replace(/[^\d+]/g, "");
      if (!isNaN(d.getTime()) && /[a-zA-Z]|[-./]/.test(raw) && !raw.startsWith("+")) {
        const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        out.textContent = "自动规范化日期 → " + iso + " ✓"; ctx.setBadge("DATE OK");
      } else if (digits.length >= 7) {
        out.textContent = "自动清洗电话号码 → " + digits + " ✓"; ctx.setBadge("PHONE OK");
      } else { out.textContent = "输入任意常见日期或电话格式，系统自动兼容清洗。"; }
    }
    inp.addEventListener("input", parse);
    ctx.controls.querySelectorAll(".d121-p").forEach((b) => b.addEventListener("click", () => { inp.value = b.textContent; parse(); }));
    parse();
  };

  // 122. 早奖励晚惩罚 Reward Early, Punish Late
  D[122] = function (ctx) {
    let touched = false;
    ctx.stage.innerHTML = `<div class="demo-col"><label class="uiux-micro">邮箱地址 (输入时绝不提前报错，失焦再提示；改对立刻通过)</label><input class="demo-input" id="d122-in" placeholder="输入 name@uni-weimar.de"><div id="d122-m" style="font-size:12px;min-height:20px;"></div></div>`;
    ctx.controls.innerHTML = `<span class="demo-stat">校验状态 <strong id="d122-st">输入中 (宽容静默)</strong></span>`;
    const inp = ctx.stage.querySelector("#d122-in"), m = ctx.stage.querySelector("#d122-m"), st = ctx.controls.querySelector("#d122-st");
    const valid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    inp.addEventListener("input", () => {
      if (valid(inp.value)) { m.textContent = "✓ 邮箱格式正确 (早奖励：当前按键立刻通过)"; st.textContent = "VALID ✓"; ctx.setBadge("REWARD EARLY"); }
      else if (touched) { m.textContent = "⚠ 请输入完整邮箱格式 (含 @ 与域名)"; st.textContent = "INVALID"; }
      else { m.textContent = ""; st.textContent = "输入中 (不打断)"; }
    });
    inp.addEventListener("blur", () => {
      touched = true;
      if (!valid(inp.value) && inp.value.length > 0) { m.textContent = "⚠ 失焦后温和提示：邮箱格式似乎不完整"; st.textContent = "PUNISH LATE"; ctx.setBadge("PUNISH LATE"); }
    });
  };

  // 123. 打扰梯度 Interruption Gradient
  D[123] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d123-vp" style="position:relative;height:185px;border:1px solid #171717;padding:12px;background:#fff;overflow:hidden;"><div id="d123-ban" style="display:none;background:#171717;color:#fff;padding:6px 10px;font-size:11px;margin-bottom:8px;">横幅提示：检测到新版本可用，随时刷新更新。</div><strong>主工作区内容</strong><p style="font-size:12px;color:#555;margin:6px 0;">点击下方不同打扰层级，感受对工作流的不同中断力度。</p><div id="d123-inl" style="display:none;font-size:11px;border-left:2px solid #171717;padding-left:8px;">行内提示：已自动保存草稿。</div><div id="d123-tst" style="display:none;position:absolute;right:10px;bottom:10px;background:#171717;color:#fff;padding:6px 10px;font-size:11px;">轻提示 Toast：链接已复制</div><div id="d123-mod" style="display:none;position:absolute;inset:0;background:rgba(23,23,23,0.65);align-items:center;justify-content:center;"><div class="demo-box" style="width:230px;text-align:center;"><strong>模态阻断弹窗</strong><p style="font-size:11px;margin:6px 0 10px;">最高打扰级：必须处理才能继续。</p><button type="button" class="demo-btn is-primary" id="d123-cl">我知道了</button></div></div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" data-lv="1">1. 行内</button><button type="button" class="demo-btn" data-lv="2">2. Toast</button><button type="button" class="demo-btn" data-lv="3">3. 横幅</button><button type="button" class="demo-btn is-primary" data-lv="4">4. 模态弹窗</button></div>`;
    const inl = ctx.stage.querySelector("#d123-inl"), tst = ctx.stage.querySelector("#d123-tst"), ban = ctx.stage.querySelector("#d123-ban"), mod = ctx.stage.querySelector("#d123-mod");
    function hideAll() { inl.style.display = "none"; tst.style.display = "none"; ban.style.display = "none"; mod.style.display = "none"; }
    ctx.controls.querySelectorAll("[data-lv]").forEach((b) => b.addEventListener("click", () => {
      hideAll(); const lv = b.dataset.lv;
      if (lv === "1") inl.style.display = "block";
      if (lv === "2") tst.style.display = "block";
      if (lv === "3") ban.style.display = "block";
      if (lv === "4") mod.style.display = "flex";
      ctx.setBadge("LEVEL " + lv);
    }));
    ctx.stage.querySelector("#d123-cl").addEventListener("click", hideAll);
  };

  // 124. 防呆设计 Poka-Yoke
  D[124] = function (ctx) {
    let poka = true;
    ctx.stage.innerHTML = `<div class="demo-box demo-col"><div class="demo-between"><span class="uiux-small">出发日期</span><input type="date" id="d124-s" class="demo-input" value="2026-12-15" style="width:170px;"></div><div class="demo-between"><span class="uiux-small">返程日期</span><input type="date" id="d124-e" class="demo-input" value="2026-12-20" style="width:170px;"></div><div id="d124-m" class="uiux-micro uiux-muted">防呆模式：返程日期天然禁用早于出发日的非法选项。</div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d124-tog" aria-pressed="true">防呆结构约束: 开</button></div>`;
    const s = ctx.stage.querySelector("#d124-s"), e = ctx.stage.querySelector("#d124-e"), m = ctx.stage.querySelector("#d124-m"), tog = ctx.controls.querySelector("#d124-tog");
    function sync() {
      if (poka) { e.min = s.value; if (e.value < s.value) e.value = s.value; m.textContent = "✓ 返程 min 已自动锁为 " + s.value + "，物理杜绝倒挂错误"; ctx.setBadge("POKA-YOKE ✓"); }
      else { e.min = ""; m.textContent = e.value < s.value ? "⚠ 事后报错：返程日期不能早于出发日期！" : "无约束模式：你可以选出早于出发日的非法返程日"; ctx.setBadge(e.value < s.value ? "INVALID!" : "UNCONSTRAINED"); }
    }
    s.addEventListener("change", sync); e.addEventListener("change", sync);
    tog.addEventListener("click", () => { poka = !poka; tog.setAttribute("aria-pressed", String(poka)); tog.textContent = "防呆结构约束: " + (poka ? "开" : "关"); sync(); });
    sync();
  };

  // 125. 语义设计令牌 Semantic Design Tokens
  D[125] = function (ctx) {
    const themes = {
      paper: { bg: "#ffffff", fg: "#171717", sub: "#f5f5f5", bd: "#171717" },
      ink: { bg: "#171717", fg: "#ffffff", sub: "#262626", bd: "#ffffff" },
      hc: { bg: "#000000", fg: "#ffffff", sub: "#000000", bd: "#ffffff" }
    };
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" data-t="paper">Paper</button><button type="button" class="demo-btn" data-t="ink">Ink</button><button type="button" class="demo-btn" data-t="hc">High-Contrast</button></div>`;
    function render(name) {
      const tk = themes[name];
      ctx.controls.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("is-primary", b.dataset.t === name));
      ctx.stage.innerHTML = `<div style="background:${tk.bg};color:${tk.fg};border:2px solid ${tk.bd};padding:16px;"><div class="uiux-micro" style="opacity:0.75;">TOKENIZED CARD</div><strong style="font-size:16px;">组件只消费语义令牌</strong><div style="margin-top:10px;padding:8px;background:${tk.sub};border:1px solid ${tk.bd};font-family:var(--ux-mono);font-size:11px;">--surface-bg: ${tk.bg}<br>--text-primary: ${tk.fg}<br>--border-strong: ${tk.bd}</div></div>`;
      ctx.setBadge("THEME: " + name.toUpperCase());
    }
    ctx.controls.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => render(b.dataset.t)));
    render("paper");
  };

  // 126. 容器查询 Container Queries
  D[126] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>父容器宽度</span><input type="range" id="d126-w" min="180" max="420" value="360"><strong class="uiux-mono" id="d126-v">360px</strong></div>`;
    ctx.stage.innerHTML = `<style>.d126-wrap{container-type:inline-size;margin:0 auto;border:1px dashed #171717;padding:10px;}.d126-card{display:flex;flex-direction:column;gap:8px;border:1px solid #171717;padding:10px;background:#fff;}.d126-thumb{height:64px;background:#171717;color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;}@container (min-width:300px){.d126-card{flex-direction:row;align-items:center;}.d126-thumb{width:96px;flex-shrink:0;}}</style><div class="d126-wrap" id="d126-box" style="width:360px;max-width:100%;"><div class="d126-card"><div class="d126-thumb">4:3</div><div><strong style="font-size:13px;">Abyss Archive</strong><div style="font-size:11px;color:#555;">&lt;300px 纵向叠放 · ≥300px 横向展开</div></div></div></div>`;
    const sl = ctx.controls.querySelector("#d126-w"), vEl = ctx.controls.querySelector("#d126-v"), box = ctx.stage.querySelector("#d126-box");
    sl.addEventListener("input", () => { const w = Number(sl.value); vEl.textContent = w + "px"; box.style.width = w + "px"; ctx.setBadge(w >= 300 ? "@CONTAINER ROW" : "@CONTAINER STACK"); });
  };

  // 127. 无头组件 Headless Components
  D[127] = function (ctx) {
    let checked = true, skin = "brut";
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" data-s="brut">皮肤 A: 粗野方框</button><button type="button" class="demo-btn" data-s="pill">皮肤 B: 极简药丸</button><button type="button" class="demo-btn" data-s="txt">皮肤 C: 纯文本括号</button></div>`;
    function render() {
      let ui = "";
      if (skin === "brut") ui = `<button type="button" role="switch" aria-checked="${checked}" id="d127-sw" style="width:76px;height:36px;border:2px solid #171717;background:${checked ? "#171717" : "#fff"};color:${checked ? "#fff" : "#171717"};font-family:var(--ux-mono);font-weight:700;cursor:pointer;">${checked ? "■ ON" : "□ OFF"}</button>`;
      else if (skin === "pill") ui = `<button type="button" role="switch" aria-checked="${checked}" id="d127-sw" style="width:64px;height:32px;border-radius:999px;border:1.5px solid #171717;background:${checked ? "#171717" : "#eee"};position:relative;cursor:pointer;"><span style="position:absolute;top:3px;left:${checked ? "34px" : "3px"};width:23px;height:23px;border-radius:50%;background:${checked ? "#fff" : "#171717"};transition:left 140ms steps(4);"></span></button>`;
      else ui = `<button type="button" role="switch" aria-checked="${checked}" id="d127-sw" class="demo-btn">${checked ? "(Motion: ON)" : "(Motion: OFF)"}</button>`;
      ctx.stage.innerHTML = `<div class="demo-box" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:24px;">${ui}<div class="uiux-mono uiux-muted" style="font-size:11px;">共享无头内核：role="switch" · aria-checked="${checked}"</div></div>`;
      ctx.stage.querySelector("#d127-sw").addEventListener("click", () => { checked = !checked; ctx.setBadge(checked ? "ON" : "OFF"); render(); });
    }
    ctx.controls.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => {
      skin = b.dataset.s; ctx.controls.querySelectorAll("[data-s]").forEach((x) => x.classList.toggle("is-primary", x === b)); render();
    }));
    render();
  };

  // 128. 峰终定律 Peak-End Rule
  D[128] = function (ctx) {
    let craft = true, step = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d128-tog" aria-pressed="true">打磨高光收尾体验: 开</button></div>`;
    function render() {
      const done = step >= 3;
      ctx.stage.innerHTML = `<div class="demo-box demo-col" style="text-align:center;padding:20px;">
        <div class="uiux-micro uiux-muted">STEP ${Math.min(3, step + 1)} / 3</div>
        ${!done ? `<strong style="font-size:15px;">${["核对展品信息", "确认运输包装", "点击最终提交"][step]}</strong><button type="button" class="demo-btn is-primary" id="d128-nx" style="margin:8px auto 0;">继续下一步 →</button>`
          : (craft ? `<div style="background:#171717;color:#fff;padding:16px;"><div class="uiux-mono" style="font-size:20px;">■ 归档完成 ✓</div><div style="font-size:12px;margin-top:6px;">您的作品回执 #YCH-2026 已生成 · 整体记忆评分 9.4/10</div></div>`
            : `<div style="padding:16px;border:1px solid #ccc;color:#777;">OK. Request finished.<div style="font-size:11px;margin-top:6px;">冷漠平淡结尾 · 整体记忆评分 5.8/10</div></div>`)}
        ${done ? `<button type="button" class="demo-btn" id="d128-re" style="margin:8px auto 0;">再走一遍流程</button>` : ""}
      </div>`;
      const nx = ctx.stage.querySelector("#d128-nx"), re = ctx.stage.querySelector("#d128-re");
      if (nx) nx.addEventListener("click", () => { step++; ctx.setBadge(step >= 3 ? (craft ? "PEAK END ★" : "FLAT END") : "STEP " + (step + 1)); render(); });
      if (re) re.addEventListener("click", () => { step = 0; render(); });
    }
    const tog = ctx.controls.querySelector("#d128-tog");
    tog.addEventListener("click", () => { craft = !craft; step = 3; tog.setAttribute("aria-pressed", String(craft)); tog.textContent = craft ? "打磨高光收尾体验: 开" : "平淡无反馈收尾: 开"; render(); });
    render();
  };

  // 129. 冷静技术 Calm Technology
  D[129] = function (ctx) {
    let calm = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d129-tog" aria-pressed="true">冷静外围感知模式: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = calm
        ? `<div class="demo-box demo-col" style="padding:18px;"><strong>专注写作工作台</strong><p style="margin:0;font-size:12.5px;color:#555;">界面保持安静，仅在底部角落用极低声量的呼吸点告知“云端同步正常”。</p><div class="demo-between" style="padding-top:10px;border-top:1px solid #eee;font-size:11px;color:#777;"><span>字数 1,420</span><span>● 已安静同步</span></div></div>`
        : `<div class="demo-box demo-col" style="padding:14px;border-width:2px;"><div style="background:#171717;color:#fff;padding:6px 8px;font-size:11px;font-weight:700;">🔔 您有 14 条未读动态 · 立即查看！</div><div style="border:1px solid #171717;padding:6px 8px;font-size:11px;">⚡ 本周活跃度落后 82% 用户，快发一篇！</div><div style="border:1px solid #171717;padding:6px 8px;font-size:11px;">🎁 限时弹窗：开启推送通知！</div></div>`;
      ctx.setBadge(calm ? "CALM TECH" : "NOISY ANXIETY");
    }
    const tog = ctx.controls.querySelector("#d129-tog");
    tog.addEventListener("click", () => { calm = !calm; tog.setAttribute("aria-pressed", String(calm)); tog.textContent = calm ? "冷静外围感知模式: 开" : "焦虑通知轰炸模式: 开"; render(); });
    render();
  };

  // 130. 暗黑模式反模式 Dark Patterns
  D[130] = function (ctx) {
    let ethical = false;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d130-tog" aria-pressed="false">切换至：诚实伦理界面 (对比暗黑诱导)</button></div>`;
    function render() {
      ctx.stage.innerHTML = ethical
        ? `<div class="demo-box demo-col"><strong>邮件通讯偏好设置</strong><p style="margin:0;font-size:12.5px;color:#444;">是否希望每月收到一次最新展览与开源作品更新？可随时一键退订。</p><div class="demo-row"><button type="button" class="demo-btn is-primary" style="flex:1;">订阅月报</button><button type="button" class="demo-btn" style="flex:1;">暂不订阅</button></div><div class="uiux-micro uiux-muted">✓ 对等视觉权重 · 无虚假倒计时 · 尊重用户选择</div></div>`
        : `<div class="demo-box demo-col" style="border-width:2px;"><div class="uiux-mono" style="font-size:11px;background:#171717;color:#fff;padding:4px 8px;">⚠ 虚假倒计时：仅剩 00:49 错过永不再来！</div><strong>立即升级 Pro 会员！</strong><button type="button" class="demo-btn is-primary" style="width:100%;height:42px;">我要变优秀，立即订阅</button><button type="button" style="border:0;background:none;color:#aaa;font-size:10px;cursor:pointer;text-decoration:underline;">不，我喜欢保持平庸并放弃成长机会</button><div class="uiux-micro uiux-muted">反模式解剖：虚假紧迫感 + 视觉失衡 + 羞辱式拒绝文案</div></div>`;
      ctx.setBadge(ethical ? "ETHICAL UI ✓" : "DARK PATTERN ⚠");
    }
    const tog = ctx.controls.querySelector("#d130-tog");
    tog.addEventListener("click", () => { ethical = !ethical; tog.setAttribute("aria-pressed", String(ethical)); tog.textContent = ethical ? "当前：诚实伦理界面 (点击看暗黑反模式)" : "切换至：诚实伦理界面 (对比暗黑诱导)"; render(); });
    render();
  };
})();
