/* ==========================================================================
   Y.Liang Chen — 64x64 Monochrome Pixel Infographics Part 2: Diagrams 067–130
   Cat 6–13 bespoke visual schematics recognizable at a single glance.
   ========================================================================== */
(function () {
  "use strict";
  const G = window.UIUX_GLYPHS && window.UIUX_GLYPHS.registry;
  if (!G) return;

  // ========================================================================
  // CAT 6: 信息架构与导航 (067–074)
  // ========================================================================
  // 67. 信息气味: rich link card radiating crisp scent cues (PDF · 4MB)
  G[67] = (p) => {
    p.box(8, 22, 48, 24, 1, 0);
    p.fill(12, 26, 26, 4, 1);
    p.box(12, 34, 14, 8, 1, 1); p.text("PDF", 13, 36, 0);
    p.text("4MB", 30, 36, 2);
    p.arrow(46, 34, 52, 34, 1);
  };
  // 68. 信息觅食: scannable hierarchy (bold heading + bullets + tags)
  G[68] = (p) => {
    p.fill(8, 16, 36, 5, 1);
    p.fill(8, 26, 4, 4, 1); p.fill(15, 27, 36, 2, 2);
    p.fill(8, 35, 4, 4, 1); p.fill(15, 36, 28, 2, 2);
    p.fill(8, 44, 4, 4, 1); p.fill(15, 45, 32, 2, 2);
  };
  // 69. 渐进式披露: core box + "+ MORE" disclosing nested panel below
  G[69] = (p) => {
    p.box(10, 14, 44, 14, 1, 1); p.text("CORE", 24, 19, 0);
    p.box(10, 30, 44, 8, 1, 0); p.text("+ ADV", 22, 32, 1);
    p.dbox(10, 40, 44, 14, 2); p.fill(14, 45, 24, 2, 2); p.fill(14, 49, 18, 2, 3);
  };
  // 70. 分面导航: multi-row filter chips narrowing result cards
  G[70] = (p) => {
    p.box(6, 16, 14, 9, 1, 1); p.box(22, 16, 14, 9, 1, 0); p.box(38, 16, 18, 9, 1, 1);
    p.line(6, 30, 58, 30, 3);
    p.box(8, 34, 22, 18, 1, 3); p.box(34, 34, 22, 18, 1, 3);
  };
  // 71. 语义距离: cryptic code != crossed vs human readable = check
  G[71] = (p) => {
    p.box(6, 16, 52, 14, 2, 3); p.text("ERR 0X4", 10, 21, 2); p.cross(49, 21, 2);
    p.box(6, 36, 52, 14, 1, 0); p.text("SAVED", 12, 41, 1); p.check(46, 40, 1);
  };
  // 72. 命令面板: floating Cmd+K search modal with highlighted command row
  G[72] = (p) => {
    p.box(8, 14, 48, 38, 1, 0);
    p.line(8, 26, 56, 26, 1);
    p.text("CMD+K", 12, 18, 1);
    p.fill(10, 29, 44, 8, 1); p.fill(14, 32, 20, 2, 0);
    p.fill(14, 42, 24, 2, 2);
  };
  // 73. 寻路定位: breadcrumb trail A / B / [C] with active location pin
  G[73] = (p) => {
    p.text("A/B/", 8, 22, 2);
    p.box(25, 19, 14, 11, 1, 1); p.text("C", 30, 22, 0);
    p.line(32, 30, 32, 39, 1);
    p.line(16, 39, 48, 39, 1);
    p.box(10, 40, 12, 10, 1, 3); p.box(42, 40, 12, 10, 1, 3);
  };
  // 74. 零结果救援: empty magnifier 0 + helpful suggestion chip below
  G[74] = (p) => {
    p.circle(26, 24, 8, 1, false); p.thick(32, 30, 38, 36, 1);
    p.text("0", 25, 22, 2);
    p.box(10, 42, 44, 12, 1, 1); p.text("TRY >", 22, 46, 0);
  };

  // ========================================================================
  // CAT 7: 视觉感知与注意力 (075–085)
  // ========================================================================
  // 75. 变化盲视: Frame A -> Blank mask -> Frame B (missing pillar)
  G[75] = (p) => {
    p.box(4, 22, 16, 24, 1, 0); p.fill(7, 26, 4, 16, 1); p.fill(13, 26, 4, 16, 1);
    p.box(24, 22, 16, 24, 2, 3); p.text("?", 31, 32, 1);
    p.box(44, 22, 16, 24, 1, 0); p.fill(47, 26, 4, 16, 1);
  };
  // 76. 无意视盲: focus crosshair at center while quiet alert hides in corner
  G[76] = (p) => {
    p.circle(26, 30, 12, 1, false); p.circle(26, 30, 4, 1, true);
    p.line(26, 14, 26, 46, 2, true); p.line(10, 30, 42, 30, 2, true);
    p.box(44, 44, 14, 12, 2, 3); p.text("!", 50, 48, 1);
  };
  // 77. 注意力捕获: calm text lines hijacked by radiating corner badge
  G[77] = (p) => {
    p.fill(8, 28, 34, 3, 3); p.fill(8, 35, 30, 3, 3); p.fill(8, 42, 36, 3, 3);
    p.fill(42, 14, 14, 12, 1); p.text("99", 45, 18, 0);
    p.line(39, 13, 36, 10, 1); p.line(49, 11, 49, 8, 1); p.line(57, 19, 60, 19, 1);
  };
  // 78. 凸显效应: 4x4 grid of hollow squares with 1 solid ink pop-out
  G[78] = (p) => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const pop = r === 1 && c === 2;
      p.box(10 + c * 12, 14 + r * 11, 8, 8, pop ? 1 : 2, pop ? 1 : 0);
    }
  };
  // 79. 图底关系: hatched noisy background cleanly separated behind crisp white card
  G[79] = (p) => {
    for (let y = 12; y < 56; y += 3) for (let x = 6; x < 58; x += 3) p.px(x, y, 2);
    p.fill(20, 24, 28, 22, 1);
    p.box(17, 21, 28, 22, 1, 0);
    p.fill(22, 28, 18, 3, 1); p.fill(22, 34, 12, 2, 2);
  };
  // 80. 视觉重量: balance beam with small dark heavy cube vs large light cube
  G[80] = (p) => {
    p.tri(32, 42, 25, 54, 39, 54, 1);
    p.thick(10, 40, 54, 40, 1);
    p.fill(14, 26, 13, 13, 1);
    p.box(36, 19, 18, 20, 1, 3);
  };
  // 81. 视觉节奏: modular 8/16/24 spacing bars & rhythm markers
  G[81] = (p) => {
    p.fill(8, 14, 48, 8, 1);
    p.line(8, 25, 56, 25, 3, true);
    p.fill(8, 28, 36, 5, 2);
    p.line(8, 37, 56, 37, 3, true);
    p.fill(8, 42, 48, 12, 3); p.box(8, 42, 48, 12, 1);
  };
  // 82. 感知均匀性: 6 evenly stepping grayscale columns from ink to paper
  G[82] = (p) => {
    const tones = [1, 1, 2, 2, 3, 0];
    for (let i = 0; i < 6; i++) {
      p.box(6 + i * 9, 18, 8, 32, 1, tones[i]);
      if (i === 1) for (let y = 19; y < 49; y += 2) p.px(8 + i * 9, y, 2);
      if (i === 3) for (let y = 19; y < 49; y += 2) p.px(8 + i * 9, y, 3);
    }
    p.text("L*", 29, 53, 1);
  };
  // 83. 格式塔原则: 2 distinct proximity clusters of dots
  G[83] = (p) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      p.circle(14 + c * 9, 22 + r * 11, 3, 1, true);
      p.circle(42 + c * 9, 22 + r * 11, 3, 1, true);
    }
    p.dbox(8, 16, 21, 34, 2); p.dbox(36, 16, 21, 34, 2);
  };
  // 84. 孤立效应: 3 cards with middle card bold inverted black
  G[84] = (p) => {
    p.box(5, 22, 15, 26, 2, 0);
    p.box(24, 18, 16, 30, 1, 1); p.check(29, 30, 0);
    p.box(44, 22, 15, 26, 2, 0);
  };
  // 85. 旗帜盲区: top striped ad-like banner crossed out vs clean body below
  G[85] = (p) => {
    p.fill(8, 14, 48, 11, 2);
    for (let x = 10; x < 54; x += 6) p.line(x, 14, x + 4, 25, 1);
    p.line(8, 14, 56, 25, 0);
    p.box(8, 30, 48, 22, 1, 0);
    p.fill(12, 35, 28, 3, 1); p.fill(12, 42, 38, 2, 2);
  };

  // ========================================================================
  // CAT 8: 人体工学 (086–091)
  // ========================================================================
  // 86. 菲茨定律: cursor arrow aiming across distance D to large bullseye W
  G[86] = (p) => {
    p.cursor(10, 44, 1);
    p.arrow(16, 44, 34, 28, 1, true);
    p.circle(44, 24, 12, 1, false);
    p.circle(44, 24, 6, 1, true);
    p.text("D/W", 12, 18, 2);
  };
  // 87. 导引定律: narrow horizontal steering tunnel with cursor threading through
  G[87] = (p) => {
    p.fill(6, 16, 52, 10, 3); p.fill(6, 42, 52, 10, 3);
    p.line(6, 26, 58, 26, 1); p.line(6, 42, 58, 42, 1);
    p.arrow(10, 34, 52, 34, 1);
    p.circle(32, 34, 2, 1, true);
  };
  // 88. 无限边缘: flush corner button pinned directly against thick screen edge
  G[88] = (p) => {
    p.fill(6, 12, 52, 3, 1); p.fill(55, 12, 3, 44, 1);
    p.fill(36, 15, 19, 14, 1); p.cross(43, 20, 0);
    p.arrow(14, 44, 42, 24, 1);
  };
  // 89. 拇指热区: phone silhouette with bottom-right concentric thumb arcs
  G[89] = (p) => {
    p.box(18, 10, 28, 46, 1, 0);
    for (let y = 12; y < 54; y++) for (let x = 20; x < 44; x++) {
      const d = Math.hypot(x - 45, y - 48);
      if (d < 16) p.px(x, y, 2);
      else if (d < 27) p.px(x, y, 3);
    }
    p.circle(34, 44, 3, 1, true);
  };
  // 90. 最小触控目标: 44x44 square frame with circular finger pad inside
  G[90] = (p) => {
    p.box(14, 14, 36, 36, 1, 0);
    p.circle(32, 32, 12, 3, true);
    p.circle(32, 32, 12, 1, false, true);
    p.text("44", 28, 30, 1);
  };
  // 91. 双手非对称分工: Left [SHIFT] block constraining right-hand straight draw
  G[91] = (p) => {
    p.box(6, 36, 20, 14, 1, 1); p.text("L", 14, 41, 0);
    p.line(34, 48, 56, 20, 1); p.line(35, 48, 57, 20, 1);
    p.cursor(54, 18, 1);
    p.text("45", 32, 22, 2);
  };

  // ========================================================================
  // CAT 9: 视觉工艺与字体排版 (092–104)
  // ========================================================================
  // 92. 光学对齐: play triangle optically shifted right inside circle + crosshair
  G[92] = (p) => {
    p.circle(32, 34, 20, 1, true);
    p.line(32, 10, 32, 58, 2, true); p.line(8, 34, 56, 34, 2, true);
    p.tri(27, 23, 27, 45, 44, 34, 0);
  };
  // 93. 光学居中: frame with geometric 50% dashed line & block raised slightly
  G[93] = (p) => {
    p.box(10, 14, 44, 40, 1, 0);
    p.line(10, 34, 54, 34, 2, true);
    p.fill(20, 24, 24, 14, 1);
  };
  // 94. 光学尺寸: large sharp display A beside compact sturdy small A
  G[94] = (p) => {
    p.thick(10, 48, 22, 16, 1); p.thick(22, 16, 34, 48, 1); p.line(14, 38, 30, 38, 1);
    p.text("AA", 42, 42, 1);
    p.line(8, 50, 56, 50, 3);
  };
  // 95. 字形超调: capital H aligned flush with cap/base vs O peeking past!
  G[95] = (p) => {
    p.line(6, 20, 58, 20, 2, true); p.line(6, 46, 58, 46, 2, true);
    p.fill(10, 20, 4, 26, 1); p.fill(24, 20, 4, 26, 1); p.fill(10, 31, 18, 4, 1);
    p.circle(44, 33, 15, 1, false); p.circle(44, 33, 14, 1, false);
  };
  // 96. 基线对齐: big block, medium block, small text all resting on bold baseline
  G[96] = (p) => {
    p.fill(8, 18, 14, 26, 1);
    p.fill(26, 28, 12, 16, 2);
    p.text("PX", 42, 39, 1);
    p.line(4, 45, 60, 45, 1); p.line(4, 46, 60, 46, 1);
  };
  // 97. 等宽数字: 4 fixed equal monospace columns [0][1][2][3]
  G[97] = (p) => {
    const digs = ["0", "1", "2", "3"];
    for (let i = 0; i < 4; i++) {
      p.box(8 + i * 12, 22, 11, 22, 1, i % 2 ? 3 : 0);
      p.text(digs[i], 12 + i * 12, 30, 1);
    }
  };
  // 98. 字偶间距: large A & V tucked tightly together with inward kerning arrows
  G[98] = (p) => {
    p.thick(8, 46, 19, 20, 1); p.thick(19, 20, 30, 46, 1); p.line(12, 38, 26, 38, 1);
    p.thick(32, 20, 43, 46, 1); p.thick(43, 46, 54, 20, 1);
    p.arrow(22, 14, 30, 14, 2); p.arrow(40, 14, 32, 14, 2);
  };
  // 99. 标点悬挂: vertical flush edge ruler with opening quote hanging left
  G[99] = (p) => {
    p.line(20, 14, 20, 54, 1, true);
    p.fill(11, 20, 3, 5, 1); p.fill(15, 20, 3, 5, 1);
    p.fill(21, 20, 34, 4, 1);
    p.fill(21, 30, 30, 4, 2);
    p.fill(21, 40, 34, 4, 2);
  };
  // 100. 同心圆角: concentric corner arcs showing equal diagonal wall thickness
  G[100] = (p) => {
    for (let a = Math.PI; a <= Math.PI * 1.5; a += 0.03) {
      p.px(44 + Math.cos(a) * 32, 48 + Math.sin(a) * 32, 1);
      p.px(44 + Math.cos(a) * 31, 48 + Math.sin(a) * 31, 1);
      p.px(44 + Math.cos(a) * 18, 48 + Math.sin(a) * 18, 1);
      p.px(44 + Math.cos(a) * 17, 48 + Math.sin(a) * 17, 1);
    }
    p.line(44, 16, 56, 16, 1); p.line(12, 48, 12, 56, 1);
    p.line(44, 30, 56, 30, 1); p.line(26, 48, 26, 56, 1);
    p.circle(44, 48, 2, 2, true);
  };
  // 101. 超椭圆圆角: crisp filled superellipse squircle vs faint circle
  G[101] = (p) => {
    for (let y = 14; y <= 52; y++) for (let x = 12; x <= 52; x++) {
      const nx = Math.abs((x - 32) / 18), ny = Math.abs((y - 33) / 18);
      const v = Math.pow(nx, 4.5) + Math.pow(ny, 4.5);
      if (v <= 1) p.px(x, y, 1);
    }
    p.circle(32, 33, 12, 0, false, true);
  };
  // 102. OKLCH 色空间: smooth luminance-locked stepped tonal spectrum bar
  G[102] = (p) => {
    p.box(6, 22, 52, 20, 1, 0);
    for (let x = 7; x < 57; x++) {
      const t = (x - 7) / 50;
      const c = t < 0.25 ? 1 : t < 0.55 ? 2 : t < 0.8 ? 3 : 0;
      p.line(x, 23, x, 41, c);
    }
    p.text("OKLCH", 22, 48, 1);
  };
  // 103. 同时对比: identical mid-gray squares on dark left & light right halves
  G[103] = (p) => {
    p.fill(6, 16, 26, 36, 1);
    p.box(32, 16, 26, 36, 1, 0);
    p.fill(14, 29, 10, 10, 2);
    p.fill(40, 29, 10, 10, 2);
  };
  // 104. 孤字抑制: unbalanced orphan line (X) vs balanced 2-line wrap (check)
  G[104] = (p) => {
    p.fill(8, 16, 44, 4, 2); p.fill(8, 23, 8, 4, 2); p.cross(48, 22, 2);
    p.line(8, 32, 56, 32, 3);
    p.fill(8, 38, 32, 4, 1); p.fill(8, 45, 30, 4, 1); p.check(48, 42, 1);
  };

  // ========================================================================
  // CAT 10: 无障碍与包容性设计 (105–110)
  // ========================================================================
  // 105. 动态字号: small A scaling smoothly up to large A (100% -> 200%)
  G[105] = (p) => {
    p.text("A", 10, 40, 2);
    p.arrow(17, 42, 28, 36, 1);
    p.thick(32, 48, 43, 18, 1); p.thick(43, 18, 54, 48, 1); p.line(36, 39, 50, 39, 1);
  };
  // 106. 情境性能力受限: sun rays shining on high-contrast accessible screen
  G[106] = (p) => {
    p.circle(16, 20, 5, 1, true);
    p.line(16, 11, 16, 13, 1); p.line(7, 20, 9, 20, 1); p.line(23, 27, 26, 30, 1);
    p.box(26, 24, 30, 28, 1, 1);
    p.fill(32, 32, 18, 4, 0); p.fill(32, 40, 12, 4, 0);
  };
  // 107. 减弱动态效果: wild diagonal motion crossed out -> calm fade dots
  G[107] = (p) => {
    p.arrow(8, 26, 26, 16, 2, true); p.cross(16, 18, 2);
    p.fill(10, 38, 10, 12, 3); p.fill(26, 38, 10, 12, 2); p.fill(42, 38, 10, 12, 1);
  };
  // 108. 键盘焦点可见: button with thick crisp double keyboard focus ring
  G[108] = (p) => {
    p.box(10, 20, 44, 24, 1); p.box(11, 21, 42, 22, 1);
    p.box(15, 25, 34, 14, 1, 1);
    p.text("TAB", 26, 30, 0);
  };
  // 109. 非纯色编码: 3 distinct shapes (check circle, warning triangle, cross square)
  G[109] = (p) => {
    p.circle(14, 34, 7, 1, true); p.check(11, 31, 0);
    p.tri(32, 25, 24, 41, 40, 41, 2); p.text("!", 31, 33, 0);
    p.box(44, 27, 14, 14, 1, 0); p.cross(49, 32, 1);
  };
  // 110. 镜像布局: central mirror axis flipping LTR layout cleanly to RTL
  G[110] = (p) => {
    p.line(32, 14, 32, 54, 1, true);
    p.fill(8, 22, 18, 6, 1); p.fill(8, 32, 12, 4, 2); p.arrow(10, 44, 24, 44, 1);
    p.fill(38, 22, 18, 6, 1); p.fill(44, 32, 12, 4, 2); p.arrow(54, 44, 40, 44, 1);
  };

  // ========================================================================
  // CAT 11: AI 交互设计 (111–118)
  // ========================================================================
  // 111. 混合主动性交互: alternating Human <-> AI relay arrows
  G[111] = (p) => {
    p.box(6, 22, 18, 18, 1, 0); p.text("YOU", 9, 29, 1);
    p.box(40, 22, 18, 18, 1, 1); p.text("AI", 45, 29, 0);
    p.arrow(25, 27, 38, 27, 1); p.arrow(38, 35, 25, 35, 1);
  };
  // 112. 可调节自主性: 4-step autonomy slider dial (L0 -> L3)
  G[112] = (p) => {
    p.line(8, 36, 56, 36, 1);
    for (let i = 0; i < 4; i++) p.fill(10 + i * 14, 28, 4, 16, i <= 2 ? 1 : 3);
    p.box(34, 22, 12, 24, 1, 1);
    p.text("L0-L3", 22, 50, 2);
  };
  // 113. 信任校准: confidence bar (92%) + cited source doc bracket
  G[113] = (p) => {
    p.box(8, 18, 48, 10, 1, 0); p.fill(9, 19, 38, 8, 1);
    p.text("92%", 10, 34, 1);
    p.box(30, 34, 26, 16, 1, 3); p.text("SRC", 37, 40, 1);
  };
  // 114. 人在回路: pipeline A -> [HUMAN GATE] -> B
  G[114] = (p) => {
    p.fill(6, 28, 10, 12, 2);
    p.arrow(17, 34, 23, 34, 1);
    p.box(24, 20, 16, 28, 1, 1); p.circle(32, 28, 3, 0, true); p.fill(28, 33, 8, 8, 0);
    p.arrow(41, 34, 47, 34, 1);
    p.fill(48, 28, 10, 12, 1);
  };
  // 115. 幽灵文本: dark typed prefix + vertical caret + faint gray ghost suffix
  G[115] = (p) => {
    p.box(6, 22, 52, 20, 1, 0);
    p.fill(10, 29, 16, 5, 1);
    p.line(28, 26, 28, 38, 1);
    p.fill(31, 29, 22, 5, 3);
    p.text("TAB", 40, 46, 1);
  };
  // 116. 差异审阅: struck-through minus line & bold plus line with check
  G[116] = (p) => {
    p.box(8, 16, 48, 14, 2, 0); p.text("-", 12, 21, 2); p.fill(18, 23, 26, 2, 3);
    p.box(8, 34, 48, 16, 1, 3); p.text("+", 12, 39, 1); p.fill(18, 41, 24, 3, 1); p.check(46, 39, 1);
  };
  // 117. 上下文显性化: @File chips feeding directly into AI prompt bar
  G[117] = (p) => {
    p.box(6, 16, 24, 11, 1, 1); p.text("@DOC", 9, 19, 0);
    p.box(34, 16, 24, 11, 1, 1); p.text("@CSS", 37, 19, 0);
    p.arrow(18, 28, 28, 38, 1); p.arrow(46, 28, 36, 38, 1);
    p.box(10, 40, 44, 12, 1, 0); p.text("AI IN", 22, 44, 1);
  };
  // 118. 生成式界面: prompt spark dynamically assembling custom UI widgets
  G[118] = (p) => {
    p.box(8, 14, 48, 10, 1, 1); p.text("PROMPT", 20, 17, 0);
    p.arrow(32, 24, 32, 31, 1);
    p.box(8, 32, 22, 20, 1, 3); p.fill(12, 40, 14, 3, 1);
    p.box(34, 32, 22, 20, 1, 0); p.circle(45, 42, 5, 1, false);
  };

  // ========================================================================
  // CAT 12: 容错与反馈设计 (119–124)
  // ========================================================================
  // 119. 撤销优于确认: deleted item + crisp dark bottom toast with UNDO arrow
  G[119] = (p) => {
    p.dbox(10, 16, 44, 12, 3); p.cross(46, 20, 2);
    p.fill(8, 34, 48, 16, 1); p.text("UNDO", 14, 40, 0);
    p.arrow(48, 42, 36, 42, 0);
  };
  // 120. 刻意摩擦: padlock gating high-risk action behind confirmation field
  G[120] = (p) => {
    p.lock(28, 14, 1);
    p.box(10, 26, 44, 10, 1, 0); p.text("TYPE", 24, 29, 2);
    p.box(10, 40, 44, 12, 1, 3); p.text("DEL", 26, 44, 1);
  };
  // 121. 宽容输入: messy formats (., /, space) funneling cleanly into 1 ISO box
  G[121] = (p) => {
    p.text("12.9", 6, 16, 2); p.text("12/9", 40, 16, 2);
    p.arrow(14, 23, 28, 34, 1); p.arrow(48, 23, 36, 34, 1);
    p.box(12, 36, 40, 14, 1, 1); p.text("12-09", 22, 41, 0);
  };
  // 122. 早奖励晚惩罚: neutral typing bar -> instant check on valid input
  G[122] = (p) => {
    p.box(8, 18, 48, 12, 2, 0); p.fill(12, 23, 18, 2, 2);
    p.box(8, 36, 48, 14, 1, 0); p.fill(12, 42, 30, 2, 1); p.check(46, 40, 1);
  };
  // 123. 打扰梯度: 4 ascending notification intensity tiers (inline -> modal)
  G[123] = (p) => {
    p.fill(8, 44, 10, 10, 3);
    p.fill(21, 36, 10, 18, 2);
    p.fill(34, 26, 10, 28, 2);
    p.fill(47, 16, 10, 38, 1);
  };
  // 124. 防呆设计: interlocking geometric slot preventing invalid fit
  G[124] = (p) => {
    p.box(8, 18, 20, 28, 1, 1); p.fill(22, 26, 6, 12, 0);
    p.box(34, 18, 22, 28, 1, 0); p.fill(29, 27, 5, 10, 1);
    p.text("FIT", 40, 29, 1);
  };

  // ========================================================================
  // CAT 13: 设计系统与行为伦理 (125–130)
  // ========================================================================
  // 125. 语义设计令牌: dual light/dark split card sharing identical token map
  G[125] = (p) => {
    p.box(8, 16, 24, 34, 1, 0); p.fill(12, 22, 16, 4, 1); p.fill(12, 30, 12, 8, 3);
    p.box(32, 16, 24, 34, 1, 1); p.fill(36, 22, 16, 4, 0); p.fill(36, 30, 12, 8, 2);
  };
  // 126. 容器查询: resizable container frame with outward <-> arrows & card
  G[126] = (p) => {
    p.dbox(10, 14, 44, 32, 1);
    p.box(16, 20, 12, 20, 1, 1); p.fill(32, 24, 16, 3, 1); p.fill(32, 31, 12, 3, 2);
    p.arrow(14, 52, 50, 52, 1); p.arrow(50, 52, 14, 52, 1);
  };
  // 127. 无头组件: single solid core node branching to 3 distinct UI skins
  G[127] = (p) => {
    p.box(22, 14, 20, 12, 1, 1); p.text("API", 26, 18, 0);
    p.line(32, 26, 14, 38, 1); p.line(32, 26, 32, 38, 1); p.line(32, 26, 50, 38, 1);
    p.box(6, 39, 16, 12, 1, 0);
    p.circle(32, 45, 6, 1, true);
    p.dbox(42, 39, 16, 12, 1);
  };
  // 128. 峰终定律: timeline curve with high Peak dot and strong End dot
  G[128] = (p) => {
    p.line(8, 48, 56, 48, 3);
    p.line(10, 44, 22, 40, 2); p.line(22, 40, 32, 18, 1);
    p.line(32, 18, 42, 42, 2); p.line(42, 42, 54, 22, 1);
    p.circle(32, 18, 4, 1, true);
    p.circle(54, 22, 4, 1, true);
  };
  // 129. 冷静技术: spacious quiet frame with single gentle corner status dot
  G[129] = (p) => {
    p.box(8, 16, 48, 36, 1, 0);
    p.fill(14, 26, 26, 3, 3); p.fill(14, 33, 20, 3, 3);
    p.circle(48, 44, 3, 1, true);
    p.circle(48, 44, 6, 3, false);
  };
  // 130. 暗黑模式反模式: huge aggressive YES button vs tiny hidden no link
  G[130] = (p) => {
    p.box(8, 14, 48, 38, 1, 0);
    p.fill(12, 20, 40, 16, 1); p.text("YES!", 24, 26, 0);
    p.line(26, 44, 38, 44, 3);
    p.text("!", 51, 16, 1);
  };
})();
