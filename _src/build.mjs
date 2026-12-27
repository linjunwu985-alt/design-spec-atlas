#!/usr/bin/env node
// 规范精选 · SPEC PICKS — 数据与页面构建脚本
// 用法：node _src/build.mjs   （默认从 ./atlas 读取 catalog.js 与首页实拍——原设计规范图谱原文库随仓库一同保存）
// 输出：assets/data.js、assets/shots/*、assets/picks/*、根目录 HTML 页面
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PICKS, SKILLS, EVIDENCE } from "./picks.mjs";
import {
  renderIndex, renderSkillPage, renderPicksPage, renderCatalogPage, renderAboutPage, render404,
} from "./pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ATLAS = process.env.ATLAS_DIR || path.resolve(ROOT, "atlas");
const ATLAS_PUBLIC = "https://linjunwu985-alt.github.io/design-spec-atlas";
const ARCHIVE_PUBLIC = `${ATLAS_PUBLIC}/atlas`;

// ---------- 读取 catalog ----------
const catalogSrc = fs.readFileSync(path.join(ATLAS, "assets/catalog.js"), "utf8");
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(catalogSrc, sandbox);
const ENTRIES = sandbox.window.DSA_CATALOG.entries;
const BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));
const SHOT_IDS = new Set(
  fs.readdirSync(path.join(ATLAS, "assets/shots")).filter((f) => f.endsWith(".webp")).map((f) => f.replace(".webp", "")),
);

// ---------- 通用清洗 ----------
// 浏览器默认链接色 / 表单色常被自动采样误收，统一视为噪声
const WEB_DEFAULTS = new Set([
  "#0000ee", "#551a8b", "#00ff00", "#00ffff", "#ff00ff", "#ffff00", "#0000ff", "#ff0000",
  "#808080", "#800000", "#008000", "#000080", "#800080", "#808000", "#008080", "#c0c0c0",
  "#ffffff", "#000000", "#f0f8ff", "#d3d3d3",
]);
const HEX6 = /^#[0-9a-f]{6}$/;

function cleanPalette(list) {
  const out = [];
  for (const raw of list || []) {
    const c = String(raw).toLowerCase();
    if (HEX6.test(c) && !WEB_DEFAULTS.has(c) && !out.includes(c)) out.push(c);
  }
  return out;
}

function hexToHsl(hex) {
  if (!HEX6.test(hex)) return null;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  const d = mx - mn;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

function hueOf(x) {
  if (!x) return "neutral";
  if (x.s < 0.22 || x.l > 0.94 || x.l < 0.06) return "neutral";
  const h = x.h;
  if (h < 12 || h >= 345) return "red";
  if (h < 40) return "orange";
  if (h < 66) return "yellow";
  if (h < 165) return "green";
  if (h < 200) return "cyan";
  if (h < 258) return "blue";
  if (h < 300) return "purple";
  return "pink";
}

const HUE_META = {
  blue: { zh: "蓝", en: "BLUE", hex: "#2f6bf0" },
  green: { zh: "绿", en: "GREEN", hex: "#1f9d6b" },
  neutral: { zh: "中性", en: "NEUTRAL", hex: "#8a8f9c" },
  orange: { zh: "橙", en: "ORANGE", hex: "#e2803a" },
  cyan: { zh: "青", en: "CYAN", hex: "#21a6c9" },
  red: { zh: "红", en: "RED", hex: "#e25353" },
  purple: { zh: "紫", en: "PURPLE", hex: "#8a63e8" },
  yellow: { zh: "黄", en: "YELLOW", hex: "#e5b93c" },
  pink: { zh: "粉", en: "PINK", hex: "#e86aa6" },
};
const HUE_SORT = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "pink", "neutral"];

const pct = (n, d) => Math.round((n / d) * 1000) / 10; // 一位小数
const fmtPct = (n, d) => (n / d * 100).toFixed(1) + "%";

// ---------- 01 色彩 ----------
const isHighTier = (t) => t === "深度" || String(t).startsWith("完整") || t === "精编";
const highEntries = ENTRIES.filter((e) => isHighTier(e.tier) && cleanPalette(e.palette).length);

