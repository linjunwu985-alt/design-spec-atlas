// 规范精选 · SPEC PICKS — 页面模板（生成静态 HTML）
import { SKILLS } from "./picks.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ICON = {
  arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  upRight: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  sun: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a7.2 7.2 0 1 0 10.8 10.8Z"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  index: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
  replay: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 5v4.2h4.2"/></svg>',
};

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%232338c9'/%3E%3Cstop offset='1' stop-color='%236c8bff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Crect x='13' y='13' width='17' height='17' rx='5' fill='%23fff'/%3E%3Crect x='34' y='13' width='17' height='17' rx='5' fill='%23fff' opacity='.55'/%3E%3Crect x='13' y='34' width='17' height='17' rx='5' fill='%23fff' opacity='.55'/%3E%3Ccircle cx='42.5' cy='42.5' r='8.5' fill='%23fff'/%3E%3C/svg%3E";

const BRAND_MARK = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2338c9"/><stop offset="1" stop-color="#6c8bff"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#bm)"/><rect x="6.5" y="6.5" width="8.5" height="8.5" rx="2.6" fill="#fff"/><rect x="17" y="6.5" width="8.5" height="8.5" rx="2.6" fill="#fff" opacity=".55"/><rect x="6.5" y="17" width="8.5" height="8.5" rx="2.6" fill="#fff" opacity=".55"/><circle cx="21.25" cy="21.25" r="4.25" fill="#fff"/></svg>';

// ---------- 公共外壳 ----------
function head({ title, desc, page, baseTitle, extra = "" }) {
  return `<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#090a0e">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="${FAVICON}">
<link rel="preload" href="assets/fonts/roboto-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<script>(function(){try{var t=localStorage.getItem("sp-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}})();</script>
<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>
${extra}
</head>
<body data-page="${page}" class="page-${page}">
<a class="skip-link" href="${page === "picks" ? "#deck" : "#main"}">跳到主要内容</a>`;
}

function header(active, opts = {}) {
  const skillId = opts.skillId || "";
  const links = [
    { key: "home", href: "index.html", label: "首页" },
    { key: "skill", dropdown: true, label: "六个基本功" },
    { key: "picks", href: "picks.html", label: "精选二十屏" },
    { key: "catalog", href: "catalog.html", label: "全部规范" },
    { key: "about", href: "about.html", label: "方法" },
  ];
  const menuItems = SKILLS.map((s) => `<a href="${s.id}.html" class="nav-menu-item${skillId === s.id ? " is-current" : ""}"><i>${s.no}</i><b>${s.zh}</b><span>${s.en}</span></a>`).join("");
  const navHtml = links.map((l) => {
    if (l.dropdown) {
      const isOn = active === "skill";
      return `<div class="nav-drop" data-drop>
        <button class="nav-link nav-drop-btn${isOn ? " is-active" : ""}" type="button" aria-expanded="false" aria-haspopup="true">${l.label}${ICON.chevron}</button>
        <div class="nav-menu" role="menu" aria-label="六个基本功">
          <div class="nav-menu-head"><span>SIX SKILLS</span><em>每一页只讲一件事</em></div>
          ${menuItems}
        </div>
      </div>`;
    }
    return `<a class="nav-link${active === l.key ? " is-active" : ""}" href="${l.href}"${active === l.key ? ' aria-current="page"' : ""}>${l.label}</a>`;
  }).join("");
  return `<header class="site-nav" id="siteNav">
  <div class="nav-inner">
    <a class="brand" href="index.html" aria-label="规范精选 · 首页">
      <span class="brand-mark">${BRAND_MARK}</span>
      <span class="brand-t">规范精选<small>SPEC PICKS</small></span>
    </a>
    <nav class="nav-links" id="navLinks" aria-label="主导航">${navHtml}</nav>
    <div class="nav-actions">
      ${opts.navExtra || ""}
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="切换浅色 / 深色主题" title="切换浅色 / 深色">
        <span class="tt-sun">${ICON.sun}</span><span class="tt-moon">${ICON.moon}</span>
      </button>
      <button class="icon-btn menu-btn" type="button" aria-label="打开导航菜单" aria-expanded="false" data-menu-toggle>${ICON.menu}</button>
    </div>
  </div>
</header>`;
}

function footer({ meta, compact = false }) {
  const skillLinks = SKILLS.map((s) => `<a href="${s.id}.html"><i>${s.no}</i>${s.zh}</a>`).join("");
  return `<footer class="site-footer${compact ? " site-footer-compact" : ""}">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="index.html" aria-label="规范精选 · 首页"><span class="brand-mark">${BRAND_MARK}</span><span class="brand-t">规范精选<small>SPEC PICKS</small></span></a>
        <p>从 ${meta.total} 份网站设计规范里，挑出值得多看一眼的。每页只讲一件事。</p>
        <button class="theme-pill" type="button" data-theme-toggle aria-label="切换浅色 / 深色主题"><span>${ICON.sun}浅色</span><span>${ICON.moon}深色</span></button>
      </div>
      <div class="foot-col">
        <h4>六个基本功</h4>
        ${skillLinks}
      </div>
      <div class="foot-col">
        <h4>图册</h4>
        <a href="picks.html">精选二十屏</a>
        <a href="catalog.html">全部 ${meta.total} 份</a>
        <a href="about.html">方法与口径</a>
      </div>
      <div class="foot-col">
        <h4>数据</h4>
        <span>${meta.total} 份规范</span>
        <span>${meta.shots} 张首页实拍</span>
        <span>${meta.deep} 份深度提取</span>
        <span>${meta.css} 份 CSS 级实证</span>
        <span>更新于 ${meta.generatedAt}</span>
      </div>
    </div>
    <div class="foot-meta">
      <span>© 2026 规范精选 · SPEC PICKS</span>
      <span>首页实拍 ${meta.shotDate} · 学习研究用途 · 版权归各站点所有</span>
    </div>
    <div class="foot-word" aria-hidden="true">SPEC PICKS.</div>
  </div>
</footer>
<button class="to-top" type="button" data-to-top aria-label="回到顶部">${ICON.up}</button>`;
}

function scripts(extra = "") {
  return `<script src="assets/data.js"></script>
<script src="assets/app.js"></script>${extra ? "\n" + extra : ""}
</body>
</html>`;
}

function paletteDots(palette, size = "") {
  return `<span class="palette-dots${size ? " " + size : ""}">${palette.map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</span>`;
}

