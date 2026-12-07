/* Shared helpers: data loading, image paths, escaping, UI effects */
(function () {
  const LIVE_ORIGIN = "https://j0rdin.github.io/";
  const onLiveHost = /github\.io$/.test(location.hostname);

  // Base path of the site (works from /, /admin/ etc.)
  const scriptEl = document.currentScript;
  const base = scriptEl ? scriptEl.src.replace(/assets\/js\/core\.js.*$/, "") : "./";

  const J = (window.J = {});
  J.base = base;
  J._t0 = performance.now();

  /** Resolve an image path stored in site.js */
  J.img = function (p) {
    if (!p) return "";
    if (/^(https?:|data:|blob:)/.test(p)) return p;
    // On local preview the images live on the deployed site
    return (onLiveHost ? base : LIVE_ORIGIN) + p.replace(/^\.?\//, "");
  };

  /** Resolve a video path (videos are served from this site, also in local preview) */
  J.media = function (p) {
    if (!p) return "";
    if (/^(https?:|data:|blob:)/.test(p)) return p;
    return base + p.replace(/^\.?\//, "").split("/").map(encodeURIComponent).join("/");
  };

  /* ---------- Text scramble on hover ---------- */
  J.scramble = function (root = document) {
    if (J.reduced) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>";
    root.querySelectorAll("[data-scramble]").forEach((el) => {
      const label = el.querySelector(".scr") || el;
      const text = label.textContent;
      let raf;
      const run = () => {
        cancelAnimationFrame(raf);
        if (!el.style.minWidth) el.style.minWidth = el.getBoundingClientRect().width + "px"; // no layout jitter
        let f = 0;
        const total = text.length * 2 + 6;
        const tick = () => {
          label.textContent = text.split("").map((ch, i) => (ch === " " || f / 2 > i ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join("");
          if (f++ < total) raf = requestAnimationFrame(tick); else label.textContent = text;
        };
        tick();
      };
      el.addEventListener("pointerenter", run);
      el.addEventListener("focus", run);
    });
  };

  J.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  };

  J.paras = (s) => String(s || "").split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${J.esc(p).replace(/\n/g, "<br>")}</p>`).join("");

  /** Load data/site.js (a <script>, so it also works when a page is opened straight from disk) */
  J.load = async function () {
    if (!window.SITE_DATA) {
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = base + "data/site.js?v=" + Date.now();
        s.onload = resolve;
        s.onerror = () => reject(new Error("Could not load data/site.js"));
        document.head.appendChild(s);
      });
    }
    const data = JSON.parse(JSON.stringify(window.SITE_DATA));
    if (data.settings && data.settings.accent) document.documentElement.style.setProperty("--accent", data.settings.accent);
    return data;
  };

  J.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  J.fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  J.icon = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  };

  /* ---------- Toast ---------- */
  J.toast = function (msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
  };

  /* ---------- Split text into words for reveal ---------- */
  J.split = function (el) {
    const html = el.innerHTML;
    // keep <em> wrappers: split text nodes only
    const tmp = document.createElement("div"); tmp.innerHTML = html;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(tmp);
    el.innerHTML = tmp.innerHTML; el.classList.add("split");
  };

  /* ---------- Reveal on scroll ---------- */
  J.observe = function (root = document) {
    const els = root.querySelectorAll(".reveal:not(.in), .split:not(.in)");
    if (!("IntersectionObserver" in window) || J.reduced) { els.forEach((e) => e.classList.add("in")); return; }
    const io = J._io || (J._io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); J._io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }));
    els.forEach((e) => io.observe(e));
  };

  /* ---------- Custom cursor ---------- */
  J.cursor = function () {
    if (!J.fine || J.reduced) return;
    const ring = document.createElement("div"); ring.className = "cursor";
    const dot = document.createElement("div"); dot.className = "cursor-dot";
    document.body.append(ring, dot);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
    (function loop() { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button, input, textarea");
      ring.classList.toggle("view", !!(t && t.dataset.cursor === "view"));
      ring.classList.toggle("hover", !!t && !(t.dataset.cursor === "view"));
    });
    document.addEventListener("pointerleave", () => { ring.style.opacity = 0; dot.style.opacity = 0; });
    document.addEventListener("pointerenter", () => { ring.style.opacity = 1; dot.style.opacity = 1; });
  };

  /* ---------- Magnetic buttons ---------- */
  J.magnetic = function (root = document) {
    if (!J.fine || J.reduced) return;
    root.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  };

  /* ---------- 3D tilt + spotlight ---------- */
  J.tilt = function (el, max = 6) {
    if (!J.fine || J.reduced) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
      el.style.setProperty("--mx", px * 100 + "%"); el.style.setProperty("--my", py * 100 + "%");
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  };

  /* ---------- Header: hide on scroll down, progress bar ---------- */
  J.chrome = function () {
    const header = document.querySelector(".header");
    const bar = document.querySelector(".progress");
    let last = 0, ticking = false;
    const update = () => {
      const y = scrollY;
      if (header) {
        header.classList.toggle("scrolled", y > 20);
        const menuOpen = document.body.classList.contains("menu-open");
        header.classList.toggle("hidden", !menuOpen && y > 300 && y > last);
      }
      if (bar) { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`; }
      last = y; ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();

    J.scramble();
    const toggle = document.querySelector(".menu-toggle");
    if (toggle) {
      const set = (open) => { document.body.classList.toggle("menu-open", open); toggle.setAttribute("aria-expanded", open); };
      toggle.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
      document.querySelectorAll(".mobile-menu a").forEach((a) => a.addEventListener("click", () => set(false)));
      addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    }
  };

  /* ---------- Loader ---------- */
  J.finishLoading = function () {
    const loader = document.querySelector(".loader");
    const bar = loader && loader.querySelector(".loader-bar i");
    if (bar) bar.style.width = "100%";
    if (J._loaded) return; J._loaded = true;
    // let the logo finish filling (~1.5s) before revealing the page
    const wait = loader && !J.reduced ? Math.max(350, 1650 - (performance.now() - J._t0)) : 0;
    setTimeout(() => {
      if (loader) loader.classList.add("done");
      document.body.classList.add("is-ready");
    }, wait);
  };
})();