const hueColorCount = {}, hueSiteCount = {};
let colorTotal = 0;
for (const e of highEntries) {
  const seen = new Set();
  for (const c of cleanPalette(e.palette)) {
    const hue = hueOf(hexToHsl(c));
    hueColorCount[hue] = (hueColorCount[hue] || 0) + 1;
    colorTotal++;
    if (!seen.has(hue)) {
      seen.add(hue);
      hueSiteCount[hue] = (hueSiteCount[hue] || 0) + 1;
    }
  }
}
const hueList = Object.entries(hueColorCount)
  .sort((a, b) => b[1] - a[1])
  .map(([key, count]) => ({
    key, zh: HUE_META[key].zh, en: HUE_META[key].en, hex: HUE_META[key].hex,
    count, pct: pct(count, colorTotal), sites: hueSiteCount[key] || 0,
  }));

const canvasClass = { light: 0, dark: 0, mid: 0 };
for (const e of ENTRIES) {
  const c = String(e.canvas || "").toLowerCase();
  const x = hexToHsl(c);
  if (!x) continue;
  if (x.l > 0.85) canvasClass.light++;
  else if (x.l < 0.2) canvasClass.dark++;
  else canvasClass.mid++;
}
const canvasTotal = canvasClass.light + canvasClass.dark + canvasClass.mid;
const darkFlagCount = ENTRIES.filter((e) => e.dark === true).length;

// 色墙：92 份精编规范的第一品牌色
const swatches = [];
for (const e of highEntries) {
  const palette = cleanPalette(e.palette);
  if (!palette.length) continue;
  const hex = palette[0];
  const hsl = hexToHsl(hex);
  swatches.push({ id: e.id, title: e.title, hex, hue: hueOf(hsl), h: hsl.h, l: hsl.l });
}
swatches.sort((a, b) => {
  const ha = HUE_SORT.indexOf(a.hue), hb = HUE_SORT.indexOf(b.hue);
  if (ha !== hb) return ha - hb;
  if (a.hue === "neutral") return b.l - a.l;
  return a.h - b.h || b.l - a.l;
});
const distinctBrandColors = new Set(highEntries.flatMap((e) => cleanPalette(e.palette))).size;

const color = {
  tierCount: highEntries.length,
  colorTotal,
  distinctBrandColors,
  blueShare: hueList.find((h) => h.key === "blue").pct,
  blueSites: hueList.find((h) => h.key === "blue").sites,
  hues: hueList,
  canvas: { ...canvasClass, total: canvasTotal, lightPct: fmtPct(canvasClass.light, canvasTotal), darkPct: fmtPct(canvasClass.dark, canvasTotal), midPct: fmtPct(canvasClass.mid, canvasTotal) },
  darkFlagCount,
  swatches,
};

// ---------- 02 字体 ----------
const FONT_MAP = {
  PingFang: "PingFang SC", PingFangSC: "PingFang SC", "PingFangSC-Regular": "PingFang SC",
  "PingFangSC-Medium": "PingFang SC", "PingFangSC-Semibold": "PingFang SC", "PingFang SC": "PingFang SC",
  "微软雅黑": "Microsoft YaHei", "Microsoft YaHei": "Microsoft YaHei",
};
const fontCount = {};
let fontEntries = 0;
for (const e of ENTRIES) {
  const fonts = (e.fonts || []).map((f) => String(f).trim()).filter(Boolean);
  if (!fonts.length) continue;
  fontEntries++;
  const seen = new Set();
  for (const f of fonts) {
    const k = FONT_MAP[f] || f;
    if (seen.has(k)) continue;
    seen.add(k);
    fontCount[k] = (fontCount[k] || 0) + 1;
  }
}
const fontsTop = Object.entries(fontCount).sort((a, b) => b[1] - a[1]).slice(0, 10)
  .map(([name, count]) => ({ name, count, pct: pct(count, fontEntries) }));

const sizeCount = {};
for (const e of ENTRIES) {
  for (const s of new Set(e.sizes || [])) {
    if (/^[\d.]+px$/.test(s)) {
      const v = parseFloat(s);
      if (Number.isInteger(v)) sizeCount[v] = (sizeCount[v] || 0) + 1;
    }
  }
}
const sizeRows = [12, 13, 14, 16, 18, 20, 24, 32, 40, 48, 64]
  .map((px) => ({ px, count: sizeCount[px] || 0, pct: pct(sizeCount[px] || 0, 614) }));

const type = { fontEntries, fontsTop, sizes: sizeRows };

// ---------- 03 圆角 ----------
const radiusCount = {};
for (const e of ENTRIES) {
  for (const s of new Set(e.radii || [])) {
    if (/^[\d.]+px$/.test(s)) {
      const v = parseFloat(s);
      if (Number.isInteger(v)) radiusCount[v + "px"] = (radiusCount[v + "px"] || 0) + 1;
    } else if (s === "50%") radiusCount["50%"] = (radiusCount["50%"] || 0) + 1;
  }
}
const radiusRows = ["2px", "4px", "6px", "8px", "12px", "16px", "24px", "50%"]
  .map((r) => ({ r, count: radiusCount[r] || 0 }));