// ---------- 首页 ----------
export function renderIndex(ctx) {
  const { meta, skills, picks } = ctx;
  const cover = picks[0];

  const motifs = {
    color: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <circle cx="34" cy="36" r="19" fill="#2f6bf0"/>
      <circle cx="58" cy="36" r="19" fill="#6c8bff" opacity=".72"/>
      <circle cx="82" cy="36" r="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 4"/>
      <circle cx="106" cy="36" r="8" fill="currentColor" opacity=".8"/>
      <path d="M8 62h116" stroke="currentColor" stroke-width="1" opacity=".25"/>
    </svg>`,
    type: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <text x="6" y="56" font-size="54" font-weight="800" fill="currentColor" letter-spacing="-2">Aa</text>
      <path d="M84 24h40M84 36h30M84 48h36M84 60h20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
      <circle cx="78" cy="14" r="3" fill="#6c8bff"/>
    </svg>`,
    shape: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <rect x="10" y="14" width="44" height="44" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
      <rect x="62" y="14" width="44" height="44" rx="16" fill="#2f6bf0" opacity=".9"/>
      <circle cx="108" cy="24" r="4" fill="currentColor"/>
      <path d="M12 32h40" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 4" opacity=".5"/>
    </svg>`,
    space: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <g fill="currentColor">
        <rect x="10" y="26" width="10" height="20" rx="2"/><rect x="22" y="26" width="10" height="20" rx="2" opacity=".7"/>
      </g>
      <rect x="42" y="18" width="28" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 4" opacity=".6"/>
      <g fill="#6c8bff">
        <rect x="80" y="26" width="10" height="20" rx="2"/><rect x="92" y="26" width="10" height="20" rx="2"/><rect x="104" y="26" width="10" height="20" rx="2"/><rect x="116" y="26" width="10" height="20" rx="2"/>
      </g>
      <path d="M10 60h116" stroke="currentColor" stroke-width="1" opacity=".25"/>
    </svg>`,
    layout: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <rect x="8" y="12" width="76" height="48" rx="5" fill="none" stroke="currentColor" stroke-width="2"/>
      <rect x="16" y="20" width="26" height="32" rx="2" fill="currentColor" opacity=".2"/>
      <rect x="46" y="20" width="30" height="14" rx="2" fill="#2f6bf0" opacity=".85"/>
      <rect x="46" y="38" width="30" height="14" rx="2" fill="currentColor" opacity=".25"/>
      <rect x="92" y="20" width="18" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <rect x="116" y="26" width="10" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".6"/>
    </svg>`,
    motion: `<svg viewBox="0 0 132 72" aria-hidden="true">
      <path d="M10 58C46 58 58 14 122 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M10 58C46 58 58 58 122 58" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 5" opacity=".45"/>
      <circle cx="10" cy="58" r="4.5" fill="currentColor"/>
      <circle cx="122" cy="14" r="6" fill="#2f6bf0"/>
      <path d="M96 26h18M92 36h22" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
    </svg>`,
  };

  const body = `
${header("home")}
<main id="main">
  <section class="hero" id="top" aria-label="封面">
    <canvas id="heroCanvas" aria-hidden="true"></canvas>
    <div class="hero-inner">
      <p class="hero-eyebrow"><span class="pulse-dot" aria-hidden="true"></span>DESIGN SPEC PICKS · ${meta.total} 份规范 · 20 屏精选</p>
      <h1>把 ${meta.total} 份设计规范，<br>挑成一本<span class="hero-keyword">能翻完<svg class="kw-underline" viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C46 4 98 15 142 8c28-4 52-2 74 3" fill="none" stroke="url(#kug)" stroke-width="4.5" stroke-linecap="round"/><defs><linearGradient id="kug" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#3d5cff"/><stop offset=".55" stop-color="#9db4ff"/><stop offset="1" stop-color="#5b7cff"/></linearGradient></defs></svg></span>的画册。</h1>
      <p class="hero-sub">不堆榜单，不摆仪表盘。六个设计基本功，每页只讲一件事；二十份值得多看一眼的规范，一屏一份。</p>
      <div class="hero-actions">
        <a class="btn btn-main" href="#skills">从六个基本功开始 <span class="arr">${ICON.down}</span></a>
        <a class="btn btn-ghost" href="picks.html">直接看二十屏 <span class="arr">${ICON.arrow}</span></a>
      </div>
      <ul class="hero-stats" aria-label="数据概览">
        <li><b>${meta.total}</b><span>份规范</span></li>
        <li><b>${meta.shots}</b><span>张首页实拍</span></li>
        <li><b>6</b><span>项基本功</span></li>
        <li><b>20</b><span>屏精选</span></li>
      </ul>
    </div>
    <a class="hero-cue" href="#skills" aria-label="向下滚动到六个基本功"><span class="cue-line" aria-hidden="true"></span>向下</a>
  </section>

  <section class="section" id="skills">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="kicker">SIX SKILLS · 六个基本功</p>
        <h2>做规范这件事，<br><span class="muted">拆开只有六页。</span></h2>
        <p class="sec-sub">每一页只回答一个问题。主图由 ${meta.total} 份规范的采样数据现场绘制，旁边放三张真实首页实拍作为证据。</p>
      </div>
      <ol class="skill-track reveal" aria-hidden="true">
        ${skills.map((s, i) => `<li class="${i === 0 ? "on" : ""}"><i></i><span>${s.no}</span></li>`).join("")}
      </ol>
      <div class="skill-grid">
        ${skills.map((s, i) => `<a class="skill-card reveal" href="${s.id}.html" style="--d:${i * 60}ms">
          <div class="skill-art">${motifs[s.id]}</div>
          <div class="skill-head"><span class="skill-no">${s.no}</span><h3>${s.zh}<small>${s.en}</small></h3></div>
          <p class="skill-claim">${esc(s.claim)}</p>
          <p class="skill-short">${esc(s.short)}</p>
          <span class="skill-go">进入这一页 <span class="arr">${ICON.arrow}</span></span>
        </a>`).join("")}
      </div>
    </div>
  </section>

  <section class="section section-tight" aria-label="本期封面">
    <div class="wrap">
      <article class="cover-card reveal">
        <div class="cover-copy">
          <p class="kicker">COVER · 本期封面 01 / 20</p>
          <h3 class="cover-title">${esc(cover.title).replace(" 企业级", "<br>企业级")}</h3>
          <p class="cover-org">${esc(cover.org)} · ${esc(cover.tier)}提取 · 评分 ${cover.score}</p>
          <p class="cover-note">${esc(cover.note)}</p>
          ${paletteDots(cover.palette)}
          <a class="btn btn-main btn-sm" href="picks.html">看精选二十屏 <span class="arr">${ICON.arrow}</span></a>
        </div>
        <a class="cover-shot" href="picks.html" aria-label="查看精选二十屏">
          <img src="assets/picks/${cover.id}.webp" alt="${esc(cover.title)} 首页实拍" width="${cover.shotW}" height="${cover.shotH}" loading="lazy" decoding="async">
          <span class="cover-shot-cap">首页实拍 · ${meta.shotDate}</span>
        </a>
      </article>
    </div>
  </section>

  <section class="section section-tight" aria-label="继续逛">
    <div class="wrap">
      <div class="path-grid">
        <a class="path-card reveal" href="picks.html" style="--d:0ms">
          <span class="path-ico">${ICON.index}</span>
          <h3>精选二十屏</h3>
          <p>一屏一份规范：一张大图、一句话、一组色板。上下滚动就能翻完。</p>
          <span class="path-go">翻画册 <span class="arr">${ICON.arrow}</span></span>
        </a>
        <a class="path-card reveal" href="catalog.html" style="--d:70ms">
          <span class="path-ico">${ICON.search}</span>
          <h3>全部 ${meta.total} 份</h3>
          <p>按名称、机构、行业或色值搜索，按区域与提取深度筛选，点开就是完整规范。</p>
          <span class="path-go">去搜索 <span class="arr">${ICON.arrow}</span></span>
        </a>
        <a class="path-card reveal" href="about.html" style="--d:140ms">
          <span class="path-ico">${ICON.upRight}</span>
          <h3>方法与口径</h3>
          <p>数据从哪来、六个基本功怎么算的、二十屏怎么挑的，以及已知的局限。</p>
          <span class="path-go">看说明 <span class="arr">${ICON.arrow}</span></span>
        </a>
      </div>
    </div>
  </section>
</main>
${footer({ meta })}
${scripts()}`;

  return head({
    title: "规范精选 · SPEC PICKS — 从 614 份网站设计规范里，挑出值得多看一眼的",
    desc: "六个设计基本功，每页只讲一件事；二十份值得多看一眼的规范，一屏一份。由 614 份网站设计规范与 560 张真实首页实拍聚合而成。",
    page: "home",
  }) + body;
}

// ---------- 六个基本功 · 页面头 / 尾 ----------
function skillHead(s, ctx, lead) {
  return `<header class="page-head">
  <div class="wrap">
    <nav class="crumbs" aria-label="面包屑"><a href="index.html">封面</a><span aria-hidden="true">/</span><a href="index.html#skills">六个基本功</a><span aria-hidden="true">/</span><span>${s.no} ${s.zh}</span></nav>
    <p class="kicker"><span class="kicker-no">${s.no}</span> / 06 · ${s.en} ${s.zh}</p>
    <h1>${accentClaim(s)}</h1>
    <p class="lead">${lead}</p>
    <nav class="chapter-nav" aria-label="六个基本功">${SKILLS.map((x) => `<a href="${x.id}.html" class="chapter-pill${x.id === s.id ? " is-current" : ""}"${x.id === s.id ? ' aria-current="page"' : ""}><i>${x.no}</i>${x.zh}</a>`).join("")}</nav>
  </div>
</header>`;
}
function accentClaim(s) {
  const claim = esc(s.claim);
  const acc = esc(s.claimAccent);
  if (!acc || !claim.includes(acc)) return claim;
  const i = claim.indexOf(acc);
  const pre = claim.slice(0, i), post = claim.slice(i + acc.length);
  return `${pre ? `<span class="nowrap">${pre.trimEnd()}</span>${pre.endsWith(" ") ? " " : ""}` : ""}<span class="grad">${acc}</span>${post}`;
}

function evidenceSection(s, ctx) {
  const list = ctx.evidence[s.id] || [];
  return `<section class="section section-evi" aria-label="实拍证据">
  <div class="wrap">
    <div class="sec-head sec-head-sm reveal">
      <p class="kicker">EVIDENCE · 实拍证据</p>
      <h2>三张真实首页，<span class="muted">给数字作证。</span></h2>
    </div>
    <div class="evidence-grid">
      ${list.map((ev, i) => `<figure class="ev-card reveal" style="--d:${i * 70}ms">
        <a class="ev-shot" href="${ctx.meta.atlas}sites/${ev.id}.html" target="_blank" rel="noopener" aria-label="查看 ${esc(ev.title)} 的完整规范">
          <img src="${ev.shot}" alt="${esc(ev.title)} 首页实拍" width="420" height="263" loading="lazy" decoding="async">
        </a>
        <figcaption>
          <p class="ev-cap">${esc(ev.cap)}</p>
          <span class="ev-meta">首页实拍 ${ctx.meta.shotDate} · <a href="${ctx.meta.atlas}sites/${ev.id}.html" target="_blank" rel="noopener">完整规范 ${ev.id} ↗</a></span>
        </figcaption>
      </figure>`).join("")}
    </div>
  </div>
</section>`;
}

function pager(s) {
  const idx = SKILLS.findIndex((x) => x.id === s.id);
  const next = SKILLS[(idx + 1) % SKILLS.length];
  const prev = SKILLS[(idx + SKILLS.length - 1) % SKILLS.length];
  return `<nav class="pager" aria-label="继续浏览">
  <div class="wrap pager-in">
    <a class="pager-prev" href="${prev.id}.html"><span>上一项 · ${prev.no}</span><b>${prev.zh} <small>${prev.en}</small></b></a>
    <a class="pager-home" href="index.html#skills">六个基本功</a>
    <a class="pager-next" href="${next.id}.html"><span>下一项 · ${next.no}</span><b>${next.zh} <small>${next.en}</small></b><span class="arr">${ICON.arrow}</span></a>
  </div>
</nav>`;
}

// ---------- 01 色彩 ----------
function colorViz(ctx) {
  const c = ctx.color;
  const maxCount = Math.max(...c.hues.map((h) => h.count));
  return `<div class="viz-grid viz-grid-color">
    <div class="viz-card viz-hues reveal">
      <div class="viz-head"><span class="viz-tag">自绘 · 品牌色相分布</span><span class="viz-note">${c.tierCount} 份精编规范 · ${c.colorTotal} 个品牌色</span></div>
      <div class="hue-bar" role="img" aria-label="品牌色相分布：${c.hues.map((h) => `${h.zh} ${h.pct}%`).join("，")}">
        ${c.hues.map((h) => `<span style="flex:${h.count};background:${h.hex}" title="${h.zh} ${h.pct}%"></span>`).join("")}
      </div>
      <ul class="hue-legend">
        ${c.hues.map((h) => `<li>
          <i style="background:${h.hex}"></i>
          <b>${h.zh}</b>
          <span class="hue-pct">${h.pct}%</span>
          <span class="hue-track"><em style="width:${Math.round((h.count / maxCount) * 100)}%;background:${h.hex}"></em></span>
          <small>${h.sites} 份规范用到</small>
        </li>`).join("")}
      </ul>
      <div class="bignums">
        <div><b>${c.blueShare}%</b><span>蓝色占全部精编品牌色</span></div>
        <div><b>${c.blueSites}<small> / ${c.tierCount}</small></b><span>精编规范的色板里含蓝</span></div>
        <div><b>${c.distinctBrandColors}</b><span>去重后的不同品牌色</span></div>
      </div>
    </div>
    <div class="viz-card viz-canvas reveal" style="--d:80ms">
      <div class="viz-head"><span class="viz-tag">自绘 · 画布明暗</span><span class="viz-note">${c.canvas.total} 个可识别画布色</span></div>
      <div class="canvas-split" role="img" aria-label="浅色画布 ${c.canvas.light}，中间调 ${c.canvas.mid}，深色画布 ${c.canvas.dark}">
        <div class="canvas-seg light" style="flex:${c.canvas.light}"><b>${c.canvas.light}</b><span>浅色画布</span><em>${c.canvas.lightPct}</em></div>
        <div class="canvas-seg mid" style="flex:${c.canvas.mid}"><b>${c.canvas.mid}</b><span>中间调</span></div>
        <div class="canvas-seg dark" style="flex:${c.canvas.dark}"><b>${c.canvas.dark}</b><span>深色画布</span><em>${c.canvas.darkPct}</em></div>
      </div>
      <div class="canvas-notes">
        <div class="cn-dot light"></div>
        <p>把 ${c.canvas.total} 个画布色按亮度切开：<b>${c.canvas.lightPct}</b> 是浅底，<b>${c.canvas.darkPct}</b> 是深底，剩下 ${c.canvas.midPct} 是中间调。</p>
        <p>另有 <b>${c.darkFlagCount}</b> 份规范的首页被标记为深色主题——它们把页面本身当成了画布。</p>
      </div>
      <div class="canvas-mini">
        <span><i class="cm-sw" style="background:#ffffff"></i>白底仍是默认答案</span>
        <span><i class="cm-sw" style="background:#0a0c12"></i>深色是少数派，但都很有个性</span>
      </div>
    </div>
    <div class="viz-card viz-wall reveal" style="--d:140ms">
      <div class="viz-head"><span class="viz-tag">自绘 · 品牌色墙</span><span class="viz-note">每格 = 一份精编规范的第一品牌色 · 按色相排序 · 共 ${c.swatches.length} 格</span></div>
      <div class="color-wall">
        ${c.swatches.map((s) => `<a class="sw-tile" href="${ctx.meta.atlas}sites/${s.id}.html" target="_blank" rel="noopener" title="${esc(s.title)} · ${s.hex}">
          <span class="sw-chip" style="background:${s.hex}"></span>
          <b>${esc(s.title.replace(/\s*(设计体系|设计系统|Design System|Design Language|设计指南|设计总览)\s*$/i, ""))}</b>
          <em>${s.hex}</em>
        </a>`).join("")}
      </div>
      <p class="viz-foot">色墙按色相从暖到冷排列：红、橙、黄、绿、青、蓝、紫、粉，最后是中性色。越靠左越少见，越靠右越安静。</p>
    </div>
  </div>`;
}

// ---------- 02 字体 ----------
function typeViz(ctx) {
  const t = ctx.type;
  const maxFont = t.fontsTop[0].count;
  const maxSize = Math.max(...t.sizes.map((s) => s.count));
  return `<div class="viz-grid viz-grid-type">
    <div class="viz-card viz-type-spec reveal">
      <div class="viz-head"><span class="viz-tag">自绘 · 字阶标本</span><span class="viz-note">436 份规范 · 左侧为真实像素字号，数字为出现该字号的规范数</span></div>
      <div class="type-spec">
        ${t.sizes.map((s) => `<div class="ts-row${s.px === 16 || s.px === 14 ? " is-key" : ""}">
          <span class="ts-px">${s.px}px</span>
          <span class="ts-sample" style="--fs:${s.px}px">设计 Aa</span>
          <span class="ts-bar"><i style="width:${Math.round((s.count / maxSize) * 100)}%"></i></span>
          <span class="ts-count"><b>${s.count}</b><small>份</small></span>
        </div>`).join("")}
      </div>
      <p class="viz-foot">16px 与 14px 是绝对底座（365 / 357 份），再往上每大一档就少一批：24px 183 份、32px 105 份、64px 只剩 27 份。</p>
    </div>
    <div class="viz-card viz-fonts reveal" style="--d:80ms">
      <div class="viz-head"><span class="viz-tag">自绘 · 字族榜</span><span class="viz-note">${t.fontEntries} 份规范 · 同一站点内去重</span></div>
      <ol class="font-bars">
        ${t.fontsTop.map((f, i) => `<li>
          <span class="fb-rank">${String(i + 1).padStart(2, "0")}</span>
          <b class="fb-name">${esc(f.name)}</b>
          <span class="fb-track"><i style="width:${Math.round((f.count / maxFont) * 100)}%"></i></span>
          <em class="fb-count">${f.count}</em>
        </li>`).join("")}
      </ol>
      <div class="font-callout">
        <b>Inter</b>
        <p>出现在 <strong>${t.fontsTop[0].count}</strong> 份规范里，占 ${t.fontsTop[0].pct}%。第二名的 PingFang SC（${t.fontsTop[1].count} 份）是中文世界的默认答案，Arial（${t.fontsTop[2].count} 份）则多半来自系统回退。</p>
      </div>
    </div>
  </div>`;
}

// ---------- 03 圆角 ----------
function shapeViz(ctx) {
  const sh = ctx.shape;
  const maxC = Math.max(...sh.rows.map((r) => r.count));
  return `<div class="viz-card viz-shape reveal">
    <div class="viz-head"><span class="viz-tag">自绘 · 圆角形状</span><span class="viz-note">${sh.radiusEntries} 份规范记录了圆角 · 形状按真实像素值绘制 · 数字为出现该圆角的规范数</span></div>
    <div class="shape-row">
      ${sh.rows.map((r, i) => {
        const isTop = r.count >= sh.top[2].count;
        const radius = r.r === "50%" ? "50%" : r.r;
        const px = r.r === "50%" ? 54 : Math.min(48, parseFloat(r.r) * 2.2);
        return `<div class="shape-item${isTop ? " is-top" : ""} reveal" style="--d:${i * 50}ms">
          <div class="shape-box" style="border-radius:${radius}"><i style="border-radius:${radius}"></i></div>
          <b class="shape-val">${r.r}</b>
          <span class="shape-count">${r.count}<small> 份</small></span>
          <span class="shape-track"><em style="width:${Math.round((r.count / maxC) * 100)}%"></em></span>
        </div>`;
      }).join("")}
    </div>
    <p class="viz-foot">圆角越大，出现得越少：4px（213 份）与 8px（185 份）几乎撑起了所有按钮和输入框；24px 只剩 87 份；50% 的全圆有 73 份，通常留给头像与胶囊。</p>
  </div>`;
}

// ---------- 04 间距 ----------
function spaceViz(ctx) {
  const sp = ctx.space;
  const topSet = new Set(sp.top4.map((r) => r.v));
  return `<div class="viz-card viz-space reveal">
    <div class="viz-head"><span class="viz-tag">自绘 · 间距尺</span><span class="viz-note">${sp.spaceEntries} 份规范 · 每格 = 4px · 条形长度 = 像素值（48px = 满格）</span></div>
    <div class="space-rows">
      ${sp.rows.map((r) => {
        const cells = Math.floor(r.v / 4);
        const rem = r.v % 4;
        const inner = Array.from({ length: cells }, () => "<i></i>").join("") + (rem ? `<i style="flex:${rem / 4}"></i>` : "");
        return `<div class="space-row${topSet.has(r.v) ? " is-key" : ""}">
          <span class="sp-label">${r.v}px</span>
          <div class="sp-track"><div class="sp-cells" style="width:${(r.v / 48) * 100}%">${inner}</div></div>
          <span class="sp-count"><b>${r.count}</b><small> 份</small></span>
        </div>`;
      }).join("")}
    </div>
    <div class="space-legend">
      <span><i class="sl-key"></i>出现最多的四档：${sp.top4.map((r) => r.v + "px").join(" / ")}——全是 4 的倍数</span>
      <span><i class="sl-mute"></i>半格 = 2px 的余数</span>
    </div>
    <p class="viz-foot">16px（292 份）、8px（281 份）、12px（271 份）、4px（241 份）是出现最多的四档间距。10px 与 6px 夹杂其间，但真正拉开版面呼吸感的，是 32px（144 份）与 48px（87 份）以上的留白。</p>
  </div>`;
}

// ---------- 05 断点 ----------
function layoutViz(ctx) {
  const l = ctx.layout;
  const devices = [
    { name: "手机", en: "PHONE", w: 375, note: "单栏" },
    { name: "平板", en: "TABLET", w: 768, note: "折页线" },
    { name: "笔记本", en: "LAPTOP", w: 1280, note: "多栏" },
    { name: "桌面", en: "DESKTOP", w: 1440, note: "宽屏" },
  ];
  return `<div class="viz-card viz-layout reveal">
    <div class="viz-head"><span class="viz-tag">自绘 · 断点柱状图</span><span class="viz-note">${l.bpEntries} 份规范 · 柱高 = 出现该断点的规范数 · 按宽度从左到右</span></div>
    <div class="bp-cols" role="img" aria-label="常见断点：${l.rows.map((r) => `${r.w}px ${r.count} 份`).join("，")}">
      ${l.rows.map((r) => {
        const key = r.w === 768 || r.w === 1024 || r.w === 1200;
        const pair = r.w === 767;
        return `<div class="bp-col${key ? " is-key" : ""}${pair ? " is-pair" : ""}" title="${r.w}px · ${r.count} 份规范">
          <em>${r.count}</em>
          <span class="bp-bar-wrap"><i style="height:${Math.max(6, Math.round((r.count / l.max) * 100))}%"></i></span>
          <b>${r.w}</b>
        </div>`;
      }).join("")}
    </div>
    <div class="bp-ruler" aria-hidden="true"><span>360px</span><span>768</span><span>1024</span><span>1280</span><span>1920</span></div>
    <div class="bp-devices" aria-label="常见设备宽度">
      ${devices.map((d) => `<div class="device" style="flex:${d.w} 1 0">
        <div class="device-frame">
          <div class="device-top"></div><div class="device-body"><i></i><i></i><i></i></div>
        </div>
        <div class="device-meta"><b>${d.name} <small>${d.en}</small></b><span>${d.w}px · ${d.note}</span></div>
      </div>`).join("")}
    </div>
    <p class="viz-foot">768px 一骑绝尘（208 份），紧挨着它的 767px 有 93 份——同一道折页线，两种写法。桌面端的主断点落在 1024px（86 份）与 1200px（88 份），1280px（53 份）与 1440px（37 份）则是给宽屏的余量。</p>
  </div>`;
}

// ---------- 06 动效 ----------
function motionViz(ctx) {
  const m = ctx.motion;
  const rows = [150, 200, 300, 500];
  return `<div class="viz-grid viz-grid-motion">
    <div class="viz-card viz-dur reveal">
      <div class="viz-head"><span class="viz-tag">自绘 · 时长分布</span><span class="viz-note">${m.entries} 份规范 · 归一为秒（200ms = 0.2s）· 柱高 = 出现该时长的规范数</span></div>
      <div class="dur-cols" role="img" aria-label="常见动效时长：${m.rows.map((r) => `${r.s}s ${r.count} 份`).join("，")}">
        ${m.rows.map((r) => {
          const key = r.s === 0.3 || r.s === 0.2;
          return `<div class="dur-col${key ? " is-key" : ""}" title="${r.s}s · ${r.count} 份规范">
            <em>${r.count}</em>
            <span class="dur-bar-wrap"><i style="height:${Math.max(4, Math.round((r.count / m.max) * 100))}%"></i></span>
            <b>${r.s}s</b>
          </div>`;
        }).join("")}
      </div>
      <p class="viz-foot">0.3s（${m.rows.find((r) => r.s === 0.3).count} 份）与 0.2s（${m.rows.find((r) => r.s === 0.2).count} 份）是绝对主流，0.15s（${m.rows.find((r) => r.s === 0.15).count} 份）紧随其后——绝大多数交互动效都落在 150–300ms 这个区间。超过 0.6s 的慢时长只出现 ${m.gt1} 次，那是入场动画的长度，不是点击反馈。</p>
    </div>
    <div class="viz-card motion-demo-card reveal" style="--d:80ms">
      <div class="viz-head"><span class="viz-tag">自绘 · 速度演示</span><span class="viz-note">同样的距离，四种时长 · 点击重播</span></div>
      <div class="motion-demo" id="motionDemo">
        ${rows.map((ms) => `<div class="race" data-ms="${ms}">
          <span class="race-label">${(ms / 1000).toFixed(2).replace(/0$/, "")}s</span>
          <div class="race-track"><i class="racer"></i></div>
        </div>`).join("")}
      </div>
      <div class="motion-demo-foot">
        <button class="btn btn-ghost btn-sm" type="button" id="motionReplay">重播 <span class="arr">${ICON.replay}</span></button>
        <span class="motion-ease">cubic-bezier(0.22, 1, 0.36, 1)</span>
      </div>
      <svg class="curve" viewBox="0 0 400 150" role="img" aria-label="缓动曲线 cubic-bezier(0.22, 1, 0.36, 1)">
        <g stroke="currentColor" stroke-width="1" opacity=".16">
          <path d="M40 20V120M120 20V120M200 20V120M280 20V120M360 20V120"/>
          <path d="M40 20H360M40 70H360M40 120H360"/>
        </g>
        <path d="M40 120 C 128 20, 184 20, 360 20" fill="none" stroke="#6c8bff" stroke-width="3" stroke-linecap="round"/>
        <path d="M40 120 L128 20 M360 20 L184 20" stroke="#6c8bff" stroke-width="1.4" stroke-dasharray="4 5" opacity=".55" fill="none"/>
        <circle cx="40" cy="120" r="5" fill="#6c8bff"/><circle cx="360" cy="20" r="5" fill="#6c8bff"/>
        <text x="40" y="142" fill="currentColor" font-size="11" opacity=".5">0s</text>
        <text x="334" y="142" fill="currentColor" font-size="11" opacity=".5">0.3s</text>
        <text x="296" y="14" fill="currentColor" font-size="11" opacity=".5">ease-out</text>
      </svg>
    </div>
  </div>`;
}

const SKILL_META = {
  color: {
    lead: (c) => `在 614 份规范里，有 ${c.color.tierCount} 份给出了足够干净的精编色板。把它们的第一品牌色排成一面墙，蓝色占掉 ${c.color.blueShare}%；${c.color.tierCount} 份里有 ${c.color.blueSites} 份的色板里能找到蓝。但真正决定页面气质的，往往是后面那一整排灰——以及 ${c.color.canvas.total} 个可识别画布中，${c.color.canvas.light} 个浅底对 ${c.color.canvas.dark} 个深底的悬殊。`,
    viz: colorViz,
  },
  type: {
    lead: () => `426 份规范能读到字族，436 份能读到字号。Inter 出现在 127 个站点，PingFang SC 以 92 次成为中文世界的默认答案。字号榜上，16px（365 份）与 14px（357 份）几乎并驾齐驱；再往上，每大一档就少一批用户。`,
    viz: typeViz,
  },
  shape: {
    lead: () => `在 414 份记录了圆角的规范里，4px 出现于 213 份，8px 185 份，2px 151 份，12px 147 份。圆角越大，出现得越少：24px 只剩 87 份，50% 的全圆只有 73 份。`,
    viz: shapeViz,
  },
  space: {
    lead: (c) => `16px（${c.space.rows.find((r) => r.v === 16).count} 份）、8px（${c.space.rows.find((r) => r.v === 8).count} 份）、12px（${c.space.rows.find((r) => r.v === 12).count} 份）、4px（${c.space.rows.find((r) => r.v === 4).count} 份）是出现最多的四档间距——四个数字全是 4 的倍数。10px 与 6px 夹杂其间，但真正拉开版面呼吸感的，是 24px 以上那一小撮：32px ${c.space.rows.find((r) => r.v === 32).count} 份，48px ${c.space.rows.find((r) => r.v === 48).count} 份。`,
    viz: spaceViz,
  },
  layout: {
    lead: () => `337 份规范能读到断点。768px 一骑绝尘（208 份），而紧挨着它的 767px 有 93 份——同一道折页线，两种写法。往桌面端走，主断点落在 1024px（86 份）与 1200px（88 份），1280px 与 1440px 则是给宽屏的余量。`,
    viz: layoutViz,
  },
  motion: {
    lead: (c) => `289 份规范留下了可读的动效时长，去重后共 ${c.motion.totalTokens} 个时间值。0.3s 出现在 ${c.motion.rows.find((r) => r.s === 0.3).count} 份规范里，0.2s ${c.motion.rows.find((r) => r.s === 0.2).count} 份，0.15s ${c.motion.rows.find((r) => r.s === 0.15).count} 份——绝大多数交互动效都落在 150–300ms 这个区间。`,
    viz: motionViz,
  },
};

export function renderSkillPage(s, ctx) {
  const meta = SKILL_META[s.id];
  const titles = { color: "色彩", type: "字体", shape: "圆角", space: "间距", layout: "断点", motion: "动效" };
  const c = ctx.color;
  const descs = {
    color: `${c.tierCount} 份精编设计规范的色板：蓝色占 ${c.blueShare}%，${c.blueSites} 份含蓝，${c.canvas.light} 个浅底对 ${c.canvas.dark} 个深底。`,
    type: `426 份规范的字族榜与 436 份规范的字阶标本：Inter 127 次，16px 与 14px 是底座。`,
    shape: `414 份规范的圆角分布：4px 213 份、8px 185 份，圆角越大出现越少。`,
    space: `435 份规范的间距分布：16 / 8 / 12 / 4px 是最常见的四档，全是 4 的倍数。`,
    layout: `337 份规范的断点分布：768px 出现 208 份，桌面端主断点在 1024 与 1200。`,
    motion: `289 份规范的动效时长：0.3s 149 份、0.2s 134 份，黄金区间 150–300ms。`,
  };
  return head({
    title: `${s.no} ${titles[s.id]} · ${s.claim} — 规范精选`,
    desc: descs[s.id],
    page: "skill",
  }) + `
${header("skill", { skillId: s.id })}
<main id="main" class="skill-main">
  ${skillHead(s, ctx, meta.lead(ctx))}
  <section class="section section-viz" aria-label="主图">
    <div class="wrap">
      ${meta.viz(ctx)}
    </div>
  </section>
  ${evidenceSection(s, ctx)}
  ${pager(s)}
</main>
${footer({ meta: ctx.meta })}
${scripts()}`;
}

// ---------- 精选二十屏 ----------
export function renderPicksPage(ctx) {
  const { picks, meta } = ctx;
  const total = picks.length;
  const slides = picks.map((p, i) => {
    const rgb = hexToRgb(p.primary);
    return `<section class="slide" id="s-${p.id}" data-id="${p.id}" style="--pick-rgb:${rgb}">
  <div class="slide-bg" aria-hidden="true"></div>
  <div class="slide-inner">
    <div class="slide-copy">
      <div class="slide-top">
        <span class="slide-no">${p.no}</span><span class="slide-of">/ ${total}</span>
        <span class="slide-id">${p.id}</span>
      </div>
      <h2 class="slide-title">${esc(p.title)}</h2>
      <p class="slide-org">${esc(p.org)}<span>·</span>${esc(p.industry)}<span>·</span>${esc(p.region)}</p>
      <p class="slide-note">${esc(p.note)}</p>
      <div class="slide-palette">
        ${p.palette.map((c) => `<span class="sp-sw"><i style="background:${c}"></i><em>${c}</em></span>`).join("")}
      </div>
      <dl class="slide-meta">
        <div><dt>提取</dt><dd>${esc(p.tier)}${p.score != null ? ` · 评分 ${p.score}` : ""}</dd></div>
        <div><dt>字体</dt><dd>${esc(p.fonts.join(" · ") || "未采样")}</dd></div>
        <div><dt>圆角</dt><dd>${esc(p.radii.join(" · ") || "未采样")}</dd></div>
      </dl>
      <div class="slide-actions">
        <a class="btn btn-main btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">打开原站 <span class="arr">${ICON.upRight}</span></a>
        <a class="btn btn-ghost btn-sm" href="${p.atlas}" target="_blank" rel="noopener">完整规范 <span class="arr">${ICON.arrow}</span></a>
      </div>
    </div>
    <figure class="slide-figure">
      <a class="shot-frame" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="打开 ${esc(p.title)} 原站">
        <img src="${p.shot}" alt="${esc(p.title)} 首页实拍" width="${p.shotW}" height="${p.shotH}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async">
      </a>
      <figcaption><span>首页实拍 · ${meta.shotDate}</span><span>${esc(p.domain || "—")}</span></figcaption>
    </figure>
  </div>
</section>`;
  }).join("\n");

  const idxCards = picks.map((p) => `<button class="idx-card" type="button" data-goto="s-${p.id}" data-q="${esc((p.title + " " + p.org + " " + p.no + " " + p.industry).toLowerCase())}">
    <span class="idx-thumb"><img src="${p.shot}" alt="" loading="lazy" decoding="async"></span>
    <span class="idx-copy"><b><i>${p.no}</i>${esc(p.title)}</b><em>${esc(p.org)}</em></span>
  </button>`).join("");

  const navExtra = `<button class="btn btn-ghost btn-sm nav-index-btn" type="button" data-open-index>索引 <kbd>I</kbd></button>`;

  const body = `
${header("picks", { navExtra })}
<main class="deck" id="deck">
<h1 class="sr-only">精选二十屏 · 一屏一份网站设计规范</h1>
${slides}
<section class="slide slide-end" id="s-end">
  <div class="slide-bg" aria-hidden="true"></div>
  <div class="slide-inner slide-inner-end">
    <p class="kicker">END · 二十屏看完了</p>
    <h2>还有 ${meta.total - total} 份规范，<br><span class="muted">在索引里等你。</span></h2>
    <p class="lead">按名称、机构、行业或色值搜索，或者回到六个基本功，弄明白这些页面为什么长这样。</p>
    <div class="hero-actions">
      <a class="btn btn-main" href="catalog.html">搜索全部 ${meta.total} 份 <span class="arr">${ICON.search}</span></a>
      <a class="btn btn-ghost" href="index.html#skills">回到六个基本功 <span class="arr">${ICON.arrow}</span></a>
    </div>
  </div>
</section>
</main>

<div class="deck-hud" aria-hidden="false">
  <span class="hud-count"><b id="deckNow">01</b> / ${total}</span>
  <span class="hud-title" id="deckTitle">${esc(picks[0].title)}</span>
  <button class="hud-idx" type="button" data-open-index>${ICON.index} 索引</button>
</div>
<aside class="deck-rail" id="deckRail" aria-label="精选进度">${picks.map((p) => `<button type="button" data-goto="s-${p.id}" aria-label="跳到 ${p.no} ${esc(p.title)}" title="${p.no} ${esc(p.title)}"></button>`).join("")}</aside>

<dialog class="index-dialog" id="indexDialog" aria-labelledby="idxTitle">
  <div class="idx-panel">
    <div class="idx-head">
      <div class="idx-title"><h2 id="idxTitle">精选索引</h2><p>${total} 屏 · 按编号排列</p></div>
      <label class="idx-search">${ICON.search}<input id="idxSearch" type="search" placeholder="搜索名称、机构或编号…" autocomplete="off"></label>
      <button class="icon-btn" type="button" id="idxClose" aria-label="关闭索引">${ICON.close}</button>
    </div>
    <div class="idx-grid" id="idxGrid">${idxCards}</div>
    <p class="idx-empty" id="idxEmpty" hidden>没有匹配的一屏。</p>
  </div>
</dialog>
${footer({ meta, compact: true })}
${scripts()}`;

  return head({
    title: `精选二十屏 · 一屏一份规范 — 规范精选`,
    desc: "二十份值得多看一眼的网站设计规范：一张真实首页实拍、一句设计判读、一组色板。上下滚动，一屏一份。",
    page: "picks",
  }) + body;
}

function hexToRgb(hex) {
  const h = String(hex).replace("#", "");
  if (h.length !== 6) return "108,139,255";
  return `${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)}`;
}

// ---------- 全部规范 ----------
export function renderCatalogPage(ctx) {
  const { meta } = ctx;
  const r = meta.regions;
  const body = `
${header("catalog")}
<main id="main">
  <header class="page-head page-head-catalog">
    <div class="wrap">
      <p class="kicker">ALL ${meta.total} · 全部规范</p>
      <h1>${meta.total} 份规范，<span class="grad">一次搜个够。</span></h1>
      <p class="lead">按名称、机构、行业、编号或色值搜索，支持按区域与提取深度筛选。点开任意一张卡片，就是它的完整规范。</p>
      <div class="cat-search">
        ${ICON.search}
        <input id="catSearch" type="search" placeholder="搜索 ${meta.total} 份规范：Ant Design、银行、CN-001、#1677ff…" autocomplete="off" aria-label="搜索规范" spellcheck="false">
        <kbd>⌘K</kbd>
        <button class="cat-clear" id="catClear" type="button" aria-label="清空搜索" hidden>${ICON.close}</button>
      </div>
      <div class="cat-filters">
        <div class="seg" data-filter="region" role="group" aria-label="按区域筛选">
          <button type="button" data-v="全部" class="on">全部</button>
          <button type="button" data-v="中国">中国 ${r["中国"] || 0}</button>
          <button type="button" data-v="全球">全球 ${r["全球"] || 0}</button>
          <button type="button" data-v="补充">补充 ${r["补充"] || 0}</button>
        </div>
        <div class="seg" data-filter="tier" role="group" aria-label="按提取深度筛选">
          <button type="button" data-v="全部" class="on">全部深度</button>
          <button type="button" data-v="深度">深度 ${meta.deep}</button>
          <button type="button" data-v="CSS级">CSS 级 ${meta.css}</button>
          <button type="button" data-v="自动提取">自动提取 ${meta.auto}</button>
        </div>
        <label class="cat-sort"><span>排序</span>
          <select id="catSort" aria-label="排序方式">
            <option value="score">按评分</option>
            <option value="id">按编号</option>
            <option value="title">按名称</option>
          </select>
        </label>
        <span class="cat-count" id="catCount" aria-live="polite"></span>
      </div>
    </div>
  </header>
  <section class="section section-tight" aria-label="规范列表">
    <div class="wrap">
      <div class="cat-grid" id="catGrid"></div>
      <div class="cat-empty" id="catEmpty" hidden>
        <b>没有匹配的规范。</b>
        <span>换一个关键词，或者把筛选条件调回「全部」。</span>
        <button class="btn btn-ghost btn-sm" type="button" id="catReset">重置全部条件</button>
      </div>
      <div class="cat-more"><button class="btn btn-ghost" id="catMore" type="button" hidden>加载更多</button></div>
      <noscript><p class="lead">这个索引页需要启用 JavaScript 才能搜索。你也可以直接前往 <a href="${meta.atlas}">规范原文库 atlas/</a>。</p></noscript>
    </div>
  </section>
</main>
${footer({ meta })}
${scripts()}`;

  return head({
    title: `全部 ${meta.total} 份规范 · 搜索与索引 — 规范精选`,
    desc: `按名称、机构、行业、编号或色值搜索全部 ${meta.total} 份网站设计规范，支持按区域与提取深度筛选。`,
    page: "catalog",
  }) + body;
}

// ---------- 方法 ----------
export function renderAboutPage(ctx) {
  const { meta, color, type, shape, space, layout, motion } = ctx;
  const body = `
${header("about")}
<main id="main">
  <header class="page-head page-head-about">
    <div class="wrap wrap-narrow">
      <p class="kicker">METHOD · 方法与口径</p>
      <h1>这本画册，<br><span class="muted">是怎么挑出来的。</span></h1>
      <p class="lead">六页基本功、二十屏精选、一个可搜索的索引。下面是它们的数据来源、计算口径，以及我们知道的局限。</p>
    </div>
  </header>
  <article class="prose-wrap">
    <div class="wrap wrap-narrow prose">
      <section id="what">
        <h2><span class="pn">01</span>这是什么</h2>
        <p>《规范精选》是一本从 ${meta.total} 份网站设计规范里挑出来的小画册。它不想再做一次「大而全的数据库」，而是把同一批数据拆成两种看法：</p>
        <ul>
          <li><b>六个基本功</b>——色彩、字体、圆角、间距、断点、动效。每页只回答一个问题，主图由脚本依据全部采样数据现场绘制，再配三张真实首页实拍作证。</li>
          <li><b>精选二十屏</b>——二十份值得多看一眼的规范。一屏只放一份：一张大图、一句话、一组色板，上下滚动就能翻完。</li>
        </ul>
        <p>想看完整的规范原文、逐条证据和 614 份全量目录，请前往 <a href="${meta.atlas}" target="_blank" rel="noopener">规范原文库（原《设计规范图谱》）↗</a>——它完整保留在 <code>atlas/</code> 目录里。</p>
      </section>

      <section id="data">
        <h2><span class="pn">02</span>数据从哪来</h2>
        <p>全部数字与图片来自公开的《设计规范图谱》数据集（原站首页已由本站替换，原文库保留在 <a href="${meta.atlas}" target="_blank" rel="noopener">atlas/</a>）：</p>
        <div class="stat-table">
          <div><b>${meta.total}</b><span>份设计规范</span></div>
          <div><b>${meta.shots}</b><span>张首页实拍（${meta.shotDate}，1440×900 未登录态）</span></div>
          <div><b>${meta.deep}</b><span>份深度提取（无头渲染四阶段）</span></div>
          <div><b>${meta.css}</b><span>份 CSS 级实证</span></div>
          <div><b>${meta.auto}</b><span>份自动提取（首屏视觉层）</span></div>
          <div><b>${meta.regions["中国"]} / ${meta.regions["全球"]} / ${meta.regions["补充"]}</b><span>中国 / 全球 / 补充</span></div>
        </div>
        <p>每份规范记录了站点的品牌色板、中性色、画布色、字族、字号、圆角、间距、断点与动效时长——都是页面计算样式里真实出现的值，不是设计稿上的理想值。</p>
      </section>

      <section id="how">
        <h2><span class="pn">03</span>六个基本功怎么算</h2>
        <p>每一页的「份数」都是<b>出现该值的规范份数</b>，同一份规范内重复出现的值只计一次。为了不把不同字段混在一起比较，每个基本功都用各自最干净的一档样本：</p>
        <div class="rule-list">
          <div><b>色彩</b><span>只取「深度 / 完整 / 精编」三档共 ${color.tierCount} 份带色板的规范，并剔除浏览器默认链接色等噪声（如 #0000ee、#ffff00）。色相按 HSL 归类，饱和度 &lt; 0.22 或明度 &gt; 0.94 / &lt; 0.06 归为中性。画布明暗取 ${color.canvas.total} 个可识别十六进制画布色，按亮度 α 切分。</span></div>
          <div><b>字体</b><span>${type.fontEntries} 份规范能读到字族（PingFang 各变体合并计为 PingFang SC，微软雅黑合并为 Microsoft YaHei）；字号取整数像素值，共 436 份规范有记录。</span></div>
          <div><b>圆角</b><span>${shape.radiusEntries} 份规范记录了圆角，取整数像素与 50%；形状图按真实像素值绘制。</span></div>
          <div><b>间距</b><span>${space.spaceEntries} 份规范记录了间距，取整数像素值；条形长度与像素值成正比。</span></div>
          <div><b>断点</b><span>${layout.bpEntries} 份规范记录了断点，取 360–1920px 范围内出现最多的 12 个值。</span></div>
          <div><b>动效</b><span>${motion.entries} 份规范记录了动效时长，毫秒统一换算为秒（200ms = 0.2s）后去重统计；共 ${motion.totalTokens} 个时间值。</span></div>
        </div>
      </section>

      <section id="picks">
        <h2><span class="pn">04</span>二十屏怎么挑的</h2>
        <p>从 ${meta.deep} 份深度提取与 ${meta.css} 份 CSS 级实证里，按三个标准挑了二十份：</p>
        <ol>
          <li><b>画面有辨识度</b>——首屏一眼能认出来，截图本身值得放大看。</li>
          <li><b>数据有可讲之处</b>——色板、字体、圆角或渐变里有能被核对的具体事实。</li>
          <li><b>覆盖不同的地区与类型</b>——企业设计体系、终端系统、开发工具、公共服务与 AI 创作各有代表。</li>
        </ol>
        <p>每一屏的那一句话判读，都可以在原规范的提取摘要里找到出处；色值、字体与圆角直接来自同一个数据文件。没有入选的 594 份不是不好，只是不适合放进这本 20 屏的小册子——它们都在 <a href="catalog.html">全部规范</a> 里，每一份都能点进原文库看完整规范。</p>
      </section>

      <section id="images">
        <h2><span class="pn">05</span>每一页的图，从哪来</h2>
        <p>这本画册里只有两种图，每一页都会标明：</p>
        <ul>
          <li><b>自绘</b>——六个基本功页面的主图（色相条、色墙、字阶标本、圆角形状、间距尺、断点柱、时长分布、缓动曲线）都由 <code>_src/build.mjs</code> 依据数据现场生成，是 HTML / CSS / SVG 图形，不是截图。</li>
          <li><b>实拍</b>——精选二十屏与每页的「实拍证据」用的是规范图谱采集的真实首页截图（${meta.shotDate}，1440×900 未登录态）；其中二十屏的截图在需要时重新拍摄为 1280×800，以保持清晰。</li>
        </ul>
        <p>所有首页实拍与规范原文的版权归各站点所有，本站仅作学习研究用途，点击图片即可打开原站。</p>
      </section>

      <section id="limits">
        <h2><span class="pn">06</span>已知的局限</h2>
        <ul>
          <li><b>自动采样有噪声。</b>未样式化的链接、表单控件和占位图会带来默认色，所以色相统计只用精编三档；字体榜里也仍可能混入系统回退字体（如 Arial）。</li>
          <li><b>样本不均。</b>深度提取只有 ${meta.deep} 份，动效时长大多来自自动提取的首屏采样；「${meta.total} 份规范」里的份数不代表全网分布。</li>
          <li><b>截图是快照。</b>首页实拍拍于 ${meta.shotDate}，站点随时会改版；规范里的值也来自当时的页面计算样式。</li>
          <li><b>归类是近似的。</b>色相按 HSL 阈值粗分，只用来观察趋势，不适合当作严格的色彩学结论。</li>
        </ul>
        <p class="prose-end">如果发现哪一页的数字或判读对不上，欢迎以规范原文为准——这也是每张图都标了样本量与口径的原因。</p>
      </section>
    </div>
  </article>
</main>
${footer({ meta })}
${scripts()}`;

  return head({
    title: "方法与口径 — 规范精选",
    desc: "《规范精选》的数据来源、六个基本功的计算口径、二十屏的挑选标准，以及已知的局限。",
    page: "about",
  }) + body;
}

// ---------- 404 ----------
export function render404(ctx) {
  const body = `
${header("", {})}
<main id="main" class="notfound">
  <div class="wrap wrap-narrow">
    <p class="kicker">404 · NOT IN THE ALBUM</p>
    <h1>这一页，<br><span class="muted">不在这本画册里。</span></h1>
    <p class="lead">可能是链接旧了，或者它从来就没被收进来。回到封面，或者直接翻二十屏。</p>
    <div class="hero-actions">
      <a class="btn btn-main" href="index.html">回到封面 <span class="arr">${ICON.arrow}</span></a>
      <a class="btn btn-ghost" href="picks.html">看精选二十屏</a>
    </div>
  </div>
</main>
${footer({ meta: ctx.meta })}
${scripts()}`;
  return head({
    title: "404 · 这一页不在画册里 — 规范精选",
    desc: "页面不存在。回到规范精选封面，或者看精选二十屏。",
    page: "notfound",
  }) + body;
}
