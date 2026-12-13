/* ==========================================================================
   Y.Liang Chen — 64x64 Monochrome Pixel Infographic Engine + Diagrams 001–066
   Every term has a bespoke visual schematic recognizable at a single glance.
   Colors: 0 = #ffffff, 1 = #171717, 2 = #6e6e6e, 3 = #dadada
   ========================================================================== */
(function () {
  "use strict";

  const N = 64;
  // Crisp 3x5 pixel bitmap font for tiny labels inside 64x64 diagrams
  const FONT = {
    A: ["010", "101", "111", "101", "101"], B: ["110", "101", "110", "101", "110"],
    C: ["011", "100", "100", "100", "011"], D: ["110", "101", "101", "101", "110"],
    E: ["111", "100", "110", "100", "111"], F: ["111", "100", "110", "100", "100"],
    G: ["011", "100", "101", "101", "011"], H: ["101", "101", "111", "101", "101"],
    I: ["111", "010", "010", "010", "111"], J: ["001", "001", "001", "101", "010"],
    K: ["101", "101", "110", "101", "101"], L: ["100", "100", "100", "100", "111"],
    M: ["101", "111", "111", "101", "101"], N: ["111", "101", "101", "101", "101"],
    O: ["010", "101", "101", "101", "010"], P: ["110", "101", "110", "100", "100"],
    Q: ["010", "101", "101", "111", "011"], R: ["110", "101", "110", "101", "101"],
    S: ["011", "100", "010", "001", "110"], T: ["111", "010", "010", "010", "010"],
    U: ["101", "101", "101", "101", "111"], V: ["101", "101", "101", "101", "010"],
    W: ["101", "101", "111", "111", "101"], X: ["101", "101", "010", "101", "101"],
    Y: ["101", "101", "010", "010", "010"], Z: ["111", "001", "010", "100", "111"],
    0: ["111", "101", "101", "101", "111"], 1: ["010", "110", "010", "010", "111"],
    2: ["110", "001", "010", "100", "111"], 3: ["110", "001", "010", "001", "110"],
    4: ["101", "101", "111", "001", "001"], 5: ["111", "100", "110", "001", "110"],
    6: ["011", "100", "111", "101", "111"], 7: ["111", "001", "010", "010", "010"],
    8: ["111", "101", "111", "101", "111"], 9: ["111", "101", "111", "001", "110"],
    "+": ["000", "010", "111", "010", "000"], "-": ["000", "000", "111", "000", "000"],
    "/": ["001", "001", "010", "100", "100"], ":": ["000", "010", "000", "010", "000"],
    ".": ["000", "000", "000", "000", "010"], "?": ["110", "001", "010", "000", "010"],
    "!": ["010", "010", "010", "000", "010"], "=": ["000", "111", "000", "111", "000"],
    "%": ["101", "001", "010", "100", "101"], ">": ["100", "010", "001", "010", "100"],
    "<": ["001", "010", "100", "010", "001"], "@": ["111", "101", "111", "100", "111"],
    " ": ["000", "000", "000", "000", "000"]
  };

  function makePainter() {
    const g = new Uint8Array(N * N);
    const px = (x, y, c) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi >= 0 && xi < N && yi >= 0 && yi < N) g[yi * N + xi] = c;
    };
    const fill = (x, y, w, h, c) => {
      const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) px(xx, yy, c);
    };
    const box = (x, y, w, h, c, fillC) => {
      if (fillC !== undefined) fill(x, y, w, h, fillC);
      const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w - 1), y1 = Math.round(y + h - 1);
      for (let xx = x0; xx <= x1; xx++) { px(xx, y0, c); px(xx, y1, c); }
      for (let yy = y0; yy <= y1; yy++) { px(x0, yy, c); px(x1, yy, c); }
    };
    const dbox = (x, y, w, h, c) => {
      const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w - 1), y1 = Math.round(y + h - 1);
      for (let xx = x0; xx <= x1; xx++) if ((xx & 2) === 0) { px(xx, y0, c); px(xx, y1, c); }
      for (let yy = y0; yy <= y1; yy++) if ((yy & 2) === 0) { px(x0, yy, c); px(x1, yy, c); }
    };
    const line = (x0, y0, x1, y1, c, dashed) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= steps; i++) {
        if (dashed && ((i >> 1) & 1)) continue;
        const t = i / steps;
        px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      }
    };
    const thick = (x0, y0, x1, y1, c) => {
      line(x0, y0, x1, y1, c);
      line(x0 + 1, y0, x1 + 1, y1, c);
      line(x0, y0 + 1, x1, y1 + 1, c);
    };
    const arrow = (x0, y0, x1, y1, c, dashed) => {
      line(x0, y0, x1, y1, c, dashed);
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const a1 = ang + 2.55, a2 = ang - 2.55;
      line(x1, y1, x1 + Math.cos(a1) * 5, y1 + Math.sin(a1) * 5, c);
      line(x1, y1, x1 + Math.cos(a2) * 5, y1 + Math.sin(a2) * 5, c);
    };
    const circle = (cx, cy, r, c, filled, dashed) => {
      if (filled) {
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
          for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
            if (Math.hypot(x - cx, y - cy) <= r) px(x, y, c);
      } else {
        const steps = Math.max(24, Math.ceil(r * 7));
        for (let i = 0; i < steps; i++) {
          if (dashed && ((i >> 1) & 1)) continue;
          const a = (i / steps) * Math.PI * 2;
          px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c);
        }
      }
    };
    const tri = (x1, y1, x2, y2, x3, y3, c) => {
      const minX = Math.floor(Math.min(x1, x2, x3)), maxX = Math.ceil(Math.max(x1, x2, x3));
      const minY = Math.floor(Math.min(y1, y2, y3)), maxY = Math.ceil(Math.max(y1, y2, y3));
      const s = (ax, ay, bx, by, px0, py0) => (ax - px0) * (by - py0) - (bx - px0) * (ay - py0);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const d1 = s(x1, y1, x2, y2, x, y), d2 = s(x2, y2, x3, y3, x, y), d3 = s(x3, y3, x1, y1, x, y);
          if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) px(x, y, c);
        }
      }
    };
    const cursor = (x, y, c) => {
      const shape = ["10000", "11000", "11100", "11110", "11111", "11010", "10001"];
      for (let r = 0; r < shape.length; r++)
        for (let k = 0; k < 5; k++) if (shape[r][k] === "1") px(x + k, y + r, c);
    };
    const check = (x, y, c) => { line(x, y + 3, x + 2, y + 5, c); line(x + 2, y + 5, x + 6, y, c); };
    const cross = (x, y, c) => { line(x, y, x + 4, y + 4, c); line(x + 4, y, x, y + 4, c); };
    const lock = (x, y, c) => { box(x + 1, y, 5, 4, c); fill(x, y + 3, 7, 5, c); px(x + 3, y + 5, 0); };
    const text = (str, x, y, c) => {
      const up = String(str).toUpperCase();
      let cx = Math.round(x);
      for (let i = 0; i < up.length; i++) {
        const bm = FONT[up[i]] || FONT[" "];
        for (let r = 0; r < 5; r++)
          for (let k = 0; k < 3; k++) if (bm[r][k] === "1") px(cx + k, y + r, c);
        cx += 4;
      }
    };
    return { g, px, fill, box, dbox, line, thick, arrow, circle, tri, cursor, check, cross, lock, text };
  }

  const G = {};

  // ========================================================================
  // CAT 1: 操作手感与交互精度 (001–016)
  // ========================================================================
  // 1. 触摸容差: deadzone circle + tap dot inside + drag arrow crossing outside
  G[1] = (p) => {
    p.circle(26, 36, 13, 2, false, true);
    p.circle(26, 36, 3, 1, true);
    p.arrow(26, 36, 52, 20, 1);
    p.text("TAP", 20, 53, 2);
    p.text("DRAG", 41, 12, 1);
  };
  // 2. 滞回机制: Schmitt trigger hysteresis loop
  G[2] = (p) => {
    p.line(8, 48, 56, 48, 3);
    p.line(22, 16, 22, 52, 3, true); p.line(42, 16, 42, 52, 3, true);
    p.thick(8, 44, 42, 44, 1);
    p.arrow(42, 44, 42, 22, 1);
    p.thick(22, 22, 56, 22, 1);
    p.arrow(22, 22, 22, 44, 2);
    p.text("OFF", 8, 52, 2); p.text("ON", 46, 14, 1);
  };
  // 3. 输入缓冲: cooldown bar + shaded tail window + queued key arrow
  G[3] = (p) => {
    p.box(6, 28, 52, 12, 1, 0);
    p.fill(7, 29, 34, 10, 1);
    p.fill(44, 29, 13, 10, 3);
    p.line(44, 24, 44, 44, 1, true);
    p.box(43, 12, 15, 9, 1, 0); p.text("BUF", 45, 14, 1);
    p.arrow(50, 22, 50, 27, 1);
    p.text("QUEUED", 18, 48, 2);
  };
  // 4. 手势消歧: 4-quadrant tap / 2x / hold / swipe
  G[4] = (p) => {
    p.line(32, 14, 32, 58, 3); p.line(6, 36, 58, 36, 3);
    p.circle(18, 24, 3, 1, true);
    p.circle(46, 24, 3, 1, true); p.circle(46, 24, 6, 1, false);
    p.circle(18, 48, 7, 2, false, true); p.circle(18, 48, 4, 1, true);
    p.arrow(38, 48, 55, 48, 1);
  };
  // 5. 指针捕获: slider frame + cursor pulled far outside still tethered
  G[5] = (p) => {
    p.box(6, 28, 36, 18, 1, 3);
    p.fill(34, 31, 6, 12, 1);
    p.line(37, 37, 54, 18, 1, true);
    p.cursor(53, 16, 1);
    p.text("LOCK", 10, 51, 1);
  };
  // 6. 指针取消: button press inside -> curved drag outside to X cancel
  G[6] = (p) => {
    p.box(10, 34, 28, 16, 1, 1); p.text("OK", 20, 40, 0);
    p.arrow(24, 34, 48, 18, 1, true);
    p.cross(50, 15, 1);
    p.text("CANCEL", 34, 26, 2);
  };
  // 7. 触觉反馈: central detent knob with concentric ripple arcs
  G[7] = (p) => {
    p.circle(32, 34, 8, 1, true);
    p.circle(32, 34, 3, 0, true);
    for (const r of [14, 20]) {
      for (let a = -0.7; a <= 0.7; a += 0.08) {
        p.px(32 + Math.cos(a) * r, 34 + Math.sin(a) * r, r === 14 ? 1 : 2);
        p.px(32 - Math.cos(a) * r, 34 + Math.sin(a) * r, r === 14 ? 1 : 2);
      }
    }
    p.text("TICK", 24, 52, 2);
  };
  // 8. 惯性滚动: decelerating motion-trail blocks + decay curve
  G[8] = (p) => {
    p.fill(8, 26, 8, 12, 3);
    p.fill(19, 26, 8, 12, 2);
    p.fill(33, 26, 8, 12, 2);
    p.fill(48, 26, 9, 12, 1);
    for (let x = 8; x < 57; x++) {
      const t = (x - 8) / 48;
      p.px(x, 54 - Math.exp(-t * 3) * 12, 1);
    }
  };
  // 9. 滚动吸附: 3 carousel cards with center card locked to snap guides
  G[9] = (p) => {
    p.box(2, 22, 13, 24, 2, 3);
    p.box(20, 20, 24, 28, 1, 1);
    p.box(49, 22, 13, 24, 2, 3);
    p.line(32, 12, 32, 19, 1); p.line(32, 49, 32, 56, 1);
    p.text("SNAP", 24, 31, 0);
  };
  // 10. 橡皮筋效应: stretched elastic band pulling from top wall
  G[10] = (p) => {
    p.fill(8, 14, 48, 4, 1);
    for (let y = 18; y < 34; y += 3) p.line(20, y, 44, y + 2, 2);
    p.box(10, 34, 44, 18, 1, 3);
    p.arrow(32, 46, 32, 22, 1);
  };
  // 11. 悬停意图: 4 cells skipped fast, cursor paused on 4th with popup
  G[11] = (p) => {
    for (let i = 0; i < 4; i++) p.box(6 + i * 13, 40, 11, 12, 1, i === 3 ? 1 : 0);
    p.arrow(8, 34, 45, 34, 2, true);
    p.cursor(48, 44, 1);
    p.box(34, 14, 24, 15, 1, 3);
    p.text("OPEN", 38, 19, 1);
  };
  // 12. 安全三角: left menu + right submenu + literal shaded safe triangle
  G[12] = (p) => {
    p.box(6, 16, 18, 38, 1, 0);
    p.fill(7, 20, 16, 7, 1);
    p.box(36, 16, 22, 38, 1, 0);
    p.fill(40, 22, 14, 3, 2); p.fill(40, 30, 14, 3, 2); p.fill(40, 38, 14, 3, 2);
    p.tri(16, 24, 36, 16, 36, 54, 3);
    p.line(16, 24, 36, 16, 1, true); p.line(16, 24, 36, 54, 1, true);
    p.arrow(16, 24, 38, 36, 1);
  };
  // 13. 热区扩展: tiny 6x6 icon centered inside huge 36x36 dashed hit box
  G[13] = (p) => {
    p.dbox(14, 16, 36, 36, 1);
    p.fill(15, 17, 34, 34, 3);
    p.fill(28, 30, 8, 8, 1);
    p.cross(30, 32, 0);
    p.text("44PX", 24, 55, 1);
  };
  // 14. 磁吸档位: slider rail with notches + magnetic pull arrows to center
  G[14] = (p) => {
    p.line(8, 34, 56, 34, 1);
    for (const x of [10, 21, 32, 43, 54]) p.line(x, 28, x, 40, 2);
    p.fill(28, 24, 8, 20, 1);
    p.arrow(16, 20, 26, 20, 1); p.arrow(48, 20, 38, 20, 1);
    p.text("50%", 26, 48, 1);
  };
  // 15. 轴向锁定: diagonal input arrow clamped onto bold horizontal axis
  G[15] = (p) => {
    p.line(6, 34, 58, 34, 1); p.line(6, 35, 58, 35, 1);
    p.line(20, 16, 20, 54, 3, true);
    p.arrow(20, 34, 44, 18, 2, true);
    p.arrow(20, 34, 52, 34, 1);
    p.lock(48, 42, 1);
  };
  // 16. 滚动穿透遏制: nested modal box with bold stop wall at bottom
  G[16] = (p) => {
    p.box(6, 12, 52, 46, 2, 3);
    p.box(14, 18, 36, 28, 1, 0);
    p.arrow(32, 22, 32, 40, 1);
    p.fill(14, 44, 36, 3, 1);
    p.text("STOP", 24, 50, 1);
  };

  // ========================================================================
  // CAT 2: 响应速度与动效 (017–030)
  // ========================================================================
  // 17. 感知延迟: blank left vs skeleton bars + progress right
  G[17] = (p) => {
    p.box(6, 16, 24, 36, 2, 0); p.text("...", 13, 32, 2);
    p.box(34, 16, 24, 36, 1, 0);
    p.fill(37, 20, 14, 3, 1);
    p.fill(37, 27, 18, 4, 3); p.fill(37, 34, 15, 4, 3); p.fill(37, 41, 18, 4, 3);
  };
  // 18. 帧间隔稳定性: steady equal bars top vs erratic spike bottom
  G[18] = (p) => {
    for (let x = 8; x < 56; x += 6) p.fill(x, 18, 3, 12, 1);
    p.line(6, 34, 58, 34, 3);
    [10, 12, 10, 22, 8, 24, 10, 9].forEach((h, i) => p.fill(8 + i * 6, 56 - h, 3, h, h > 16 ? 1 : 2));
  };
  // 19. 弹簧动画: coiled zig-zag spring pulling a solid block
  G[19] = (p) => {
    p.fill(6, 20, 4, 24, 1);
    let lx = 10, ly = 32;
    for (let i = 1; i <= 6; i++) {
      const nx = 10 + i * 5, ny = i === 6 ? 32 : (i % 2 ? 22 : 42);
      p.line(lx, ly, nx, ny, 1); lx = nx; ly = ny;
    }
    p.fill(40, 23, 16, 18, 1);
  };
  // 20. 可中断动画: mid-flight U-turn arrow reversing course
  G[20] = (p) => {
    p.dbox(8, 24, 10, 14, 2);
    p.line(18, 31, 44, 31, 2);
    p.circle(44, 37, 6, 1, false);
    p.arrow(44, 43, 18, 43, 1);
    p.fill(10, 38, 10, 10, 1);
  };
  // 21. 速度连续性: smooth continuous tangent curve from gesture into glide
  G[21] = (p) => {
    p.thick(8, 52, 28, 32, 2);
    p.arrow(28, 32, 54, 14, 1);
    p.circle(28, 32, 4, 1, true);
    p.text("V=V0", 34, 46, 1);
  };
  // 22. 对象恒常性: 2 ranked bars smoothly crossing to swap places
  G[22] = (p) => {
    p.fill(6, 18, 14, 8, 1); p.fill(6, 40, 14, 8, 2);
    p.arrow(22, 22, 42, 44, 1);
    p.arrow(22, 44, 42, 22, 2);
    p.fill(44, 18, 14, 8, 2); p.fill(44, 40, 14, 8, 1);
  };
  // 23. 空间连续性: 3 pages aligned along consistent horizontal rail
  G[23] = (p) => {
    p.box(4, 20, 15, 24, 2, 3);
    p.box(24, 20, 16, 24, 1, 1); p.text("2", 31, 29, 0);
    p.box(45, 20, 15, 24, 2, 0);
    p.arrow(14, 52, 50, 52, 1);
  };
  // 24. 乐观更新: solid filled heart/star immediately + small dashed sync cloud
  G[24] = (p) => {
    p.fill(16, 22, 16, 16, 1); p.check(21, 27, 0);
    p.text("0MS", 18, 43, 1);
    p.arrow(35, 30, 52, 30, 2, true);
    p.box(46, 20, 12, 10, 2, 3);
  };
  // 25. 渐进式渲染: 3 stepped layers building from wireframe to filled
  G[25] = (p) => {
    p.box(6, 18, 14, 28, 2, 0);
    p.box(24, 18, 15, 28, 1, 0); p.fill(27, 23, 9, 3, 2); p.fill(27, 30, 9, 10, 3);
    p.box(43, 18, 15, 28, 1, 1); p.fill(46, 23, 9, 3, 0); p.fill(46, 30, 9, 10, 3);
  };
  // 26. 多尔蒂阈值: timeline with bold 400MS wall
  G[26] = (p) => {
    p.line(6, 36, 58, 36, 1);
    p.fill(6, 28, 28, 8, 1);
    p.fill(34, 28, 24, 8, 3);
    p.line(34, 16, 34, 48, 1);
    p.text("400MS", 22, 52, 1);
    p.text("FLOW", 10, 18, 1);
  };
  // 27. FLIP 动画: First dotted box -> diagonal arrow -> Last solid box
  G[27] = (p) => {
    p.dbox(8, 16, 16, 16, 2); p.text("F", 15, 21, 2);
    p.arrow(25, 25, 37, 37, 1);
    p.box(38, 34, 18, 18, 1, 1); p.text("L", 46, 40, 0);
  };
  // 28. 共享元素转场: small grid tile expanding via 4 rays to full hero
  G[28] = (p) => {
    p.fill(10, 18, 12, 10, 1);
    p.box(26, 22, 30, 28, 1, 3);
    p.line(10, 18, 26, 22, 2, true); p.line(22, 18, 56, 22, 2, true);
    p.line(10, 28, 26, 50, 2, true); p.line(22, 28, 56, 50, 2, true);
  };
  // 29. 投机性预加载: cursor hovering link + prefetch lightning into cache
  G[29] = (p) => {
    p.box(8, 18, 24, 12, 1, 0); p.text("LINK", 12, 21, 1);
    p.cursor(24, 27, 1);
    p.arrow(34, 24, 46, 38, 1, true);
    p.box(36, 40, 20, 12, 1, 1); p.text("0MS", 40, 44, 0);
  };
  // 30. 防闪烁加载延迟: 200ms hatched quiet zone before spinner circle
  G[30] = (p) => {
    p.box(6, 24, 26, 14, 2, 3); p.text("200", 13, 28, 1);
    p.arrow(33, 31, 41, 31, 1);
    p.circle(50, 31, 7, 1, false, true);
    p.text("NO FLASH", 16, 48, 2);
  };

  // ========================================================================
  // CAT 3: 状态管理与体验连续性 (031–040)
  // ========================================================================
  // 31. 滚动锚定: new dark banner inserted at top + pinned reading line
  G[31] = (p) => {
    p.fill(10, 14, 44, 11, 1); p.text("+NEW", 24, 17, 0);
    p.box(10, 32, 44, 20, 1, 0);
    p.fill(14, 38, 28, 4, 1);
    p.circle(47, 40, 3, 1, true); p.line(47, 43, 47, 49, 1);
  };
  // 32. 滚动位置恢复: list -> detail -> return arrow to exact mid-row
  G[32] = (p) => {
    p.box(8, 14, 20, 40, 1, 0);
    p.fill(11, 32, 14, 5, 1);
    p.box(38, 20, 18, 22, 2, 3);
    p.arrow(38, 34, 27, 34, 1);
  };
  // 33. 状态持久化: saved toggle switches surviving circular reload arrow
  G[33] = (p) => {
    p.box(10, 18, 22, 10, 1, 1); p.fill(23, 20, 7, 6, 0);
    p.box(10, 34, 22, 10, 1, 0); p.fill(12, 36, 7, 6, 1);
    p.circle(46, 31, 9, 1, false); p.fill(46, 20, 6, 6, 0); p.arrow(46, 22, 52, 24, 1);
    p.text("SAVE", 38, 48, 2);
  };
  // 34. 状态恢复: lightning crash -> restored document with check
  G[34] = (p) => {
    p.line(18, 16, 12, 30, 1); p.line(12, 30, 20, 30, 1); p.line(20, 30, 14, 44, 1);
    p.arrow(24, 32, 34, 32, 1);
    p.box(36, 18, 20, 28, 1, 0); p.check(43, 29, 1);
  };
  // 35. 焦点管理: row 1 deleted (X) -> focus ring jumps cleanly to row 2
  G[35] = (p) => {
    p.dbox(10, 16, 44, 12, 2); p.cross(46, 20, 2);
    p.box(10, 34, 44, 14, 1, 0); p.box(12, 36, 40, 10, 1, 3);
    p.arrow(20, 28, 20, 34, 1);
  };
  // 36. 任务恢复延迟: form interrupted by popup + bold "HERE" arrow back
  G[36] = (p) => {
    p.box(8, 16, 34, 38, 2, 0);
    p.fill(12, 34, 26, 6, 1);
    p.box(34, 12, 24, 16, 1, 1); p.text("!", 45, 17, 0);
    p.arrow(46, 29, 40, 37, 1);
  };
  // 37. 焦点陷阱: modal box with TAB arrows looping strictly inside
  G[37] = (p) => {
    p.box(10, 16, 44, 34, 1, 0); p.box(12, 18, 40, 30, 3);
    p.arrow(18, 26, 44, 26, 1);
    p.arrow(44, 28, 44, 40, 1);
    p.arrow(44, 40, 18, 40, 1);
    p.arrow(18, 40, 18, 28, 1);
    p.text("TAB", 26, 31, 1);
  };
  // 38. 焦点归还: modal closing with arrow returning focus ring to trigger
  G[38] = (p) => {
    p.box(26, 14, 30, 22, 2, 3); p.cross(48, 17, 1);
    p.box(8, 40, 22, 12, 1, 1); p.dbox(5, 37, 28, 18, 1);
    p.arrow(32, 36, 20, 40, 1);
  };
  // 39. 漫游索引: toolbar [0][-1][-1][-1] with left/right arrows
  G[39] = (p) => {
    p.arrow(20, 20, 44, 20, 1); p.arrow(44, 20, 20, 20, 1);
    for (let i = 0; i < 4; i++) {
      p.box(6 + i * 13, 30, 11, 16, 1, i === 1 ? 1 : 0);
      p.text(i === 1 ? "0" : "-", 10 + i * 13, 36, i === 1 ? 0 : 2);
    }
  };
  // 40. URL 状态真源: URL bar ?A=1 wired down to active filter chips
  G[40] = (p) => {
    p.box(6, 16, 52, 12, 1, 0); p.text("?CAT=1", 12, 20, 1);
    p.arrow(22, 29, 18, 38, 1); p.arrow(42, 29, 46, 38, 1);
    p.box(8, 40, 20, 12, 1, 1); p.box(34, 40, 22, 12, 1, 3);
  };

  // ========================================================================
  // CAT 4: 软件架构与可靠性 (041–052)
  // ========================================================================
  // 41. 优雅降级: 3 descending step tiers (High -> Mid -> Safe Base)
  G[41] = (p) => {
    p.fill(8, 18, 14, 34, 1);
    p.fill(25, 28, 14, 24, 2);
    p.box(42, 38, 14, 14, 1, 3);
    p.arrow(22, 20, 48, 34, 1);
  };
  // 42. 渐进增强: 3 ascending stacked foundation layers (HTML -> CSS -> JS)
  G[42] = (p) => {
    p.box(8, 42, 48, 10, 1, 3); p.text("HTML", 24, 45, 1);
    p.box(12, 30, 40, 10, 1, 2); p.text("CSS", 26, 33, 0);
    p.box(16, 18, 32, 10, 1, 1); p.text("JS", 28, 21, 0);
  };
  // 43. 本地优先: solid local box (0MS) with dashed background arrow to cloud
  G[43] = (p) => {
    p.box(8, 22, 22, 22, 1, 1); p.text("0MS", 13, 30, 0);
    p.arrow(32, 33, 44, 33, 2, true);
    p.circle(51, 33, 7, 2, false);
  };
  // 44. 离线优先: crossed Wi-Fi / offline badge + local queue still checking
  G[44] = (p) => {
    p.circle(18, 22, 8, 2, false); p.cross(16, 20, 1);
    p.box(32, 16, 24, 34, 1, 0);
    p.check(36, 22, 1); p.fill(44, 24, 9, 2, 1);
    p.check(36, 34, 1); p.fill(44, 36, 9, 2, 1);
    p.text("OFF", 12, 40, 1);
  };
  // 45. 幂等性: 3 rapid clicks converging into single = 1 execution
  G[45] = (p) => {
    p.arrow(8, 20, 32, 33, 2); p.arrow(8, 33, 32, 33, 1); p.arrow(8, 46, 32, 33, 2);
    p.box(34, 22, 22, 22, 1, 1); p.text("1X", 41, 30, 0);
  };
  // 46. 竞态条件: slow A crossed out, fast B wins cleanly
  G[46] = (p) => {
    p.text("A", 6, 20, 2); p.line(12, 22, 46, 22, 2, true); p.cross(48, 20, 2);
    p.text("B", 6, 40, 1); p.arrow(12, 42, 46, 42, 1); p.check(48, 39, 1);
  };
  // 47. 最终一致性: Node A & Node B converging to identical = value
  G[47] = (p) => {
    p.box(6, 18, 16, 14, 1, 3); p.text("A", 13, 22, 1);
    p.box(42, 18, 16, 14, 1, 3); p.text("B", 49, 22, 1);
    p.arrow(14, 33, 28, 44, 1); p.arrow(50, 33, 36, 44, 1);
    p.box(22, 44, 20, 12, 1, 1); p.text("=", 30, 48, 0);
  };
  // 48. 有限状态机: 3 explicit state nodes connected by directed arrows
  G[48] = (p) => {
    p.circle(16, 36, 8, 1, true);
    p.circle(34, 20, 8, 1, false);
    p.circle(48, 42, 8, 2, false);
    p.arrow(22, 30, 28, 24, 1);
    p.arrow(40, 26, 45, 34, 1);
    p.arrow(40, 42, 24, 39, 2);
  };
  // 49. CRDT 协同: dual concurrent editors merging conflict-free
  G[49] = (p) => {
    p.box(6, 16, 18, 16, 1, 0); p.text("+A", 11, 21, 1);
    p.box(40, 16, 18, 16, 1, 0); p.text("+B", 45, 21, 1);
    p.arrow(16, 33, 28, 42, 1); p.arrow(48, 33, 36, 42, 1);
    p.box(16, 42, 32, 13, 1, 1); p.text("A+B", 26, 46, 0);
  };
  // 50. 单一数据源: central Store node radiating arrows to 3 views
  G[50] = (p) => {
    p.box(22, 14, 20, 14, 1, 1); p.text("SRC", 26, 19, 0);
    p.arrow(26, 28, 14, 42, 1); p.arrow(32, 28, 32, 42, 1); p.arrow(38, 28, 50, 42, 1);
    p.box(6, 44, 14, 10, 1, 3); p.box(25, 44, 14, 10, 1, 3); p.box(44, 44, 14, 10, 1, 3);
  };
  // 51. 过期重验证: instant cache card + background refresh arrows swapping to v2
  G[51] = (p) => {
    p.box(8, 22, 20, 22, 2, 3); p.text("V1", 14, 30, 1);
    p.arrow(29, 28, 37, 28, 1); p.arrow(37, 38, 29, 38, 2, true);
    p.box(38, 22, 20, 22, 1, 1); p.text("V2", 44, 30, 0);
  };
  // 52. 虚拟化渲染: tall faint 10K list with bold viewport window rendering 4 rows
  G[52] = (p) => {
    p.dbox(16, 10, 32, 48, 3);
    p.box(10, 24, 44, 20, 1, 0);
    for (let y = 27; y <= 39; y += 4) p.fill(14, y, 36, 2, 1);
    p.text("10K", 44, 52, 2);
  };

  // ========================================================================
  // CAT 5: 人机交互与认知 (053–066)
  // ========================================================================
  // 53. 直接操纵: object box with 4 corner resize handles & cursor grabbing
  G[53] = (p) => {
    p.box(16, 18, 30, 24, 1, 3);
    p.fill(14, 16, 4, 4, 1); p.fill(44, 16, 4, 4, 1);
    p.fill(14, 40, 4, 4, 1); p.fill(44, 40, 4, 4, 1);
    p.cursor(45, 41, 1);
  };
  // 54. 自然映射: 2x2 burners mapped 1:1 to 2x2 switches
  G[54] = (p) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const on = r === 0 && c === 1;
      p.circle(14 + c * 12, 22 + r * 14, 4, 1, on);
      p.box(38 + c * 11, 19 + r * 14, 8, 8, 1, on ? 1 : 0);
    }
    p.line(32, 16, 32, 46, 3);
  };
  // 55. 可供性: 3D raised push button with crisp drop shadow
  G[55] = (p) => {
    p.fill(18, 26, 32, 20, 1);
    p.box(14, 22, 32, 20, 1, 0);
    p.text("PUSH", 22, 29, 1);
  };
  // 56. 意符: hand/cursor pointing to underlined button with explicit arrow cue
  G[56] = (p) => {
    p.box(10, 20, 44, 16, 1, 0);
    p.text("CLICK", 16, 25, 1);
    p.line(16, 32, 36, 32, 1);
    p.arrow(44, 28, 50, 28, 1);
    p.cursor(38, 38, 1);
  };
  // 57. 执行鸿沟: User mind icon bridged across gap to UI control
  G[57] = (p) => {
    p.circle(14, 24, 6, 1, false); p.text("?", 13, 21, 1);
    p.fill(26, 42, 12, 12, 3);
    p.arrow(21, 26, 43, 26, 1, true);
    p.box(44, 20, 14, 14, 1, 1);
    p.text("GAP", 26, 34, 2);
  };
  // 58. 评估鸿沟: Action button emitting clear status receipt checkmark back
  G[58] = (p) => {
    p.box(8, 22, 18, 16, 1, 1); p.text("GO", 13, 27, 0);
    p.arrow(28, 30, 40, 30, 1);
    p.box(42, 22, 16, 16, 1, 0); p.check(47, 27, 1);
  };
  // 59. 模式错误: Bold mode banner + brush vs eraser icon contrast
  G[59] = (p) => {
    p.fill(8, 14, 48, 10, 1); p.text("MODE:A", 18, 16, 0);
    p.box(10, 30, 18, 18, 1, 1);
    p.box(36, 30, 18, 18, 1, 0);
    p.cross(43, 37, 1);
  };
  // 60. 认知卸载: externalized 3-item live checklist outside brain
  G[60] = (p) => {
    p.box(12, 14, 40, 38, 1, 0);
    p.check(17, 20, 1); p.fill(26, 22, 20, 2, 1);
    p.check(17, 30, 1); p.fill(26, 32, 20, 2, 1);
    p.box(17, 40, 5, 5, 2); p.fill(26, 42, 16, 2, 2);
  };
  // 61. 认知黏滞性: batch-select box updating 4 items in 1 sweep
  G[61] = (p) => {
    for (let i = 0; i < 4; i++) p.fill(10, 16 + i * 10, 28, 6, 3);
    p.dbox(7, 13, 34, 42, 1);
    p.arrow(42, 34, 54, 34, 1);
    p.text("1X", 46, 24, 1);
  };
  // 62. 过早承诺: bidirectional flexible arrows between steps (no lock)
  G[62] = (p) => {
    p.box(8, 24, 14, 16, 1, 3); p.text("1", 14, 29, 1);
    p.box(42, 24, 14, 16, 1, 1); p.text("2", 48, 29, 0);
    p.arrow(23, 28, 40, 28, 1); p.arrow(40, 36, 23, 36, 1);
  };
  // 63. 心智模型: folder icon aligned with matching trash-bin restore arc
  G[63] = (p) => {
    p.box(8, 22, 18, 14, 1, 3); p.fill(8, 19, 8, 3, 1);
    p.arrow(28, 28, 38, 28, 1);
    p.box(40, 22, 14, 16, 1, 0); p.line(38, 22, 56, 22, 1);
    p.arrow(46, 42, 18, 42, 2, true);
  };
  // 64. 希克定律: logarithmic Hick curve rising as choice count N grows
  G[64] = (p) => {
    p.line(10, 52, 56, 52, 1); p.line(10, 16, 10, 52, 1);
    for (let x = 10; x < 55; x++) {
      const n = (x - 10) / 3;
      const y = 52 - Math.log2(n + 1) * 8.5;
      p.px(x, y, 1); p.px(x, y + 1, 1);
    }
    p.text("LOG N", 32, 42, 2);
  };
  // 65. 泰斯勒定律: conserved complexity bar split between User vs System
  G[65] = (p) => {
    p.box(8, 24, 48, 14, 1, 0);
    p.fill(9, 25, 14, 12, 3);
    p.fill(23, 25, 32, 12, 1);
    p.text("USR", 9, 43, 2); p.text("SYSTEM", 31, 43, 1);
  };
  // 66. 雅各布定律: standard app window (logo top-left, X top-right)
  G[66] = (p) => {
    p.box(8, 16, 48, 36, 1, 0);
    p.line(8, 26, 56, 26, 1);
    p.fill(11, 19, 8, 4, 1);
    p.cross(48, 19, 1);
    p.text("STD", 26, 36, 2);
  };

  const cache = new Map();
  window.UIUX_GLYPHS = {
    size: N,
    registry: G,
    makePainter: makePainter,
    build: function (term) {
      if (cache.has(term.num)) return cache.get(term.num);
      const p = makePainter();
      const fn = G[term.num];
      if (typeof fn === "function") fn(p);
      cache.set(term.num, p.g);
      return p.g;
    }
  };
})();