const shape = {
  rows: radiusRows,
  top: [...radiusRows].sort((a, b) => b.count - a.count).slice(0, 3),
  radiusEntries: ENTRIES.filter((e) => (e.radii || []).length).length,
};

// ---------- 04 间距 ----------
const spaceCount = {};
for (const e of ENTRIES) {
  for (const s of new Set(e.spaces || [])) {
    if (/^[\d.]+px$/.test(s)) {
      const v = parseFloat(s);
      if (Number.isInteger(v)) spaceCount[v] = (spaceCount[v] || 0) + 1;
    }
  }
}
const spaceRows = [2, 4, 6, 8, 12, 16, 20, 24, 32, 48]
  .map((v) => ({ v, count: spaceCount[v] || 0, mult4: v % 4 === 0 }));
const spaceTop4 = [...spaceRows].sort((a, b) => b.count - a.count).slice(0, 4);
const space = {
  rows: spaceRows,
  top4: spaceTop4,
  max: Math.max(...spaceRows.map((r) => r.count)),
  spaceEntries: ENTRIES.filter((e) => (e.spaces || []).length).length,
};

// ---------- 05 断点 ----------
const bpCount = {};
for (const e of ENTRIES) {
  for (const s of new Set(e.breakpoints || [])) {
    if (/^[\d.]+px$/.test(s)) {
      const v = parseInt(s, 10);
      bpCount[v] = (bpCount[v] || 0) + 1;
    }
  }
}
const bpRows = Object.entries(bpCount)
  .map(([w, count]) => ({ w: Number(w), count }))
  .filter((r) => r.w >= 360 && r.w <= 1920)
  .sort((a, b) => b.count - a.count)
  .slice(0, 12)
  .sort((a, b) => a.w - b.w);
const bpMax = Math.max(...bpRows.map((r) => r.count));
const layout = {
  rows: bpRows,
  max: bpMax,
  bpEntries: ENTRIES.filter((e) => (e.breakpoints || []).length).length,
  min: 360, maxW: 1920,
};

// ---------- 06 动效 ----------
function toSec(s) {
  s = String(s).trim();
  let m = s.match(/^([\d.]+)s$/);
  if (m) return parseFloat(m[1]);
  m = s.match(/^([\d.]+)ms$/);
  if (m) return parseFloat(m[1]) / 1000;
  return null;
}
const durCount = {};
let durEntries = 0;
for (const e of ENTRIES) {
  const secs = new Set();
  for (const d of e.durations || []) {
    const x = toSec(d);
    if (x !== null && x <= 3) secs.add(Math.round(x * 100) / 100);
  }
  if (secs.size) durEntries++;
  for (const x of secs) durCount[x] = (durCount[x] || 0) + 1;
}
const durShow = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 1].map((s) => ({ s, count: durCount[s] || 0 }));
const durMax = Math.max(...durShow.map((r) => r.count));
const motion = {
  entries: durEntries,
  totalTokens: Object.values(durCount).reduce((a, b) => a + b, 0),
  rows: durShow,
  max: durMax,
  top: [...durShow].sort((a, b) => b.count - a.count).slice(0, 2),
  gt1: Object.entries(durCount).filter(([k]) => parseFloat(k) > 0.6).reduce((a, [, v]) => a + v, 0),
};

// ---------- 精选二十屏 ----------
function pickPalette(e, override) {
  if (override) return override;
  let p = cleanPalette(e.palette);
  if (!p.length) p = (e.palette || []).map((c) => String(c).toLowerCase()).filter((c) => HEX6.test(c));
  return p.slice(0, 6);
}
const picks = PICKS.map((p, idx) => {
  const e = BY_ID.get(p.id);
  if (!e) throw new Error("Pick not found: " + p.id);
  const palette = pickPalette(e, p.palette);
  const cleaned = palette.filter((c) => !WEB_DEFAULTS.has(c));
  const primary = cleaned[0] || palette[0] || "#6c8bff";
  const hasFresh = fs.existsSync(path.join(__dirname, "pick-shots", `${p.id}.jpg`));
  const fonts = (e.fonts || []).filter(Boolean).slice(0, 2);
  const radii = (e.radii || []).filter((r) => /px$/.test(r)).slice(0, 2);
  return {
    no: String(idx + 1).padStart(2, "0"),
    id: e.id,
    title: e.title,
    org: e.org || "—",
    region: e.region || "全球",
    industry: e.industry || "设计规范",
    tier: e.tier || "自动提取",
    score: e.score ?? null,
    url: e.url,
    domain: e.domain || "",
    atlas: `${ARCHIVE_PUBLIC}/sites/${e.id}.html`,
    note: p.note,
    palette,
    primary,
    fonts,
    radii,
    dark: !!e.dark,
    canvas: e.canvas || "",
    shot: `assets/picks/${e.id}.webp`,
    shotW: hasFresh ? 1280 : 800,
    shotH: hasFresh ? 800 : 500,
    hasFresh,
  };
});

