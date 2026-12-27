/* 规范精选 · SPEC PICKS — 交互脚本（零依赖） */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const docEl = document.documentElement;

  /* ---------------- 主题 ---------------- */
  function currentTheme() { return docEl.dataset.theme === "light" ? "light" : "dark"; }
  function applyTheme(next) {
    docEl.dataset.theme = next;
    try { localStorage.setItem("sp-theme", next); } catch (e) {}
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#fafaf9" : "#090a0e");
    window.dispatchEvent(new CustomEvent("sp:theme"));
  }
  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(currentTheme() === "light" ? "dark" : "light"));
  });

  /* ---------------- 导航 ---------------- */
  function initNav() {
    const nav = $("#siteNav");
    if (nav) {
      const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 14);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    const links = $("#navLinks");
    const menuBtn = $("[data-menu-toggle]");
    const closeMenu = () => {
      if (links) links.classList.remove("is-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    };
    if (menuBtn && links) {
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = links.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }
    $$("[data-drop]").forEach((drop) => {
      const btn = $(".nav-drop-btn", drop);
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = drop.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-drop]")) {
        $$("[data-drop].is-open").forEach((d) => {
          d.classList.remove("is-open");
          const b = $(".nav-drop-btn", d);
          if (b) b.setAttribute("aria-expanded", "false");
        });
      }
      if (links && links.classList.contains("is-open") && !e.target.closest("#navLinks") && !e.target.closest("[data-menu-toggle]")) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        $$("[data-drop].is-open").forEach((d) => d.classList.remove("is-open"));
      }
    });
  }

  /* ---------------- 滚动显现 ---------------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------------- 回到顶部 ---------------- */
  function initToTop() {
    const btn = $("[data-to-top]");
    if (!btn) return;
    const onScroll = () => btn.classList.toggle("is-visible", window.scrollY > 720);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  /* ---------------- 封面：星野 + 点阵地平线 ---------------- */
  function initHero() {
    const canvas = $("#heroCanvas");
    if (!canvas) return;
    const hero = canvas.closest(".hero");
    const inner = $(".hero-inner", hero);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, DPR = 1, stars = [], raf = 0;
    let px = 0, py = 0, tx = 0, ty = 0, scrollP = 0, inView = true;
    let t0 = performance.now();
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function palette() {
      const light = currentTheme() === "light";
      return light ? {
        star: "74, 96, 176", starGlow: "92, 122, 232",
        dot: "48, 82, 224", dotBright: "110, 142, 255",
        rim: "58, 92, 230", orbit: "70, 100, 220", sig: "#2b4ad0",
      } : {
        star: "198, 212, 255", starGlow: "132, 158, 255",
        dot: "112, 144, 255", dotBright: "196, 212, 255",
        rim: "100, 132, 255", orbit: "120, 148, 255", sig: "#ffffff",
      };
    }

    function makeStars() {
      const n = Math.round(Math.min(250, Math.max(64, (W * H) / 7000)));
      stars = Array.from({ length: n }, () => ({
        x: Math.random(), y: Math.random() * 0.84,
        r: Math.random() < 0.86 ? Math.random() * 0.95 + 0.3 : Math.random() * 1.25 + 1.0,
        a: Math.random() * 0.46 + 0.22, ph: Math.random() * 6.28, sp: Math.random() * 0.9 + 0.35,
        big: Math.random() < 0.05,
      }));
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width));
      H = Math.max(480, Math.round(rect.height));
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      makeStars();
      if (motionQuery.matches) draw(performance.now(), true);
    }

    function draw(now, still) {
      const c = palette();
      const dark = currentTheme() !== "light";
      const time = still ? 0 : (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);

      const parX = px * 12, parY = py * 7;

      // 星点
      for (const s of stars) {
        const tw = still ? 1 : 0.62 + 0.38 * Math.sin(time * s.sp + s.ph);
        const x = s.x * W + parX * (s.r * 0.55 + 0.35);
        const y = s.y * H + parY * (s.r * 0.45 + 0.3);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = "rgb(" + c.star + ")";
        ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.2832); ctx.fill();
        if (s.big) {
          ctx.globalAlpha = (dark ? 0.15 : 0.2) * tw;
          ctx.fillStyle = "rgb(" + c.starGlow + ")";
          ctx.beginPath(); ctx.arc(x, y, s.r * 4.4, 0, 6.2832); ctx.fill();
          ctx.globalAlpha = (dark ? 0.5 : 0.42) * tw;
          ctx.strokeStyle = "rgb(" + c.star + ")";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x - s.r * 3.8, y); ctx.lineTo(x + s.r * 3.8, y);
          ctx.moveTo(x, y - s.r * 3.8); ctx.lineTo(x, y + s.r * 3.8);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // 点阵地平线：一个中心在视口下方的巨大球体，只露出顶部
      const R = Math.min(Math.max(W * 0.6, 430), H * 1.22);
      const cx = W * 0.5 + parX * 1.6;
      const rimY = H * (W < 640 ? 0.64 : 0.6) + scrollP * H * 0.07 + parY * 1.1;
      const cy = rimY + R;

      // 大气辉光
      const atm = ctx.createRadialGradient(cx, rimY, 0, cx, rimY + R * 0.08, R * 1.02);
      if (dark) {
        atm.addColorStop(0, "rgba(92, 126, 255, 0.34)");
        atm.addColorStop(0.3, "rgba(54, 88, 232, 0.15)");
        atm.addColorStop(0.62, "rgba(26, 44, 138, 0.06)");
        atm.addColorStop(1, "rgba(9, 10, 14, 0)");
      } else {
        atm.addColorStop(0, "rgba(92, 122, 252, 0.2)");
        atm.addColorStop(0.32, "rgba(132, 162, 255, 0.12)");
        atm.addColorStop(0.66, "rgba(182, 202, 255, 0.045)");
        atm.addColorStop(1, "rgba(250, 250, 249, 0)");
      }
      ctx.fillStyle = atm;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // 球面点阵（纬度圆 + 经度）
      const yaw = 0.35 + px * 0.16 + (still ? 0 : Math.sin(time * 0.07) * 0.025);
      const maxY = Math.min(1, (cy + 30 - 0) / R) ; // 不做筛选，直接按屏幕裁剪
      ctx.save();
      for (let latDeg = 34; latDeg <= 90; latDeg += 2.15) {
        const lat = (latDeg * Math.PI) / 180;
        const cosL = Math.cos(lat), sinL = Math.sin(lat);
        const count = Math.max(10, Math.round(104 * cosL));
        const rim = Math.pow(1 - sinL, 1.15);
        for (let k = 0; k < count; k++) {
          const lon = (k / count) * Math.PI * 2 + yaw;
          const Z = cosL * Math.cos(lon);
          const X = cosL * Math.sin(lon);
          if (Z < -0.1) continue;
          const x = cx + R * X;
          const y = cy - R * sinL;
          if (y > H + 14) continue;
          const front = Math.max(0, (Z + 0.1) / 1.1);
          const twinkle = still ? 1 : 0.86 + 0.14 * Math.sin(time * 0.8 + latDeg * 0.27 + lon * 5);
          const alpha = (0.14 + 0.86 * rim) * (0.4 + 0.6 * front) * twinkle;
          if (alpha < 0.025) continue;
          const rad = 0.68 + 1.15 * rim * (0.72 + 0.28 * front);
          ctx.globalAlpha = Math.min(1, alpha);
          ctx.fillStyle = rim > 0.52 ? "rgb(" + c.dotBright + ")" : "rgb(" + c.dot + ")";
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // 地平线辉光弧
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(" + c.rim + "," + (dark ? 0.82 : 0.72) + ")";
      ctx.shadowColor = "rgba(" + c.rim + ", 0.95)";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(" + c.dotBright + "," + (dark ? 0.85 : 0.75) + ")";
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.28, Math.PI * 1.72);
      ctx.stroke();
      ctx.restore();

      // 轨道弧线
      ctx.save();
      ctx.strokeStyle = "rgba(" + c.orbit + "," + (dark ? 0.22 : 0.2) + ")";
      ctx.lineWidth = 1;
      const orbits = [
        { rx: R * 1.38, ry: R * 0.98, rot: -0.16, a0: Math.PI * 1.1, a1: Math.PI * 1.86 },
        { rx: R * 1.72, ry: R * 1.28, rot: -0.09, a0: Math.PI * 1.14, a1: Math.PI * 1.8 },
      ];
      orbits.forEach((o) => {
        ctx.beginPath();
        ctx.ellipse(cx, rimY + R * 0.5, o.rx, o.ry, o.rot, o.a0, o.a1);
        ctx.stroke();
      });
      ctx.restore();

      // 轨道上的信号点
      const sigs = [
        { x: cx - R * 0.56, y: rimY + R * 0.22, r: 3.2, ph: 0.4 },
        { x: cx + R * 0.74, y: rimY + R * 0.13, r: 2.4, ph: 2.1 },
      ];
      sigs.forEach((s) => {
        const pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(time * 1.5 + s.ph);
        ctx.globalAlpha = 0.2 * pulse;
        ctx.fillStyle = "rgb(" + c.starGlow + ")";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 5, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = c.sig;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      draw(now, false);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !motionQuery.matches && inView && !document.hidden) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    function syncScroll() {
      const rect = hero.getBoundingClientRect();
      const span = Math.max(rect.height * 0.9, 1);
      scrollP = Math.max(0, Math.min(1.2, -rect.top / span));
      if (!motionQuery.matches && inner) {
        inner.style.setProperty("--hero-shift", (scrollP * 70).toFixed(1));
        inner.style.setProperty("--hero-opacity", Math.max(0.15, 1 - scrollP * 1.05).toFixed(3));
      }
    }

    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; });

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", () => { resize(); syncScroll(); }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
    window.addEventListener("sp:theme", () => { if (motionQuery.matches) draw(performance.now(), true); });
    motionQuery.addEventListener("change", () => {
      if (motionQuery.matches) { stop(); draw(performance.now(), true); } else { t0 = performance.now(); start(); }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) start(); else stop();
      }, { threshold: 0.02 }).observe(hero);
    }

    resize();
    syncScroll();
    if (motionQuery.matches) draw(performance.now(), true); else start();
  }

  /* ---------------- 动效页：速度演示 ---------------- */
  function initMotion() {
    const demo = $("#motionDemo");
    if (!demo) return;
    const races = $$(".race", demo);
    function reset() {
      races.forEach((r) => { r.classList.remove("go"); r.style.transitionDuration = "0ms"; });
      void demo.offsetWidth;
    }
    function play() {
      reset();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          races.forEach((r) => {
            r.style.transitionDuration = (r.dataset.ms || "300") + "ms";
            r.classList.add("go");
          });
        });
      });
    }
    reset();
    if (!reduceMotion) {
      let played = false;
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting && !played) { played = true; play(); io.disconnect(); }
        }, { threshold: 0.35 });
        io.observe(demo);
      } else play();
    }
    const btn = $("#motionReplay");
    if (btn) btn.addEventListener("click", play);
  }

  /* ---------------- 精选二十屏 ---------------- */
  function initPicks() {
    const deck = $("#deck");
    if (!deck) return;
    docEl.classList.add("is-picks");

    const slides = $$(".slide", deck);
    const picks = slides.filter((s) => s.dataset.id);
    const total = picks.length;
    const nowEl = $("#deckNow");
    const titleEl = $("#deckTitle");
    const railBtns = $$("#deckRail button");
    const dialog = $("#indexDialog");
    const idxSearch = $("#idxSearch");
    const idxCards = $$(".idx-card", dialog);
    const idxEmpty = $("#idxEmpty");
    let current = 0;

    function setCurrent(i) {
      i = Math.max(0, Math.min(total, i));
      if (i === current && nowEl && nowEl.dataset.ready) return;
      current = i;
      if (nowEl) { nowEl.dataset.ready = "1"; nowEl.textContent = String(Math.min(i + 1, total)).padStart(2, "0"); }
      if (titleEl) {
        titleEl.textContent = i < total ? (picks[i].querySelector(".slide-title") || {}).textContent || "" : "看完了 · 还有 " + (window.SPEC_PICKS ? window.SPEC_PICKS.meta.total - total : 594) + " 份在索引里";
      }
      railBtns.forEach((b, k) => b.classList.toggle("is-current", k === Math.min(i, total - 1)));
      picks.forEach((p, k) => p.classList.toggle("is-near", k === i));
    }

    function goTo(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const idx = picks.indexOf(el);
      setCurrent(idx >= 0 ? idx : total);
      window.scrollTo({ top: el.offsetTop, behavior: "auto" });
      if (window.history && history.replaceState) history.replaceState(null, "", "#" + id);
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const mid = window.innerHeight * 0.5;
        let found = total;
        for (let i = 0; i < picks.length; i++) {
          const r = picks[i].getBoundingClientRect();
          if (r.top <= mid && r.bottom > mid) { found = i; break; }
          if (r.top > mid) { found = i === 0 ? 0 : found; break; }
        }
        setCurrent(found);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    railBtns.forEach((b) => b.addEventListener("click", () => goTo(b.dataset.goto)));

    function openIndex() {
      if (!dialog || typeof dialog.showModal !== "function") return;
      dialog.showModal();
      if (idxSearch) { idxSearch.value = ""; filterIndex(""); setTimeout(() => idxSearch.focus(), 30); }
    }
    function closeIndex() { if (dialog && dialog.open) dialog.close(); }
    $$("[data-open-index]").forEach((b) => b.addEventListener("click", openIndex));
    const closeBtn = $("#idxClose");
    if (closeBtn) closeBtn.addEventListener("click", closeIndex);
    if (dialog) {
      dialog.addEventListener("click", (e) => { if (e.target === dialog) closeIndex(); });
      idxCards.forEach((c) => c.addEventListener("click", () => { goTo(c.dataset.goto); closeIndex(); }));
    }
    function filterIndex(q) {
      q = q.trim().toLowerCase();
      let visible = 0;
      idxCards.forEach((c) => {
        const hit = !q || (c.dataset.q || "").indexOf(q) >= 0;
        c.hidden = !hit;
        if (hit) visible++;
      });
      if (idxEmpty) idxEmpty.hidden = visible !== 0;
    }
    if (idxSearch) idxSearch.addEventListener("input", () => filterIndex(idxSearch.value));

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
      if (dialog && dialog.open) {
        if (e.key === "Escape") closeIndex();
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === "ArrowDown" || k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey)) {
        e.preventDefault(); goToSlide(current + 1);
      } else if (k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey)) {
        e.preventDefault(); goToSlide(current - 1);
      } else if (k === "Home") {
        e.preventDefault(); goToSlide(0);
      } else if (k === "End") {
        e.preventDefault(); goToSlide(total);
      } else if (k === "i" || k === "I") {
        e.preventDefault(); openIndex();
      }
    });
    function goToSlide(i) {
      i = Math.max(0, Math.min(total, i));
      const el = i < total ? picks[i] : $("#s-end");
      if (!el) return;
      setCurrent(i);
      window.scrollTo({ top: el.offsetTop, behavior: "auto" });
      if (history.replaceState) history.replaceState(null, "", "#" + el.id);
    }

    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target && slides.indexOf(target) >= 0) {
        window.scrollTo({ top: target.offsetTop, behavior: "auto" });
      }
    }
  }

  /* ---------------- 全部规范 · 搜索索引 ---------------- */
  function initCatalog() {
    const grid = $("#catGrid");
    const data = window.SPEC_PICKS;
    if (!grid || !data || !Array.isArray(data.catalog)) return;
    const all = data.catalog;
    const state = { q: "", region: "全部", tier: "全部", sort: "score", limit: 48 };
    const input = $("#catSearch");
    const clearBtn = $("#catClear");
    const countEl = $("#catCount");
    const emptyEl = $("#catEmpty");
    const moreBtn = $("#catMore");
    const sortSel = $("#catSort");
    const resetBtn = $("#catReset");
    const PAGE = 48;

    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    function hash(str) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
    function sortScore(e) { return e.s == null ? -1 : e.s; }

    function filtered() {
      const q = state.q.trim().toLowerCase();
      const list = all.filter((e) => {
        if (state.region !== "全部" && e.r !== state.region) return false;
        if (state.tier !== "全部" && e.tr !== state.tier) return false;
        if (!q) return true;
        const hay = (e.i + " " + e.t + " " + e.o + " " + e.k + " " + e.p.join(" ") + " " + e.cv + " " + e.tr).toLowerCase();
        return hay.indexOf(q) >= 0;
      });
      if (state.sort === "score") list.sort((a, b) => sortScore(b) - sortScore(a) || a.i.localeCompare(b.i));
      else if (state.sort === "id") list.sort((a, b) => a.i.localeCompare(b.i));
      else list.sort((a, b) => a.t.localeCompare(b.t, "zh-Hans-CN"));
      return list;
    }

    function cardHtml(e) {
      const hue = hash(e.i) % 360;
      const mono = (e.t.replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, "").slice(0, 2) || e.i.slice(-2)).toUpperCase();
      const thumb = e.has
        ? '<img src="assets/shots/' + esc(e.i) + '.webp" alt="" loading="lazy" decoding="async" width="420" height="263">'
        : '<span class="cat-mono" style="background:linear-gradient(135deg,hsl(' + hue + ' 62% 40%),hsl(' + ((hue + 44) % 360) + ' 68% 56%))">' + esc(mono) + "</span>";
      const tierCls = e.tr === "深度" ? "badge-deep" : e.tr === "CSS级" ? "badge-css" : "badge-auto";
      const pal = (e.p || []).slice(0, 4).map((c) => '<i style="background:' + esc(c) + '"></i>').join("");
      return '<a class="cat-card" href="' + esc(e.a) + '" target="_blank" rel="noopener">' +
        '<span class="cat-thumb">' + thumb +
          '<span class="cat-badges"><em class="badge badge-region">' + esc(e.r) + '</em><em class="badge ' + tierCls + '">' + esc(e.tr) + '</em></span>' +
          (e.s != null ? '<span class="cat-score">★ ' + esc(String(e.s)) + "</span>" : "") +
        "</span>" +
        '<span class="cat-body">' +
          '<span class="cat-id">' + esc(e.i) + "</span>" +
          "<b>" + esc(e.t) + "</b>" +
          '<span class="cat-org">' + esc(e.o || "—") + (e.k ? " · " + esc(e.k) : "") + "</span>" +
          '<span class="cat-foot"><span class="cat-pal">' + pal + '</span><span class="cat-go">完整规范 ↗</span></span>' +
        "</span></a>";
    }

    function render() {
      const list = filtered();
      const shown = list.slice(0, state.limit);
      grid.innerHTML = shown.map(cardHtml).join("");
      if (countEl) {
        countEl.textContent = "显示 " + shown.length + " / " + list.length + " 份" + (list.length !== all.length ? " · 共 " + all.length : "");
      }
      if (emptyEl) emptyEl.hidden = list.length !== 0;
      if (moreBtn) {
        moreBtn.hidden = list.length <= state.limit;
        moreBtn.textContent = "加载更多（还有 " + Math.max(0, list.length - state.limit) + " 份）";
      }
      if (clearBtn) clearBtn.hidden = !input.value;
    }

    let timer = 0;
    if (input) {
      input.addEventListener("input", () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { state.q = input.value; state.limit = PAGE; render(); }, 70);
      });
    }
    if (clearBtn) clearBtn.addEventListener("click", () => { if (input) { input.value = ""; state.q = ""; state.limit = PAGE; render(); input.focus(); } });
    if (sortSel) sortSel.addEventListener("change", () => { state.sort = sortSel.value; state.limit = PAGE; render(); });
    if (moreBtn) moreBtn.addEventListener("click", () => { state.limit += PAGE; render(); });
    if (resetBtn) resetBtn.addEventListener("click", () => {
      state.q = ""; state.region = "全部"; state.tier = "全部"; state.limit = PAGE;
      if (input) input.value = "";
      $$(".seg", document).forEach((seg) => $$("button", seg).forEach((b, i) => b.classList.toggle("on", i === 0)));
      render();
    });
    $$(".seg").forEach((seg) => {
      const key = seg.dataset.filter;
      if (!key) return;
      $$("button", seg).forEach((btn) => {
        btn.addEventListener("click", () => {
          $$("button", seg).forEach((b) => b.classList.remove("on"));
          btn.classList.add("on");
          state[key] = btn.dataset.v || "全部";
          state.limit = PAGE;
          render();
        });
      });
    });
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        if (input) { input.focus(); input.select(); }
      } else if (e.key === "Escape" && typing && input && document.activeElement === input && input.value) {
        input.value = ""; state.q = ""; state.limit = PAGE; render();
      }
    });

    // 支持 ?q= 深链
    try {
      const q = new URLSearchParams(location.search).get("q");
      if (q && input) { input.value = q; state.q = q; }
    } catch (e) {}
    render();
  }

  function boot() {
    initNav();
    initReveal();
    initToTop();
    initHero();
    initMotion();
    initPicks();
    initCatalog();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
