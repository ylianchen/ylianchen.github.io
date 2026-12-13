/* ==========================================================================
   UI/UX Interactive Demos Part 3: Terms 067–104
   Cat 6: 信息架构 (67–74) | Cat 7: 视觉感知 (75–85) | Cat 8: 人体工学 (86–91) | Cat 9: 工艺排版 (92–104)
   ========================================================================== */
(function () {
  "use strict";
  const D = (window.UIUX_DEMOS = window.UIUX_DEMOS || {});

  function setupCanvas(canvas, h) {
    const cssW = Math.max(260, canvas.clientWidth || 420);
    const cssH = h || 200;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = cssH + "px";
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w: cssW, h: cssH };
  }

  // 67. 信息气味 Information Scent
  D[67] = function (ctx) {
    let high = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d67-tog" aria-pressed="true">高信息气味文案: 开</button></div>`;
    function render() {
      const list = high
        ? ["下载 2026 作品集画册 (PDF · 24页 · 4.2MB)", "查看《Abyss Archive》装置图纸与电路清单", "预约魏玛工作室参观时段 (30分钟)"]
        : ["点击这里查看更多", "了解更多详情 →", "立即前往"];
      ctx.stage.innerHTML = `<div class="demo-col">${list.map((t) => `<button type="button" class="demo-box demo-between d67-l" style="cursor:pointer;text-align:left;font-size:12.5px;"><span>${t}</span><span>↗</span></button>`).join("")}</div>`;
      ctx.stage.querySelectorAll(".d67-l").forEach((b) => b.addEventListener("click", () => ctx.setBadge(high ? "CLEAR SCENT" : "VAGUE")));
    }
    const tog = ctx.controls.querySelector("#d67-tog");
    tog.addEventListener("click", () => { high = !high; tog.setAttribute("aria-pressed", String(high)); tog.textContent = high ? "高信息气味文案: 开" : "低气味模糊文案: 开"; render(); });
    render();
  };

  // 68. 信息觅食 Information Foraging
  D[68] = function (ctx) {
    let scannable = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d68-tog" aria-pressed="true">高可扫读结构: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = scannable
        ? `<div class="demo-box demo-col" style="font-size:12.5px;"><div class="demo-between"><strong>EXHIBITION SPEC</strong><span class="demo-tag is-inv">2026 · BREMEN</span></div><div>• <strong>面积需求：</strong>4.5m × 3.2m 暗室空间</div><div>• <strong>设备清单：</strong>CRT 显示器、Kinect、短焦投影仪</div><div>• <strong>展期：</strong>2026.09.15 – 2026.10.20</div></div>`
        : `<div class="demo-box" style="font-size:12.5px;line-height:1.7;">本次作品将于二零二六年九月十五日至十月二十日在不来梅展出需要准备四点五米乘三点二米的暗室空间并且提前调试好老式显像管显示器红外体感传感器以及一台高清短焦投影仪以便观众进入后即可触发互动。</div>`;
    }
    const tog = ctx.controls.querySelector("#d68-tog");
    tog.addEventListener("click", () => { scannable = !scannable; tog.setAttribute("aria-pressed", String(scannable)); tog.textContent = scannable ? "高可扫读结构: 开" : "密集纯文字墙: 开"; render(); });
    render();
  };

  // 69. 渐进式披露 Progressive Disclosure
  D[69] = function (ctx) {
    let adv = false;
    ctx.controls.innerHTML = `<span class="uiux-micro uiux-muted">默认只露核心项，专家按需逐层展开。</span>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-box demo-col">
          <div class="demo-between"><span class="uiux-small">导出格式</span><span class="demo-tag is-inv">PNG · 2x</span></div>
          <div class="demo-between"><span class="uiux-small">画布背景</span><span class="demo-tag">#FFFFFF</span></div>
          <button type="button" class="demo-btn" id="d69-adv">${adv ? "− 收起高级色彩与压缩参数" : "+ 展开高级参数 (色彩空间 / DPI / 元数据)"}</button>
          ${adv ? `<div class="demo-box-subtle demo-col" style="font-size:12px;"><div>色彩配置文件：Display P3 / sRGB</div><div>打印分辨率：300 DPI</div><div>保留 EXIF 摄影参数：是</div></div>` : ""}
        </div>`;
      ctx.stage.querySelector("#d69-adv").addEventListener("click", () => { adv = !adv; ctx.setBadge(adv ? "LAYER 2 OPEN" : "CORE ONLY"); render(); });
    }
    render();
  };

  // 70. 分面导航 Faceted Navigation
  D[70] = function (ctx) {
    const db = [
      { t: "Abyss Archive", m: "装置", y: "2026" },
      { t: "Screaming Minerals", m: "装置", y: "2024" },
      { t: "Iterative Live", m: "装置", y: "2023" },
      { t: "SA(f)E SPACE", m: "表演", y: "2022" },
      { t: "Road Rage", m: "游戏", y: "2021" },
      { t: "The Window", m: "游戏", y: "2018" }
    ];
    let fm = "ALL", fy = "ALL";
    ctx.controls.innerHTML = `<div class="demo-row" id="d70-c"></div>`;
    function render() {
      const res = db.filter((x) => (fm === "ALL" || x.m === fm) && (fy === "ALL" || x.y === fy));
      ctx.stage.innerHTML = `<div class="demo-between"><span class="uiux-micro">匹配结果</span><span class="demo-tag is-inv">${res.length} / ${db.length}</span></div><div class="demo-col">${res.length ? res.map((x) => `<div class="demo-box-subtle demo-between" style="font-size:12px;"><strong>${x.t}</strong><span class="uiux-mono">${x.m} · ${x.y}</span></div>`).join("") : `<div class="demo-box-subtle" style="font-size:12px;">当前维度组合无匹配项</div>`}</div>`;
      ctx.controls.querySelector("#d70-c").innerHTML =
        ["ALL", "装置", "表演", "游戏"].map((m) => `<button type="button" class="demo-btn ${fm === m ? "is-primary" : ""}" data-m="${m}">${m}</button>`).join("") +
        ["ALL", "2026", "2024", "2021"].map((y) => `<button type="button" class="demo-btn ${fy === y ? "is-primary" : ""}" data-y="${y}">${y}</button>`).join("");
      ctx.controls.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { fm = b.dataset.m; render(); }));
      ctx.controls.querySelectorAll("[data-y]").forEach((b) => b.addEventListener("click", () => { fy = b.dataset.y; render(); }));
      ctx.setBadge(res.length + " FOUND");
    }
    render();
  };

  // 71. 语义距离 Semantic Distance
  D[71] = function (ctx) {
    let human = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d71-tog" aria-pressed="true">贴近用户自然语言: 开</button></div>`;
    function render() {
      const pairs = human
        ? [["作品库已同步", "刚刚更新"], ["重新整理离线缓存", "释放 12MB 空间"], ["此作品暂未公开展出", "仅作者可见"]]
        : [["HTTP 200 OK / ETag Valid", "t=17967"], ["Purge IndexedDB Shard", "12,482 KB"], ["ERR_VISIBILITY_FLAG_0", "ACL=PRIVATE"]];
      ctx.stage.innerHTML = `<div class="demo-col">${pairs.map(([a, b]) => `<div class="demo-box demo-between" style="font-size:12.5px;"><strong>${a}</strong><span class="uiux-mono uiux-muted" style="font-size:11px;">${b}</span></div>`).join("")}</div>`;
    }
    const tog = ctx.controls.querySelector("#d71-tog");
    tog.addEventListener("click", () => { human = !human; tog.setAttribute("aria-pressed", String(human)); tog.textContent = human ? "贴近用户自然语言: 开" : "底层工程报错黑话: 开"; render(); });
    render();
  };

  // 72. 命令面板 Command Palette
  D[72] = function (ctx) {
    const cmds = [
      { k: "toggle motion", n: "切换步进动效开关", s: "M" },
      { k: "open photo", n: "跳转摄影画廊 (Photography)", s: "G P" },
      { k: "open work", n: "跳转装置作品集 (Work)", s: "G W" },
      { k: "invert theme", n: "预览反色画布检查", s: "I" },
      { k: "random term", n: "随机跳转一个 UI/UX 术语", s: "R" }
    ];
    let sel = 0;
    ctx.stage.innerHTML = `<div class="demo-box" style="padding:0;"><input class="demo-input" id="d72-in" placeholder="输入命令过滤 (↑/↓ 选择, Enter 执行)..." style="border:0;border-bottom:1px solid #171717;"><div id="d72-list"></div></div>`;
    ctx.controls.innerHTML = `<div class="demo-between"><span class="demo-stat">最近执行 <strong id="d72-out">-</strong></span><span class="uiux-micro uiux-muted">全站也支持 ⌘K / Ctrl+K</span></div>`;
    const inp = ctx.stage.querySelector("#d72-in"), list = ctx.stage.querySelector("#d72-list"), out = ctx.controls.querySelector("#d72-out");
    function filtered() { const q = inp.value.trim().toLowerCase(); return cmds.filter((c) => !q || c.n.toLowerCase().includes(q) || c.k.includes(q)); }
    function draw() {
      const f = filtered(); sel = Math.max(0, Math.min(f.length - 1, sel));
      list.innerHTML = f.map((c, i) => `<div class="d72-r" data-i="${i}" style="padding:8px 10px;display:flex;justify-content:space-between;font-size:12px;cursor:pointer;background:${i === sel ? "#171717" : "#fff"};color:${i === sel ? "#fff" : "#171717"};border-bottom:1px solid #eee;"><span>${c.n}</span><span class="uiux-mono">${c.s}</span></div>`).join("") || `<div style="padding:10px;font-size:12px;color:#777;">无匹配命令</div>`;
      list.querySelectorAll(".d72-r").forEach((r) => r.addEventListener("click", () => run(f[Number(r.dataset.i)])));
    }
    function run(c) { if (!c) return; out.textContent = c.n + " ✓"; ctx.setBadge("EXEC"); }
    inp.addEventListener("input", () => { sel = 0; draw(); });
    inp.addEventListener("keydown", (e) => {
      const f = filtered();
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, f.length); draw(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + Math.max(1, f.length)) % Math.max(1, f.length); draw(); }
      if (e.key === "Enter") { e.preventDefault(); run(f[sel]); }
    });
    draw();
  };

  // 73. 寻路定位 Wayfinding
  D[73] = function (ctx) {
    const tree = { Archive: { Installations: { "Abyss Archive": {}, "SEED": {} }, Games: { "Road Rage": {}, "The Window": {} } } };
    let path = ["Archive", "Installations", "Abyss Archive"];
    ctx.controls.innerHTML = `<span class="uiux-micro uiux-muted">点击面包屑回退或点击子节点深入，随时明确“我在哪、能去哪”。</span>`;
    function nodeAt(p) { return p.reduce((acc, k) => (acc && acc[k]) || {}, tree); }
    function render() {
      const children = Object.keys(nodeAt(path));
      ctx.stage.innerHTML = `
        <div class="demo-row" style="padding-bottom:10px;border-bottom:1px solid #171717;">
          ${path.map((seg, i) => `<button type="button" class="demo-btn ${i === path.length - 1 ? "is-primary" : ""}" data-p="${i}">${seg}</button>${i < path.length - 1 ? "<span>/</span>" : ""}`).join("")}
        </div>
        <div class="demo-box-subtle" style="margin-top:8px;">
          <div class="uiux-micro uiux-muted" style="margin-bottom:8px;">当前位置：${path.join(" → ")}</div>
          <div class="demo-row">${children.length ? children.map((c) => `<button type="button" class="demo-btn d73-ch" data-c="${c}">进入 ${c} →</button>`).join("") : `<span class="uiux-small">已抵达末端作品页 · 点击上方任意面包屑返回上级</span>`}</div>
        </div>`;
      ctx.stage.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { path = path.slice(0, Number(b.dataset.p) + 1); ctx.setBadge("DEPTH " + path.length); render(); }));
      ctx.stage.querySelectorAll(".d73-ch").forEach((b) => b.addEventListener("click", () => { path.push(b.dataset.c); ctx.setBadge("DEPTH " + path.length); render(); }));
    }
    render();
  };

  // 74. 零结果救援 Zero-State Rescue
  D[74] = function (ctx) {
    const catalog = ["Typography", "Touch Slop", "Spring Physics", "Optical Alignment", "Fitts Law"];
    ctx.stage.innerHTML = `<input class="demo-input" id="d74-in" value="typgoraphy" placeholder="试试输入拼写错误..."><div id="d74-out" class="demo-box-subtle" style="margin-top:8px;"></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d74-typo">填入错别字 “typgoraphy”</button></div>`;
    const inp = ctx.stage.querySelector("#d74-in"), out = ctx.stage.querySelector("#d74-out");
    function render() {
      const q = inp.value.trim().toLowerCase();
      const hits = catalog.filter((c) => c.toLowerCase().includes(q));
      if (hits.length) {
        out.innerHTML = hits.map((h) => `<div style="font-size:12.5px;padding:3px 0;">✓ ${h}</div>`).join("");
        ctx.setBadge(hits.length + " HITS");
      } else {
        out.innerHTML = `<div style="font-size:12.5px;margin-bottom:8px;">未找到 “${inp.value}”。您是不是想找：<button type="button" class="demo-btn is-primary" id="d74-fix">Typography</button></div><div class="demo-row">${["Touch Slop", "Spring Physics", "Fitts Law"].map((s) => `<button type="button" class="demo-btn d74-s">${s}</button>`).join("")}</div>`;
        out.querySelector("#d74-fix").addEventListener("click", () => { inp.value = "Typography"; render(); });
        out.querySelectorAll(".d74-s").forEach((b) => b.addEventListener("click", () => { inp.value = b.textContent; render(); }));
        ctx.setBadge("RESCUED");
      }
    }
    inp.addEventListener("input", render);
    ctx.controls.querySelector("#d74-typo").addEventListener("click", () => { inp.value = "typgoraphy"; render(); });
    render();
  };

  // 75. 变化盲视 Change Blindness
  D[75] = function (ctx) {
    let flick = true, alt = false, timer = 0;
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d75-cv"></canvas>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d75-sw">切换画面 A / B</button><button type="button" class="demo-btn is-primary" id="d75-fl" aria-pressed="true">夹入 180ms 闪白遮罩: 开</button></div>`;
    const cv = ctx.stage.querySelector("#d75-cv"), flBtn = ctx.controls.querySelector("#d75-fl");
    function draw(blank) {
      const { g, w, h } = setupCanvas(cv, 195);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      if (blank) return;
      g.strokeStyle = "#171717";
      for (let i = 0; i < 6; i++) {
        const x = 22 + i * ((w - 44) / 5);
        g.strokeRect(x - 16, 40, 32, 32);
        if (i !== 3 || !alt) g.fillStyle = "#171717", g.fillRect(x - 10, 110, 20, 44);
      }
      g.fillStyle = "#171717"; g.font = "11px monospace";
      g.fillText(alt ? "SCENE B (第 4 根立柱消失了)" : "SCENE A", 12, 22);
    }
    ctx.controls.querySelector("#d75-sw").addEventListener("click", () => {
      alt = !alt;
      if (flick) { draw(true); timer = window.setTimeout(() => draw(false), 180); ctx.setBadge("MASKED"); }
      else { draw(false); ctx.setBadge("DIRECT"); }
    });
    flBtn.addEventListener("click", () => { flick = !flick; flBtn.setAttribute("aria-pressed", String(flick)); flBtn.textContent = "夹入 180ms 闪白遮罩: " + (flick ? "开" : "关"); });
    draw(false);
    ctx.onCleanup(() => window.clearTimeout(timer));
  };

  // 76. 无意视盲 Inattentional Blindness
  D[76] = function (ctx) {
    ctx.stage.innerHTML = `<div style="position:relative;"><canvas class="demo-canvas" id="d76-cv"></canvas><div id="d76-note" style="position:absolute;right:8px;bottom:8px;padding:3px 6px;border:1px solid #999;background:#fff;font-size:10px;opacity:0;transition:opacity 400ms;">角落静默警告：磁盘已满</div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d76-go">开始 3 秒数圆点任务</button><span class="demo-stat" id="d76-res">专注盯住移动圆点</span></div>`;
    const cv = ctx.stage.querySelector("#d76-cv"), note = ctx.stage.querySelector("#d76-note"), res = ctx.controls.querySelector("#d76-res");
    let raf = 0, timer = 0;
    const dots = Array.from({ length: 6 }, (_, i) => ({ x: 40 + i * 45, y: 50 + (i % 3) * 40, vx: (i % 2 ? 1.8 : -1.6), vy: (i % 3 ? 1.4 : -1.5) }));
    function tick() {
      const { g, w, h } = setupCanvas(cv, 190);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#171717";
      dots.forEach((d) => {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 12 || d.x > w - 12) d.vx *= -1;
        if (d.y < 12 || d.y > h - 12) d.vy *= -1;
        g.beginPath(); g.arc(d.x, d.y, 7, 0, Math.PI * 2); g.fill();
      });
      raf = requestAnimationFrame(tick);
    }
    ctx.controls.querySelector("#d76-go").addEventListener("click", () => {
      note.style.opacity = "0"; note.style.borderColor = "#999"; note.style.background = "#fff"; note.style.color = "#171717";
      res.textContent = "请数清黑色圆点个数..."; ctx.setBadge("FOCUSED");
      window.setTimeout(() => { note.style.opacity = "1"; }, 800);
      timer = window.setTimeout(() => {
        note.style.background = "#171717"; note.style.color = "#fff"; note.style.borderColor = "#171717";
        res.textContent = "共 6 个点 — 你刚才注意到右下角的警告了吗？"; ctx.setBadge("REVEALED");
      }, 3000);
    });
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => { cancelAnimationFrame(raf); window.clearTimeout(timer); });
  };

  // 77. 注意力捕获 Attentional Capture
  D[77] = function (ctx) {
    let blink = true;
    ctx.stage.innerHTML = `<div class="demo-box" style="position:relative;padding:16px;"><div id="d77-b" style="position:absolute;top:10px;right:10px;padding:3px 7px;background:#171717;color:#fff;font-family:var(--ux-mono);font-size:10px;">99+ NEW!</div><strong>静心阅读段落</strong><p style="margin:8px 0 0;font-size:12.5px;line-height:1.65;">人类外围视觉对突发运动与高频闪烁极其敏感。当你试图专注阅读这段文字时，右上角不断跳动的徽章会强行打断视线。</p></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d77-tog" aria-pressed="true">高频闪烁角标: 开 (强抢注意力)</button></div>`;
    const badge = ctx.stage.querySelector("#d77-b"), tog = ctx.controls.querySelector("#d77-tog");
    let phase = 0;
    const iv = window.setInterval(() => {
      if (!blink) { badge.style.transform = ""; badge.style.opacity = "0.5"; return; }
      phase = (phase + 1) % 2;
      badge.style.opacity = phase ? "1" : "0.25";
      badge.style.transform = phase ? "scale(1.12)" : "scale(1)";
    }, 280);
    tog.addEventListener("click", () => { blink = !blink; tog.setAttribute("aria-pressed", String(blink)); tog.textContent = blink ? "高频闪烁角标: 开 (强抢注意力)" : "静默克制角标: 开"; ctx.setBadge(blink ? "HIJACKING" : "CALM"); });
    ctx.onCleanup(() => window.clearInterval(iv));
  };

  // 78. 凸显效应 Pop-out Effect
  D[78] = function (ctx) {
    let pop = true, targetIdx = 14, t0 = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d78-tog" aria-pressed="true">单一特征凸显: 开</button><span class="demo-stat">锁定耗时 <strong id="d78-ms">-</strong></span></div>`;
    function render() {
      targetIdx = Math.floor(Math.random() * 30); t0 = performance.now();
      ctx.stage.innerHTML = `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;">${Array.from({ length: 30 }, (_, i) => {
        const isT = i === targetIdx;
        const fill = pop ? (isT ? "#171717" : "#fff") : (isT ? "#171717" : (i % 2 ? "#171717" : "#fff"));
        const rad = pop ? "0" : (isT ? "50%" : (i % 2 ? "0" : "50%"));
        return `<button type="button" class="d78-c" data-t="${isT}" style="height:28px;border:1.5px solid #171717;background:${fill};border-radius:${rad};cursor:pointer;"></button>`;
      }).join("")}</div>`;
      ctx.stage.querySelectorAll(".d78-c").forEach((b) => b.addEventListener("click", () => {
        if (b.dataset.t === "true") { const dt = Math.round(performance.now() - t0); ctx.controls.querySelector("#d78-ms").textContent = dt + "ms"; ctx.setBadge(dt + "ms"); render(); }
      }));
    }
    const tog = ctx.controls.querySelector("#d78-tog");
    tog.addEventListener("click", () => { pop = !pop; tog.setAttribute("aria-pressed", String(pop)); tog.textContent = pop ? "单一特征凸显: 开 (找唯一黑块)" : "组合特征慢扫: 开 (找唯一黑圆)"; render(); });
    render();
  };

  // 79. 图底关系 Figure-Ground
  D[79] = function (ctx) {
    ctx.stage.innerHTML = `
      <div style="position:relative;height:180px;border:1px solid #171717;background:repeating-linear-gradient(45deg,#d8d8d8,#d8d8d8 6px,#fff 6px,#fff 12px);display:flex;align-items:center;justify-content:center;">
        <div id="d79-scrim" style="position:absolute;inset:0;background:rgba(23,23,23,0.45);"></div>
        <div id="d79-card" style="position:relative;z-index:2;background:#fff;border:2px solid #171717;padding:14px 20px;box-shadow:0 12px 28px rgba(0,0,0,0.22);text-align:center;">
          <strong>前景主体卡片</strong><div class="uiux-micro uiux-muted" style="margin-top:4px;">清晰的图底分离</div>
        </div>
      </div>`;
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>背景压暗遮罩</span><input type="range" id="d79-s" min="0" max="80" value="45"><strong class="uiux-mono" id="d79-v">45%</strong></div>`;
    const scrim = ctx.stage.querySelector("#d79-scrim"), sl = ctx.controls.querySelector("#d79-s"), vEl = ctx.controls.querySelector("#d79-v");
    sl.addEventListener("input", () => { const v = Number(sl.value); vEl.textContent = v + "%"; scrim.style.background = `rgba(23,23,23,${v / 100})`; ctx.setBadge("SCRIM " + v + "%"); });
  };

  // 80. 视觉重量 Visual Weight
  D[80] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d80-cv"></canvas>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>左侧尺寸</span><input type="range" id="d80-s" min="18" max="54" value="36"><strong class="uiux-mono" id="d80-sv">36px</strong></div>
      <div class="demo-slider-row"><span>左侧填充深浅</span><input type="range" id="d80-d" min="10" max="100" value="85"><strong class="uiux-mono" id="d80-dv">85%</strong></div>`;
    const cv = ctx.stage.querySelector("#d80-cv"), sSl = ctx.controls.querySelector("#d80-s"), dSl = ctx.controls.querySelector("#d80-d");
    function draw() {
      const sz = Number(sSl.value), dark = Number(dSl.value);
      ctx.controls.querySelector("#d80-sv").textContent = sz + "px";
      ctx.controls.querySelector("#d80-dv").textContent = dark + "%";
      const wLeft = (sz * sz) * (0.25 + dark / 100);
      const wRight = (44 * 44) * 0.55; // Fixed medium-gray right block
      const tilt = Math.max(-0.24, Math.min(0.24, (wRight - wLeft) / 4800));
      const { g, w, h } = setupCanvas(cv, 195);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#171717"; g.beginPath(); g.moveTo(w / 2, 128); g.lineTo(w / 2 - 14, 158); g.lineTo(w / 2 + 14, 158); g.closePath(); g.fill();
      g.save(); g.translate(w / 2, 128); g.rotate(tilt);
      g.strokeStyle = "#171717"; g.lineWidth = 3; g.beginPath(); g.moveTo(-110, 0); g.lineTo(110, 0); g.stroke();
      const gray = Math.round(255 - (dark / 100) * 232);
      g.fillStyle = `rgb(${gray},${gray},${gray})`; g.fillRect(-95 - sz / 2, -sz - 2, sz, sz); g.strokeRect(-95 - sz / 2, -sz - 2, sz, sz);
      g.fillStyle = "#b0b0b0"; g.fillRect(95 - 22, -46, 44, 44); g.strokeRect(95 - 22, -46, 44, 44);
      g.restore();
      ctx.setBadge(Math.abs(tilt) < 0.03 ? "BALANCED ✓" : (tilt < 0 ? "LEFT HEAVY" : "RIGHT HEAVY"));
    }
    sSl.addEventListener("input", draw); dSl.addEventListener("input", draw); draw();
  };

  // 81. 视觉节奏 Visual Rhythm
  D[81] = function (ctx) {
    let mod = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d81-tog" aria-pressed="true">8px 模数节奏: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-box" style="background:${mod ? "repeating-linear-gradient(to bottom,transparent,transparent 7px,rgba(23,23,23,0.06) 7px,rgba(23,23,23,0.06) 8px)" : "#fff"};padding:${mod ? "24px" : "9px 19px 14px 7px"};">
          <div class="uiux-micro uiux-muted" style="margin-bottom:${mod ? "8px" : "2px"};">01 · RHYTHM</div>
          <h4 style="margin:0 0 ${mod ? "16px" : "23px"};font-size:18px;">视觉间距的呼吸节拍</h4>
          <p style="margin:0 0 ${mod ? "24px" : "5px"};font-size:12.5px;line-height:1.6;">统一采用 8 / 16 / 24px 阶梯间距，让版面像音乐节拍般自然流畅。</p>
          <button type="button" class="demo-btn is-primary">主操作</button>
        </div>`;
    }
    const tog = ctx.controls.querySelector("#d81-tog");
    tog.addEventListener("click", () => { mod = !mod; tog.setAttribute("aria-pressed", String(mod)); tog.textContent = mod ? "8px 模数节奏: 开" : "随意杂乱间距: 开"; render(); });
    render();
  };

  // 82. 感知均匀性 Perceptual Uniformity
  D[82] = function (ctx) {
    const lin = [0, 36, 73, 109, 146, 182, 219, 255];
    // Perceptual gamma-corrected L* approximation for 8 equal steps
    const per = [0, 52, 86, 118, 150, 184, 219, 255];
    ctx.stage.innerHTML = `
      <div class="demo-col" style="gap:12px;">
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">线性数值等差 (暗部跨度发闷)</div>
          <div style="display:grid;grid-template-columns:repeat(8,1fr);height:44px;border:1px solid #171717;">${lin.map((v) => `<div style="background:rgb(${v},${v},${v});"></div>`).join("")}</div></div>
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">感知均匀灰阶 L* (人眼每档跨度一致)</div>
          <div style="display:grid;grid-template-columns:repeat(8,1fr);height:44px;border:1px solid #171717;">${per.map((v) => `<div style="background:rgb(${v},${v},${v});"></div>`).join("")}</div></div>
      </div>`;
    ctx.controls.innerHTML = `<span class="uiux-micro uiux-muted">观察左起第 1–3 格暗灰阶：下方感知阶梯明显更均匀自然。</span>`;
  };

  // 83. 格式塔原则 Gestalt Principles
  D[83] = function (ctx) {
    let mode = "prox";
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d83-cv"></canvas>`;
    ctx.controls.innerHTML = `<div class="demo-row">${[["prox", "接近性"], ["sim", "相似性"], ["enc", "共同区域"], ["cont", "连续性"]].map(([k, l]) => `<button type="button" class="demo-btn ${k === "prox" ? "is-primary" : ""}" data-m="${k}">${l}</button>`).join("")}</div>`;
    const cv = ctx.stage.querySelector("#d83-cv");
    function draw() {
      const { g, w, h } = setupCanvas(cv, 190);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      if (mode === "prox") {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const x = cx - 80 + c * 36 + (c >= 2 ? 32 : 0), y = cy - 54 + r * 36;
          g.fillStyle = "#171717"; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
        }
      } else if (mode === "sim") {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const x = cx - 66 + c * 44, y = cy - 54 + r * 36;
          g.fillStyle = "#171717"; g.strokeStyle = "#171717"; g.lineWidth = 2;
          if (r % 2 === 0) { g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); }
          else { g.strokeRect(x - 7, y - 7, 14, 14); }
        }
      } else if (mode === "enc") {
        g.strokeStyle = "#171717"; g.strokeRect(cx - 105, cy - 72, 95, 144); g.strokeRect(cx + 10, cy - 72, 95, 144);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const x = cx - 78 + c * 52, y = cy - 54 + r * 36;
          g.fillStyle = "#171717"; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
        }
      } else {
        for (let i = 0; i < 16; i++) {
          const x = 36 + i * ((w - 72) / 15), y = cy + Math.sin(i * 0.45) * 44;
          g.fillStyle = "#171717"; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
        }
      }
      ctx.setBadge(mode.toUpperCase());
    }
    ctx.controls.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.m; ctx.controls.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("is-primary", x === b)); draw();
    }));
    draw();
  };

  // 84. 孤立效应 Von Restorff Effect
  D[84] = function (ctx) {
    let focal = 2;
    ctx.controls.innerHTML = `<span class="uiux-micro uiux-muted">点击任意卡片将其设为唯一反色孤立焦点。</span>`;
    function render() {
      ctx.stage.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${["Free", "Studio", "Pro ★", "Archive", "Team", "Lab"].map((t, i) => `<button type="button" class="demo-box d84-c" data-i="${i}" style="height:68px;cursor:pointer;background:${i === focal ? "#171717" : "#fff"};color:${i === focal ? "#fff" : "#171717"};font-weight:700;">${t}</button>`).join("")}</div>`;
      ctx.stage.querySelectorAll(".d84-c").forEach((b) => b.addEventListener("click", () => { focal = Number(b.dataset.i); ctx.setBadge("ISOLATED #" + (focal + 1)); render(); }));
    }
    render();
  };

  // 85. 旗帜盲区 Banner Blindness
  D[85] = function (ctx) {
    let banner = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d85-tog" aria-pressed="true">顶部广告条式通知 (易被自动过滤)</button></div>`;
    function render() {
      ctx.stage.innerHTML = `
        <div class="demo-box" style="padding:0;overflow:hidden;">
          ${banner ? `<div style="background:repeating-linear-gradient(45deg,#171717,#171717 8px,#2e2e2e 8px,#2e2e2e 16px);color:#fff;padding:8px 12px;font-size:11px;text-align:center;font-weight:700;">★ 重要通知：您的草稿将于 10 分钟后过期 ★</div>` : ""}
          <div style="padding:14px;">
            <strong style="font-size:14px;">作品说明编辑器</strong>
            <p style="margin:6px 0;font-size:12px;color:#555;">编辑正文内容时，视线聚焦于当前段落区域。</p>
            ${!banner ? `<div style="margin-top:8px;padding:8px 10px;border-left:3px solid #171717;background:#f5f5f5;font-size:12px;"><strong>草稿提醒：</strong>本地草稿将在 10 分钟后过期，建议立即保存。</div>` : ""}
          </div>
        </div>`;
    }
    const tog = ctx.controls.querySelector("#d85-tog");
    tog.addEventListener("click", () => { banner = !banner; tog.setAttribute("aria-pressed", String(banner)); tog.textContent = banner ? "顶部广告条式通知 (易被自动过滤)" : "融入正文流的内联提示 (自然可见)"; render(); });
    render();
  };

  // 86. 菲茨定律 Fitts's Law
  D[86] = function (ctx) {
    ctx.stage.innerHTML = `<div id="d86-box" style="height:195px;border:1px solid #171717;position:relative;background:#fafafa;"><button type="button" id="d86-t" style="position:absolute;background:#171717;color:#fff;border:0;cursor:pointer;font-family:var(--ux-mono);font-size:11px;">HIT</button></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><span class="demo-stat">目标宽度 W <strong id="d86-w">-</strong></span><span class="demo-stat">难度 ID <strong id="d86-id">-</strong></span><span class="demo-stat">实测耗时 <strong id="d86-ms">-</strong></span></div>`;
    const box = ctx.stage.querySelector("#d86-box"), tgt = ctx.stage.querySelector("#d86-t");
    let lx = 40, ly = 40, t0 = performance.now(), curW = 48, curD = 120;
    function spawn() {
      const r = box.getBoundingClientRect(); const bw = Math.max(240, r.width || 360), bh = 195;
      curW = [22, 34, 52, 72][Math.floor(Math.random() * 4)];
      const nx = 10 + Math.random() * (bw - curW - 20), ny = 10 + Math.random() * (bh - curW - 20);
      curD = Math.hypot(nx - lx, ny - ly);
      tgt.style.left = nx + "px"; tgt.style.top = ny + "px"; tgt.style.width = curW + "px"; tgt.style.height = curW + "px";
      ctx.controls.querySelector("#d86-w").textContent = curW + "px";
      ctx.controls.querySelector("#d86-id").textContent = Math.log2(2 * Math.max(10, curD) / curW).toFixed(2);
      t0 = performance.now(); lx = nx; ly = ny;
    }
    tgt.addEventListener("click", () => {
      const dt = Math.round(performance.now() - t0);
      ctx.controls.querySelector("#d86-ms").textContent = dt + "ms"; ctx.setBadge(dt + "ms"); spawn();
    });
    spawn();
  };

  // 87. 导引定律 Steering Law
  D[87] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d87-cv"></canvas>`;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>通道宽度 W</span><input type="range" id="d87-w" min="16" max="64" value="30"><strong class="uiux-mono" id="d87-wv">30px</strong></div>
      <div class="demo-row"><span class="demo-stat">穿越耗时 <strong id="d87-ms">-</strong></span><span class="demo-stat">碰壁次数 <strong id="d87-err">0</strong></span></div>`;
    const cv = ctx.stage.querySelector("#d87-cv"), sl = ctx.controls.querySelector("#d87-w");
    let tw = 30, active = false, t0 = 0, errs = 0, px = -1, py = -1;
    function draw() {
      const { g, w, h } = setupCanvas(cv, 190);
      const y0 = (h - tw) / 2;
      g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff"; g.fillRect(40, y0, w - 80, tw);
      g.strokeStyle = "#171717"; g.lineWidth = 2; g.strokeRect(40, y0, w - 80, tw);
      g.fillStyle = "#171717"; g.fillRect(10, y0, 30, tw); g.fillRect(w - 40, y0, 30, tw);
      g.fillStyle = "#fff"; g.font = "10px monospace"; g.fillText("GO", 18, h / 2 + 3); g.fillText("END", w - 35, h / 2 + 3);
      if (px >= 0) { g.fillStyle = "#171717"; g.beginPath(); g.arc(px, py, 4, 0, Math.PI * 2); g.fill(); }
    }
    sl.addEventListener("input", () => { tw = Number(sl.value); ctx.controls.querySelector("#d87-wv").textContent = tw + "px"; draw(); });
    cv.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      const y0 = (190 - tw) / 2;
      if (px <= 40 && py >= y0 && py <= y0 + tw) { active = true; t0 = performance.now(); errs = 0; ctx.controls.querySelector("#d87-err").textContent = "0"; ctx.setBadge("STEERING"); }
      else if (active) {
        if (px >= r.width - 40 && py >= y0 && py <= y0 + tw) { active = false; const dt = Math.round(performance.now() - t0); ctx.controls.querySelector("#d87-ms").textContent = dt + "ms"; ctx.setBadge(dt + "ms ✓"); }
        else if (py < y0 || py > y0 + tw) { errs++; ctx.controls.querySelector("#d87-err").textContent = String(errs); ctx.setBadge("WALL HIT"); }
      }
      draw();
    });
    draw();
  };

  // 88. 无限边缘 Infinite Edges
  D[88] = function (ctx) {
    let flush = true, hits = 0, over = 0;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d88-tog" aria-pressed="true">贴边无限边缘模式: 开</button><span class="demo-stat">命中 <strong id="d88-h">0</strong></span><span class="demo-stat">甩飞过头 <strong id="d88-o">0</strong></span></div>`;
    function render() {
      ctx.stage.innerHTML = `<div id="d88-vp" style="height:185px;border:2px solid #171717;position:relative;background:#fafafa;"><button type="button" id="d88-btn" style="position:absolute;top:${flush ? 0 : 24}px;right:${flush ? 0 : 24}px;width:72px;height:36px;border:1px solid #171717;background:#171717;color:#fff;cursor:pointer;font-size:11px;font-weight:700;">CLOSE ×</button><div style="position:absolute;bottom:10px;left:12px;font-size:12px;color:#555;">尝试把光标快速甩向右上角并点击 CLOSE</div></div>`;
      ctx.stage.querySelector("#d88-btn").addEventListener("click", (e) => { e.stopPropagation(); hits++; ctx.controls.querySelector("#d88-h").textContent = String(hits); ctx.setBadge("HIT ✓"); });
      ctx.stage.querySelector("#d88-vp").addEventListener("click", () => { over++; ctx.controls.querySelector("#d88-o").textContent = String(over); ctx.setBadge("OVERSHOT"); });
    }
    const tog = ctx.controls.querySelector("#d88-tog");
    tog.addEventListener("click", () => { flush = !flush; tog.setAttribute("aria-pressed", String(flush)); tog.textContent = flush ? "贴边无限边缘模式: 开" : "内缩 24px 悬空按钮: 开"; render(); });
    render();
  };

  // 89. 拇指热区 Thumb Zone
  D[89] = function (ctx) {
    let hand = "right";
    ctx.stage.innerHTML = `<div style="display:flex;justify-content:center;"><div id="d89-ph" style="width:154px;height:230px;border:2px solid #171717;position:relative;overflow:hidden;touch-action:none;cursor:grab;user-select:none;"><canvas id="d89-cv" width="154" height="230" style="display:block;"></canvas><div id="d89-bt" style="position:absolute;left:77px;top:175px;width:28px;height:28px;transform:translate(-50%,-50%);background:#171717;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;font-weight:700;">BTN</div></div></div>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d89-h">当前握持：右手 (点击切换左手)</button><span class="demo-stat">舒适区 <strong id="d89-z">自然热区 ✓</strong></span></div>`;
    const ph = ctx.stage.querySelector("#d89-ph"), cv = ctx.stage.querySelector("#d89-cv"), bt = ctx.stage.querySelector("#d89-bt"), zEl = ctx.controls.querySelector("#d89-z"), hBtn = ctx.controls.querySelector("#d89-h");
    let bx = 77, by = 175, drag = false;
    function draw() {
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 154, 230);
      const ax = hand === "right" ? 154 : 0, ay = 210;
      g.fillStyle = "#e6e6e6"; g.beginPath(); g.arc(ax, ay, 175, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#c8c8c8"; g.beginPath(); g.arc(ax, ay, 120, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#9e9e9e"; g.beginPath(); g.arc(ax, ay, 68, 0, Math.PI * 2); g.fill();
      const d = Math.hypot(bx - ax, by - ay);
      const zone = d < 120 ? "自然热区 ✓" : (d < 175 ? "需轻度伸展" : "艰难盲区 ⚠");
      zEl.textContent = zone; ctx.setBadge(zone);
    }
    function move(e) {
      const r = ph.getBoundingClientRect();
      bx = Math.max(14, Math.min(140, e.clientX - r.left)); by = Math.max(14, Math.min(216, e.clientY - r.top));
      bt.style.left = bx + "px"; bt.style.top = by + "px"; draw();
    }
    ph.addEventListener("pointerdown", (e) => { drag = true; ph.setPointerCapture(e.pointerId); move(e); });
    ph.addEventListener("pointermove", (e) => { if (drag) move(e); });
    ph.addEventListener("pointerup", () => { drag = false; });
    hBtn.addEventListener("click", () => { hand = hand === "right" ? "left" : "right"; hBtn.textContent = "当前握持：" + (hand === "right" ? "右手" : "左手") + " (点击切换)"; draw(); });
    draw();
  };

  // 90. 最小触控目标 Minimum Touch Target
  D[90] = function (ctx) {
    let sz = 44;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d90-44">标准 44×44px</button><button type="button" class="demo-btn" id="d90-20">过小 20×20px</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div id="d90-box" class="demo-box" style="position:relative;height:150px;display:flex;align-items:center;justify-content:center;gap:6px;overflow:hidden;">${[1, 2, 3, 4].map((n) => `<button type="button" class="demo-btn d90-b" style="width:${sz}px;height:${sz}px;min-height:0;padding:0;">${n}</button>`).join("")}<div id="d90-pad" style="position:absolute;width:44px;height:44px;border-radius:50%;border:1px dashed #171717;background:rgba(23,23,23,0.1);pointer-events:none;transform:translate(-50%,-50%);display:none;"></div></div>`;
      const box = ctx.stage.querySelector("#d90-box"), pad = ctx.stage.querySelector("#d90-pad");
      box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); pad.style.display = "block"; pad.style.left = (e.clientX - r.left) + "px"; pad.style.top = (e.clientY - r.top) + "px"; });
      box.addEventListener("pointerleave", () => { pad.style.display = "none"; });
      ctx.stage.querySelectorAll(".d90-b").forEach((b) => b.addEventListener("click", () => ctx.setBadge("HIT #" + b.textContent)));
    }
    ctx.controls.querySelector("#d90-44").addEventListener("click", () => { sz = 44; ctx.controls.querySelector("#d90-44").classList.add("is-primary"); ctx.controls.querySelector("#d90-20").classList.remove("is-primary"); render(); });
    ctx.controls.querySelector("#d90-20").addEventListener("click", () => { sz = 20; ctx.controls.querySelector("#d90-20").classList.add("is-primary"); ctx.controls.querySelector("#d90-44").classList.remove("is-primary"); render(); });
    render();
  };

  // 91. 双手非对称分工 Bimanual Asymmetry
  D[91] = function (ctx) {
    ctx.stage.innerHTML = `<canvas class="demo-canvas" id="d91-cv"></canvas>`;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d91-l" aria-pressed="false">左手修饰键 (按住 Shift 或点此切换 45° 约束)</button><button type="button" class="demo-btn" id="d91-clr">清空</button></div>`;
    const cv = ctx.stage.querySelector("#d91-cv"), lBtn = ctx.controls.querySelector("#d91-l");
    let snap = false, shiftDown = false, drag = false, sx = 0, sy = 0, cx = 0, cy = 0; const segs = [];
    function draw() {
      const { g, w, h } = setupCanvas(cv, 195);
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#171717"; g.lineWidth = 2;
      segs.forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
      if (drag) { g.setLineDash([4, 3]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(cx, cy); g.stroke(); g.setLineDash([]); }
      g.fillStyle = "#666"; g.font = "11px monospace"; g.fillText((snap || shiftDown) ? "LEFT HAND: 45° SNAP ACTIVE" : "FREE DRAW (按住 Shift 约束角度)", 10, 20);
    }
    function constrain(x, y) {
      if (!snap && !shiftDown) return [x, y];
      const dx = x - sx, dy = y - sy, ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(dx, dy);
      return [sx + Math.cos(ang) * len, sy + Math.sin(ang) * len];
    }
    cv.addEventListener("pointerdown", (e) => { const r = cv.getBoundingClientRect(); sx = cx = e.clientX - r.left; sy = cy = e.clientY - r.top; drag = true; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (!drag) return; const r = cv.getBoundingClientRect(); [cx, cy] = constrain(e.clientX - r.left, e.clientY - r.top); draw(); });
    cv.addEventListener("pointerup", () => { if (!drag) return; drag = false; segs.push([sx, sy, cx, cy]); draw(); });
    lBtn.addEventListener("click", () => { snap = !snap; lBtn.setAttribute("aria-pressed", String(snap)); ctx.setBadge(snap ? "45° LOCK" : "FREE"); draw(); });
    ctx.controls.querySelector("#d91-clr").addEventListener("click", () => { segs.length = 0; draw(); });
    const kd = (e) => { if (e.key === "Shift") { shiftDown = true; draw(); } }, ku = (e) => { if (e.key === "Shift") { shiftDown = false; draw(); } };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    draw();
    ctx.onCleanup(() => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); });
  };

  // 92. 光学对齐 Optical Alignment
  D[92] = function (ctx) {
    let opt = true, guides = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d92-tog" aria-pressed="true">光学右移 +8%: 开</button><button type="button" class="demo-btn is-primary" id="d92-g" aria-pressed="true">中心参考线</button></div>`;
    function render() {
      const shift = opt ? 8 : 0;
      ctx.stage.innerHTML = `<div style="display:flex;justify-content:center;padding:10px 0;"><svg width="160" height="160" viewBox="0 0 160 160"><circle cx="80" cy="80" r="68" fill="#171717"/>${guides ? `<line x1="80" y1="8" x2="80" y2="152" stroke="#888" stroke-dasharray="3 3"/><line x1="8" y1="80" x2="152" y2="80" stroke="#888" stroke-dasharray="3 3"/>` : ""}<polygon points="${56 + shift},48 ${56 + shift},112 ${112 + shift},80" fill="#ffffff"/></svg></div>`;
      ctx.setBadge(opt ? "OPTICAL +8%" : "GEOMETRIC 0%");
    }
    const t = ctx.controls.querySelector("#d92-tog"), g = ctx.controls.querySelector("#d92-g");
    t.addEventListener("click", () => { opt = !opt; t.setAttribute("aria-pressed", String(opt)); t.textContent = opt ? "光学右移 +8%: 开" : "几何居中 0%: 开 (明显偏左)"; render(); });
    g.addEventListener("click", () => { guides = !guides; g.setAttribute("aria-pressed", String(guides)); render(); });
    render();
  };

  // 93. 光学居中 Optical Centering
  D[93] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>垂直居中位置</span><input type="range" id="d93-y" min="40" max="55" step="0.5" value="46.5"><strong class="uiux-mono" id="d93-v">46.5% (光学)</strong></div>`;
    const sl = ctx.controls.querySelector("#d93-y"), vEl = ctx.controls.querySelector("#d93-v");
    function render() {
      const y = Number(sl.value);
      vEl.textContent = y + "%" + (y === 50 ? " (几何中点)" : (y < 48 ? " (光学平衡)" : ""));
      ctx.stage.innerHTML = `<div style="height:190px;border:2px solid #171717;position:relative;background:#fff;"><div style="position:absolute;left:0;right:0;top:50%;border-top:1px dashed #ccc;"></div><div style="position:absolute;left:50%;top:${y}%;transform:translate(-50%,-50%);padding:12px 22px;background:#171717;color:#fff;font-weight:700;letter-spacing:2px;">POSTER</div></div>`;
      ctx.setBadge(y + "% Y");
    }
    sl.addEventListener("input", render); render();
  };

  // 94. 光学尺寸 Optical Sizing
  D[94] = function (ctx) {
    let auto = true;
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>字号 Size</span><input type="range" id="d94-s" min="11" max="58" value="42"><strong class="uiux-mono" id="d94-v">42px</strong></div><div class="demo-row"><button type="button" class="demo-btn is-primary" id="d94-tog" aria-pressed="true">光学字距/字重补偿: 开</button></div>`;
    const sl = ctx.controls.querySelector("#d94-s"), vEl = ctx.controls.querySelector("#d94-v"), tog = ctx.controls.querySelector("#d94-tog");
    function render() {
      const sz = Number(sl.value); vEl.textContent = sz + "px";
      const track = auto ? (sz > 32 ? "-0.035em" : sz < 16 ? "0.06em" : "0") : "0";
      const wt = auto ? (sz < 15 ? 600 : sz > 36 ? 700 : 500) : 500;
      ctx.stage.innerHTML = `<div class="demo-box" style="min-height:130px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;"><div style="font-size:${sz}px;letter-spacing:${track};font-weight:${wt};line-height:1.05;text-align:center;">RASTER / 27</div><div class="uiux-mono uiux-muted" style="font-size:11px;">tracking: ${track} · weight: ${wt}</div></div>`;
    }
    sl.addEventListener("input", render);
    tog.addEventListener("click", () => { auto = !auto; tog.setAttribute("aria-pressed", String(auto)); tog.textContent = "光学字距/字重补偿: " + (auto ? "开" : "关"); render(); });
    render();
  };

  // 95. 字形超调 Overshoot
  D[95] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>O 的上下超调量</span><input type="range" id="d95-o" min="0" max="6" step="0.5" value="3"><strong class="uiux-mono" id="d95-v">+3.0%</strong></div>`;
    const sl = ctx.controls.querySelector("#d95-o"), vEl = ctx.controls.querySelector("#d95-v");
    function render() {
      const ov = Number(sl.value); vEl.textContent = "+" + ov.toFixed(1) + "%";
      const topY = 40, botY = 140, h = 100, pad = (ov / 100) * h;
      ctx.stage.innerHTML = `<svg width="100%" height="180" viewBox="0 0 360 180"><line x1="12" y1="${topY}" x2="348" y2="${topY}" stroke="#171717" stroke-dasharray="4 3"/><line x1="12" y1="${botY}" x2="348" y2="${botY}" stroke="#171717" stroke-dasharray="4 3"/><path d="M55 40 H75 V82 H125 V40 H145 V140 H125 V98 H75 V140 H55 Z" fill="#171717"/><ellipse cx="245" cy="90" rx="${48 + pad * 0.5}" ry="${50 + pad}" fill="none" stroke="#171717" stroke-width="20"/></svg>`;
      ctx.setBadge("+" + ov.toFixed(1) + "%");
    }
    sl.addEventListener("input", render); render();
  };

  // 96. 基线对齐 Baseline Alignment
  D[96] = function (ctx) {
    let base = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d96-tog" aria-pressed="true">align-items: baseline</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-box" style="position:relative;padding:32px 16px;display:flex;align-items:${base ? "baseline" : "center"};justify-content:center;gap:12px;">
        <span style="font-size:48px;font-weight:700;line-height:1;">130</span>
        <span style="font-size:16px;font-weight:600;line-height:1;">Terms</span>
        <span style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#555;line-height:1;">UI/UX SPEC</span>
      </div>`;
      ctx.setBadge(base ? "BASELINE ✓" : "CENTER");
    }
    const tog = ctx.controls.querySelector("#d96-tog");
    tog.addEventListener("click", () => { base = !base; tog.setAttribute("aria-pressed", String(base)); tog.textContent = base ? "align-items: baseline" : "align-items: center (参差不齐)"; render(); });
    render();
  };

  // 97. 等宽数字 Tabular Numerals
  D[97] = function (ctx) {
    ctx.stage.innerHTML = `
      <div class="demo-col" style="gap:12px;">
        <div class="demo-box demo-between"><span class="uiux-micro uiux-muted">比例数字 (左右晃动)</span><span id="d97-p" style="font-size:28px;font-weight:600;font-variant-numeric:proportional-nums;">00:00.000</span></div>
        <div class="demo-box demo-between"><span class="uiux-micro">等宽数字 tabular-nums (纹丝不动)</span><span id="d97-t" style="font-size:28px;font-weight:600;font-variant-numeric:tabular-nums;">00:00.000</span></div>
      </div>`;
    ctx.controls.innerHTML = `<span class="uiux-micro uiux-muted">紧盯小数点与左侧数字，感受比例数字与等宽数字的稳定性差异。</span>`;
    const pEl = ctx.stage.querySelector("#d97-p"), tEl = ctx.stage.querySelector("#d97-t");
    const t0 = performance.now();
    let raf = 0;
    function tick(now) {
      const ms = Math.floor(now - t0);
      const s = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
      const m = String(Math.floor(ms / 60000)).padStart(2, "0");
      const r = String(ms % 1000).padStart(3, "0");
      const txt = `${m}:${s}.${r}`;
      pEl.textContent = txt; tEl.textContent = txt;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    ctx.onCleanup(() => cancelAnimationFrame(raf));
  };

  // 98. 字偶间距 Kerning
  D[98] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>A–V 手动字偶距微调</span><input type="range" id="d98-k" min="-0.16" max="0.06" step="0.01" value="-0.08"><strong class="uiux-mono" id="d98-v">-0.08em</strong></div>`;
    const sl = ctx.controls.querySelector("#d98-k"), vEl = ctx.controls.querySelector("#d98-v");
    function render() {
      const k = Number(sl.value); vEl.textContent = k.toFixed(2) + "em";
      ctx.stage.innerHTML = `<div class="demo-box" style="text-align:center;padding:30px 10px;font-size:52px;font-weight:700;line-height:1;"><span>A</span><span style="margin-left:${k}em;">V</span><span style="margin-left:${k}em;">A</span><span>T</span><span style="margin-left:${k}em;">A</span><span>R</span></div>`;
      ctx.setBadge(k.toFixed(2) + "em");
    }
    sl.addEventListener("input", render); render();
  };

  // 99. 标点悬挂 Hanging Punctuation
  D[99] = function (ctx) {
    let hang = true;
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn is-primary" id="d99-tog" aria-pressed="true">标点悬挂 Hanging: 开</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div class="demo-box" style="padding:20px 28px;"><div style="border-left:1px dashed #171717;padding-left:0;font-size:18px;font-weight:600;line-height:1.45;"><span style="display:inline-block;${hang ? "margin-left:-0.55em;width:0.55em;" : ""}">“</span>Good design is as little design as possible.”<div style="font-size:13px;font-weight:400;margin-top:8px;color:#555;">Dieter Rams — 观察左侧虚线与首字母 G 的笔直对齐。</div></div></div>`;
      ctx.setBadge(hang ? "HANGING ✓" : "FLUSH OFF");
    }
    const tog = ctx.controls.querySelector("#d99-tog");
    tog.addEventListener("click", () => { hang = !hang; tog.setAttribute("aria-pressed", String(hang)); tog.textContent = "标点悬挂 Hanging: " + (hang ? "开" : "关"); render(); });
    render();
  };

  // 100. 同心圆角 Concentric Border Radius
  D[100] = function (ctx) {
    let conc = true;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>内圆角 R_in</span><input type="range" id="d100-r" min="4" max="24" value="12"><strong class="uiux-mono" id="d100-rv">12px</strong></div>
      <div class="demo-slider-row"><span>内边距 Padding</span><input type="range" id="d100-p" min="6" max="24" value="14"><strong class="uiux-mono" id="d100-pv">14px</strong></div>
      <div class="demo-row"><button type="button" class="demo-btn is-primary" id="d100-tog" aria-pressed="true">同心公式 R_out = R_in + P: 开</button></div>`;
    const rSl = ctx.controls.querySelector("#d100-r"), pSl = ctx.controls.querySelector("#d100-p"), tog = ctx.controls.querySelector("#d100-tog");
    function render() {
      const rin = Number(rSl.value), pad = Number(pSl.value), rout = conc ? rin + pad : rin;
      ctx.controls.querySelector("#d100-rv").textContent = rin + "px";
      ctx.controls.querySelector("#d100-pv").textContent = pad + "px";
      ctx.stage.innerHTML = `<div style="display:flex;justify-content:center;padding:8px 0;"><div style="padding:${pad}px;border-radius:${rout}px;border:2px solid #171717;background:#f0f0f0;width:240px;"><div style="height:104px;border-radius:${rin}px;background:#171717;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--ux-mono);font-size:11px;"><div>R_out = ${rout}px</div><div>R_in = ${rin}px · P = ${pad}px</div></div></div></div>`;
      ctx.setBadge("R_OUT " + rout + "px");
    }
    rSl.addEventListener("input", render); pSl.addEventListener("input", render);
    tog.addEventListener("click", () => { conc = !conc; tog.setAttribute("aria-pressed", String(conc)); tog.textContent = conc ? "同心公式 R_out = R_in + P: 开" : "错误内外同半径: 开"; render(); });
    render();
  };

  // 101. 超椭圆圆角 Squircle
  D[101] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>超椭圆阶数 n</span><input type="range" id="d101-n" min="2" max="8" step="0.2" value="4.6"><strong class="uiux-mono" id="d101-v">n = 4.6</strong></div>`;
    const sl = ctx.controls.querySelector("#d101-n"), vEl = ctx.controls.querySelector("#d101-v");
    function squirclePath(cx, cy, r, n) {
      let d = "";
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * Math.PI * 2;
        const ct = Math.cos(t), st = Math.sin(t);
        const x = cx + Math.sign(ct) * Math.pow(Math.abs(ct), 2 / n) * r;
        const y = cy + Math.sign(st) * Math.pow(Math.abs(st), 2 / n) * r;
        d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
      }
      return d + "Z";
    }
    function render() {
      const n = Number(sl.value); vEl.textContent = "n = " + n.toFixed(1);
      ctx.stage.innerHTML = `<svg width="100%" height="180" viewBox="0 0 360 180"><rect x="30" y="25" width="120" height="120" rx="28" fill="none" stroke="#999" stroke-width="2"/><text x="90" y="164" text-anchor="middle" font-size="11" font-family="monospace">CSS border-radius</text><path d="${squirclePath(260, 85, 60, n)}" fill="#171717"/><text x="260" y="164" text-anchor="middle" font-size="11" font-family="monospace">Squircle (n=${n.toFixed(1)})</text></svg>`;
      ctx.setBadge("n=" + n.toFixed(1));
    }
    sl.addEventListener("input", render); render();
  };

  // 102. OKLCH 色空间 OKLCH Color Space
  D[102] = function (ctx) {
    let gray = false;
    const hues = [0, 60, 120, 180, 240, 300];
    ctx.controls.innerHTML = `<div class="demo-row"><button type="button" class="demo-btn" id="d102-g" aria-pressed="false">开启黑白明度检验滤镜 (grayscale)</button></div>`;
    function render() {
      ctx.stage.innerHTML = `<div style="filter:${gray ? "grayscale(1)" : "none"};display:flex;flex-direction:column;gap:12px;">
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">HSL (L=50% 相同参数下，黄极亮、蓝极暗)</div><div style="display:grid;grid-template-columns:repeat(6,1fr);height:44px;border:1px solid #171717;">${hues.map((h) => `<div style="background:hsl(${h},75%,50%);"></div>`).join("")}</div></div>
        <div><div class="uiux-micro uiux-muted" style="margin-bottom:4px;">OKLCH (L=0.65 相同亮度，转黑白后均匀一致 ✓)</div><div style="display:grid;grid-template-columns:repeat(6,1fr);height:44px;border:1px solid #171717;">${hues.map((h) => `<div style="background:oklch(0.65 0.14 ${h});"></div>`).join("")}</div></div>
      </div>`;
      ctx.setBadge(gray ? "GRAYSCALE CHECK" : "COLOR");
    }
    const btn = ctx.controls.querySelector("#d102-g");
    btn.addEventListener("click", () => { gray = !gray; btn.setAttribute("aria-pressed", String(gray)); render(); });
    render();
  };

  // 103. 同时对比 Simultaneous Contrast
  D[103] = function (ctx) {
    ctx.controls.innerHTML = `<div class="demo-slider-row"><span>将两块灰块滑到一起验真</span><input type="range" id="d103-s" min="0" max="100" value="0"><strong class="uiux-mono" id="d103-v">分离状态</strong></div>`;
    const sl = ctx.controls.querySelector("#d103-s"), vEl = ctx.controls.querySelector("#d103-v");
    function render() {
      const p = Number(sl.value);
      vEl.textContent = p > 90 ? "完全同色 #808080!" : (p === 0 ? "分离错觉中" : "靠近中 " + p + "%");
      const leftPos = 25 + (p / 100) * 19;
      const rightPos = 75 - (p / 100) * 19;
      ctx.stage.innerHTML = `<div style="position:relative;height:165px;border:1px solid #171717;display:grid;grid-template-columns:1fr 1fr;"><div style="background:#171717;"></div><div style="background:#ffffff;"></div><div style="position:absolute;top:50%;left:${leftPos}%;width:48px;height:48px;transform:translate(-50%,-50%);background:#808080;"></div><div style="position:absolute;top:50%;left:${rightPos}%;width:48px;height:48px;transform:translate(-50%,-50%);background:#808080;"></div></div>`;
      ctx.setBadge("#808080 = #808080");
    }
    sl.addEventListener("input", render); render();
  };

  // 104. 孤字抑制 Widow / Orphan Control
  D[104] = function (ctx) {
    let bal = true;
    ctx.controls.innerHTML = `
      <div class="demo-slider-row"><span>标题容器宽度</span><input type="range" id="d104-w" min="200" max="380" value="285"><strong class="uiux-mono" id="d104-wv">285px</strong></div>
      <div class="demo-row"><button type="button" class="demo-btn is-primary" id="d104-tog" aria-pressed="true">text-wrap: balance (孤字抑制)</button></div>`;
    const sl = ctx.controls.querySelector("#d104-w"), tog = ctx.controls.querySelector("#d104-tog");
    function render() {
      const w = Number(sl.value); ctx.controls.querySelector("#d104-wv").textContent = w + "px";
      ctx.stage.innerHTML = `<div style="width:${w}px;max-width:100%;margin:0 auto;border:1px dashed #171717;padding:16px;"><h4 style="margin:0;font-size:20px;line-height:1.35;text-wrap:${bal ? "balance" : "wrap"};">Designing tactile interfaces with quiet precision and craft</h4></div>`;
      ctx.setBadge(bal ? "BALANCED ✓" : "RAW WRAP");
    }
    sl.addEventListener("input", render);
    tog.addEventListener("click", () => { bal = !bal; tog.setAttribute("aria-pressed", String(bal)); tog.textContent = bal ? "text-wrap: balance (孤字抑制)" : "默认折行 (易掉孤字)"; render(); });
    render();
  };
})();