// ---------- 实拍证据 ----------
const evidence = {};
for (const [key, list] of Object.entries(EVIDENCE)) {
  evidence[key] = list.map(({ id, cap }) => {
    const e = BY_ID.get(id);
    if (!e) throw new Error("Evidence not found: " + id);
    return { id, cap, title: e.title, shot: `assets/shots/${id}.webp`, has: SHOT_IDS.has(id) };
  });
}

// ---------- 全部规范（索引页用） ----------
const catalog = ENTRIES.map((e) => ({
  i: e.id,
  t: e.title,
  o: e.org || "",
  r: e.region || "全球",
  k: e.industry || "",
  s: e.score ?? null,
  tr: e.tier || "自动提取",
  u: e.url || "",
  p: cleanPalette(e.palette).slice(0, 4),
  cv: e.canvas || "",
  dk: !!e.dark,
  has: SHOT_IDS.has(e.id),
  a: `${ARCHIVE_PUBLIC}/sites/${e.id}.html`,
}));

const meta = {
  generatedAt: "2026-12-27",
  shotDate: "2026-12-13",
  total: ENTRIES.length,
  shots: SHOT_IDS.size,
  deep: ENTRIES.filter((e) => e.tier === "深度").length,
  css: ENTRIES.filter((e) => e.tier === "CSS级").length,
  auto: ENTRIES.filter((e) => e.tier === "自动提取").length,
  regions: ENTRIES.reduce((acc, e) => { acc[e.region] = (acc[e.region] || 0) + 1; return acc; }, {}),
  atlas: `${ARCHIVE_PUBLIC}/`,
};

// ---------- 资源：缩略图 + 精选截图 ----------
fs.mkdirSync(path.join(ROOT, "assets/shots"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "assets/picks"), { recursive: true });
execFileSync("python3", [path.join(__dirname, "images.py"), ROOT, ATLAS, PICKS.map((p) => p.id).join(",")], { stdio: "inherit" });

// 重新计算 picks 的图片尺寸（images.py 之后文件已就位）
for (const p of picks) {
  try {
    const buf = fs.readFileSync(path.join(ROOT, p.shot));
    // 读取 webp VP8/VP8L/VP8X 尺寸
    const dim = webpSize(buf);
    if (dim) { p.shotW = dim.w; p.shotH = dim.h; }
  } catch { /* keep fallback */ }
}
function webpSize(buf) {
  try {
    if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
    const kind = buf.toString("ascii", 12, 16);
    if (kind === "VP8X") {
      return { w: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)), h: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)) };
    }
    if (kind === "VP8 ") {
      return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
    if (kind === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
  } catch { /* ignore */ }
  return null;
}

// ---------- 写 data.js ----------
const clientData = {
  meta,
  skills: SKILLS.map(({ id, no, zh, en, claim, claimAccent, short }) => ({ id, no, zh, en, claim, claimAccent, short })),
  picks: picks.map(({ hasFresh, ...rest }) => rest),
  catalog,
};
fs.writeFileSync(
  path.join(ROOT, "assets/data.js"),
  "/* 规范精选 · SPEC PICKS — 由 _src/build.mjs 生成，数据来自网站设计规范图谱 catalog */\n" +
  "window.SPEC_PICKS = " + JSON.stringify(clientData) + ";\n",
);

// ---------- 渲染页面 ----------
const ctx = { meta, skills: SKILLS, picks, color, type, shape, space, layout, motion, evidence, catalog };
const outputs = {
  "index.html": renderIndex(ctx),
  "picks.html": renderPicksPage(ctx),
  "catalog.html": renderCatalogPage(ctx),
  "about.html": renderAboutPage(ctx),
  "404.html": render404(ctx),
};
for (const s of SKILLS) {
  outputs[`${s.id}.html`] = renderSkillPage(s, ctx);
}
for (const [name, html] of Object.entries(outputs)) {
  fs.writeFileSync(path.join(ROOT, name), html);
}
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "");
fs.writeFileSync(path.join(ROOT, "README.md"), renderReadme(ctx));

console.log(`\n✓ built ${Object.keys(outputs).length} pages · ${picks.length} picks · ${catalog.length} catalog entries`);
console.log(`  color: ${highEntries.length} specs, blue ${color.blueShare}%, swatches ${swatches.length}`);
console.log(`  type: ${fontEntries} specs w/ fonts, top ${fontsTop[0].name} ${fontsTop[0].count}`);
console.log(`  shape: ${radiusRows.map((r) => r.r + "=" + r.count).join(" ")}`);
console.log(`  motion: ${durEntries} specs, 0.3s=${durCount[0.3]}, 0.2s=${durCount[0.2]}`);
console.log(`  layout: ${bpRows.map((r) => r.w + "=" + r.count).join(" ")}`);

// ---------- README ----------
function renderReadme({ meta }) {
  return `<p align="center">
  <a href="https://linjunwu985-alt.github.io/design-spec-atlas/">
    <img src="online.svg" alt="在线访问规范精选" height="56">
  </a>
</p>

# 规范精选 · SPEC PICKS

**从 614 份网站设计规范里，挑出值得多看一眼的。**

<p align="center">
  <a href="https://linjunwu985-alt.github.io/design-spec-atlas/">
    <img src="preview.jpg" alt="规范精选首页预览" width="100%">
  </a>
</p>

- 在线网站：<https://linjunwu985-alt.github.io/design-spec-atlas/>
- 六个基本功：色彩 / 字体 / 圆角 / 间距 / 断点 / 动效——每页只讲一件事
- 精选二十屏：二十份值得多看一眼的规范，一屏一份
- 全部规范：614 份规范的可视化索引与搜索
- 全文站点已替换原「设计规范图谱」首页；原图谱的 614 份规范原文、对比与总目录完整保留在 [\`atlas/\`](https://linjunwu985-alt.github.io/design-spec-atlas/atlas/) 原文库
- 纯静态站点，零第三方请求，部署于 GitHub Pages

## 页面

| 页面 | 内容 |
| --- | --- |
| \`index.html\` | 封面：星野与点阵地平线、六个基本功入口、本期封面 |
| \`color.html\` | 01 色彩：品牌色相分布、品牌色墙、浅底与深底 |
| \`type.html\` | 02 字体：字族榜、字阶标本 |
| \`shape.html\` | 03 圆角：圆角形状与出现次数 |
| \`space.html\` | 04 间距：间距尺与 4px 网格 |
| \`layout.html\` | 05 断点：断点轴与设备宽度 |
| \`motion.html\` | 06 动效：时长分布与缓动演示 |
| \`picks.html\` | 精选二十屏：一屏一份规范的滚动图册 |
| \`catalog.html\` | 全部 614 份：搜索与筛选（详情链接到 \`atlas/sites/<ID>.html\`） |
| \`about.html\` | 方法、数据口径与已知局限 |
| \`atlas/\` | 原「设计规范图谱」原文库：614 份完整规范、首页实拍、对比、榜单与方法论文档 |

## 重新构建

\`\`\`sh
# 需要 Node.js 22+、Python 3 + Pillow；读取仓库内的 atlas/assets/catalog.js 与 atlas/assets/shots
node _src/build.mjs
\`\`\`

数据与图片均来自公开的设计规范提取资料（\`atlas/assets/catalog.js\` 与 560 张首页实拍，拍摄于 2026-12-13）；每个基本功页面的主图由 \`_src/build.mjs\` 依据数据现场绘制。原始规范全文与逐条证据见 [规范原文库 atlas/](https://linjunwu985-alt.github.io/design-spec-atlas/atlas/)。

## 数据口径

- 共 ${meta.total} 份规范、${meta.shots} 张首页实拍；其中深度提取 ${meta.deep} 份、CSS 级实证 ${meta.css} 份。
- 色相分布取自「深度 / 完整 / 精编」三档共 ${color.tierCount} 份带色板的规范，并剔除浏览器默认色。
- 字体、字号、圆角、间距、断点、时长均为整份规范的「出现站点数」，同一站点内去重。
- 首页实拍与原始规范全文的版权归各站点所有，本站仅作学习研究用途。
`;
}
