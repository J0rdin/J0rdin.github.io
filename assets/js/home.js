(async function () {
  const { esc, img, icon } = J;
  const $ = (s) => document.querySelector(s);
  let data;
  try { data = await J.load(); } catch (e) { console.error(e); J.finishLoading(); return; }
  const p = data.profile;
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Simple bindings ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const v = p[el.dataset.bind]; if (v != null && v !== "") el.textContent = v;
  });
  document.querySelectorAll('[data-bind-href="mailto"]').forEach((el) => (el.href = "mailto:" + p.email));

  /* ---------- Hero ---------- */
  const words = (p.headline || "").trim().split(/\s+/);
  $("#hero-title").innerHTML = words.map((w, i) => {
    const inner = i === words.length - 1 && words.length > 1 ? `<em>${esc(w)}</em>` : esc(w);
    return `<span class="line" style="display:inline-block"><span class="word" style="transition-delay:${0.08 * i + 0.1}s">${inner}</span></span>`;
  }).join(" ");
  const heroImg = $("#hero-img");
  heroImg.src = img(p.heroImage);
  heroImg.alt = p.heroCaption || p.name;
  J.tilt($("#hero-card"), 10);

  /* ---------- Marquee ---------- */
  const mItems = [...data.skills.map((s) => s.title), ...data.tools];
  const group = `<div class="marquee-group">${mItems.map((t) => `<span>${esc(t)}</span><b>✳</b>`).join("")}</div>`;
  $("#marquee").innerHTML = group + group;

  /* ---------- About ---------- */
  $("#about-title").innerHTML = esc(p.aboutTitle || "").replace(/(\S+)$/, "<em>$1</em>");
  $("#about-text").innerHTML = J.paras(p.about) + (p.resume ? `<a class="btn btn-ghost" href="${esc(img(p.resume))}" target="_blank" rel="noopener" data-magnetic>Download résumé ${icon.arrow}</a>` : "");
  // "auto" counts the visible projects, so the number never goes stale
  const shown = String(data.projects.filter((x) => !x.hidden).length).padStart(2, "0");
  const statValue = (v) => (String(v).trim().toLowerCase() === "auto" ? shown : v);
  $("#stats").innerHTML = data.stats.map((s, i) => `<div class="stat reveal" style="--d:${i * 0.08}s"><b data-count="${esc(statValue(s.value))}">${esc(statValue(s.value))}</b><span>${esc(s.label)}</span></div>`).join("");

  /* ---------- Work ---------- */
  const projects = data.projects.filter((x) => !x.hidden);
  const cats = data.categories.filter((c) => projects.some((x) => x.category === c.id));
  $("#filters").innerHTML =
    `<button class="filter active" data-filter="all" role="tab" aria-selected="true">All<sup>${projects.length}</sup></button>` +
    cats.map((c) => `<button class="filter" data-filter="${esc(c.id)}" role="tab" aria-selected="false">${esc(c.label)}<sup>${projects.filter((x) => x.category === c.id).length}</sup></button>`).join("");

  const grid = $("#work-grid");
  const catLabel = (id) => (data.categories.find((c) => c.id === id) || {}).label || "";
  const layout = (list) => {
    // featured items lead with large cards
    let bigCount = 0;
    return list.map((x, i) => {
      const big = x.featured && bigCount < 2 && (bigCount++, true);
      return `<a class="card reveal${big ? " big" : ""}" href="project.html?id=${encodeURIComponent(x.id)}" data-cat="${esc(x.category)}" data-cursor="view" style="--d:${(i % 3) * 0.08}s">
        <span class="card-num mono">${String(i + 1).padStart(2, "0")}</span>
        <div class="card-media"><img src="${esc(img(x.cover))}" alt="${esc(x.title)}" loading="lazy" decoding="async"></div>
        <div class="card-body">
          <div><span class="mono muted">${esc(x.type || catLabel(x.category))}</span><h3>${esc(x.title)}</h3></div>
          <span class="card-arrow" aria-hidden="true">${icon.arrow}</span>
        </div>
      </a>`;
    }).join("");
  };
  const ordered = [...projects.filter((x) => x.featured), ...projects.filter((x) => !x.featured)];
  const renderGrid = (filter) => {
    const list = filter === "all" ? ordered : projects.filter((x) => x.category === filter);
    grid.innerHTML = list.length ? layout(list) : `<div class="empty">No projects in this category yet.</div>`;
    grid.querySelectorAll(".card").forEach((c) => J.tilt(c, 5));
    J.observe(grid);
  };
  renderGrid("all");

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter"); if (!b || b.classList.contains("active")) return;
    document.querySelectorAll(".filter").forEach((f) => { f.classList.toggle("active", f === b); f.setAttribute("aria-selected", f === b); });
    grid.querySelectorAll(".card").forEach((c) => c.classList.add("fade"));
    setTimeout(() => renderGrid(b.dataset.filter), J.reduced ? 0 : 280);
  });

  /* ---------- Expertise ---------- */
  $("#skills").innerHTML = data.skills.map((s, i) => `<div class="skill reveal"><span class="mono">${String(i + 1).padStart(2, "0")}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("");
  $("#tools").innerHTML = data.tools.map((t) => `<span class="chip">${esc(t)}</span>`).join("");
  playground();

  /* ---------- Motion reel ---------- */
  const anims = (data.animations || []).filter((a) => !a.hidden);
  if (!anims.length) $("#motion").remove();
  else {
    $("#reel").innerHTML = anims.slice(0, 4).map((a, i) => `
      <a class="reel-tile reveal" href="animation.html#${encodeURIComponent(a.id)}" style="--d:${i * 0.08}s" data-cursor="view">
        <video muted loop playsinline preload="metadata" ${a.poster ? `poster="${esc(img(a.poster))}"` : ""} src="${esc(J.media(a.src))}#t=0.1"></video>
        <span class="reel-info"><span class="mono">${String(i + 1).padStart(2, "0")} · ${esc(a.category || "")}</span><b>${esc(a.title)}</b></span>
        <span class="reel-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
      </a>`).join("");
    if (!J.reduced) {
      const vio = new IntersectionObserver((ents) => ents.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
      }), { threshold: 0.55 });
      document.querySelectorAll("#reel video").forEach((v) => vio.observe(v));
    }
  }

  /* ---------- Toolkit physics playground (drag & throw) ---------- */
  function playground() {
    const box = $("#playground");
    if (!box || J.reduced) return;
    const start = () => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js";
      s.onload = () => { try { initPhysics(box); } catch (e) { console.warn(e); } };
      document.head.appendChild(s);
    };
    const io = new IntersectionObserver((ents) => { if (ents[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: "200px" });
    io.observe(box);
  }

  function initPhysics(box) {
    const { Engine, Bodies, Composite, Body, Constraint, Vector } = window.Matter;
    const chips = [...box.querySelectorAll(".chip")];
    const engine = Engine.create({ gravity: { y: 1.1 } });
    let W = 0, H = 0, walls = [], items = [], visible = true;
    box.classList.add("physics");
    $("#play-reset").hidden = false;

    const build = () => {
      W = box.clientWidth; H = box.clientHeight;
      Composite.clear(engine.world, false);
      const t = 200;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }),
        Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true }),
        Bodies.rectangle(W / 2, -H * 1.5 - t / 2, W * 3, t, { isStatic: true }),
      ];
      items = chips.map((el, i) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        const b = Bodies.rectangle(30 + w / 2 + Math.random() * Math.max(1, W - w - 60), -60 - i * 70, w, h, {
          chamfer: { radius: h / 2 - 1 }, restitution: 0.45, friction: 0.08, frictionAir: 0.012, density: 0.002,
        });
        Body.setAngle(b, (Math.random() - 0.5) * 0.8);
        return { el, b, w, h };
      });
      Composite.add(engine.world, [...walls, ...items.map((x) => x.b)]);
    };
    build();

    // pointer dragging (only on chips, so the page still scrolls on touch)
    let drag = null;
    const local = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    items.forEach((it) => it.el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const p = local(e);
      const item = items.find((x) => x.el === e.currentTarget);
      const offset = Vector.rotate(Vector.sub(p, item.b.position), -item.b.angle);
      drag = { item, c: Constraint.create({ pointA: p, bodyB: item.b, pointB: offset, stiffness: 0.2, damping: 0.1, length: 0 }) };
      Composite.add(engine.world, drag.c);
      try { item.el.setPointerCapture(e.pointerId); } catch {}
      item.el.classList.add("grab");
    }));
    box.addEventListener("pointermove", (e) => { if (drag) drag.c.pointA = local(e); });
    const release = () => { if (!drag) return; Composite.remove(engine.world, drag.c); drag.item.el.classList.remove("grab"); drag = null; };
    box.addEventListener("pointerup", release);
    box.addEventListener("pointercancel", release);

    $("#play-reset").addEventListener("click", () => items.forEach(({ b }) => {
      Body.setVelocity(b, { x: (Math.random() - 0.5) * 22, y: -12 - Math.random() * 14 });
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
    }));

    let rw;
    addEventListener("resize", () => { clearTimeout(rw); rw = setTimeout(() => { if (box.clientWidth !== W) build(); }, 200); });
    new IntersectionObserver((en) => (visible = en[0].isIntersecting)).observe(box);

    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(32, now - last); last = now;
      if (!visible) return;
      Engine.update(engine, dt);
      for (const { el, b, w, h } of items) {
        el.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      }
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Journey ---------- */
  const entry = (e) => `<article class="entry reveal"><span class="mono">${esc(e.period)}</span><h4>${esc(e.title)}</h4><div class="place">${esc(e.place)}</div>${e.text ? `<p>${esc(e.text)}</p>` : ""}</article>`;
  $("#experience").innerHTML = data.experience.map(entry).join("") || `<p class="muted">Coming soon.</p>`;
  $("#education").innerHTML = data.education.map(entry).join("");

  /* ---------- Contact ---------- */
  $("#socials").innerHTML = (p.socials || []).map((s) => `<a class="btn btn-ghost btn-sm" href="${esc(s.url)}" target="_blank" rel="noopener" data-magnetic>${esc(s.label)} ${icon.arrow}</a>`).join("");
  $("#email-btn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(p.email); J.toast("Email copied to clipboard"); }
    catch { location.href = "mailto:" + p.email; }
  });
  $("#contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, status = $("#form-status");
    const name = f.name.value.trim(), email = f.email.value.trim(), message = f.message.value.trim();
    const endpoint = data.settings && data.settings.formEndpoint;
    if (endpoint) {
      status.textContent = "Sending…";
      try {
        const r = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message }) });
        if (!r.ok) throw 0;
        f.reset(); status.textContent = "Thanks! I'll get back to you soon.";
      } catch { status.textContent = "Couldn't send — please email me directly."; }
    } else {
      const body = `${message}\n\n— ${name} (${email})`;
      location.href = `mailto:${p.email}?subject=${encodeURIComponent("Portfolio enquiry from " + name)}&body=${encodeURIComponent(body)}`;
      status.textContent = "Opening your email app…";
    }
  });

  /* ---------- Split headings, observers, effects ---------- */
  document.querySelectorAll("[data-split]").forEach(J.split);
  J.observe();
  J.chrome();
  J.cursor();
  J.magnetic();

  // stat counters
  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return; cio.unobserve(en.target);
    const el = en.target, raw = el.dataset.count, m = raw.match(/^(\d+)(.*)$/);
    if (!m || J.reduced || +m[1] >= 1000) return;
    const end = +m[1], pad = m[1].length, t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = String(v).padStart(pad, "0") + m[2]; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));

  // active nav link
  const links = [...document.querySelectorAll(".nav a")];
  const sio = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => sio.observe(s));

  heroCanvas();
  if (heroImg.complete) J.finishLoading(); else { heroImg.onload = heroImg.onerror = J.finishLoading; setTimeout(J.finishLoading, 2500); }

  /* ---------- Hero interactive dot field ---------- */
  function heroCanvas() {
    const cvs = $(".hero-canvas"); if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#f4b000";
    let w, h, dpr, pts = [], visible = true, mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const gap = () => (innerWidth < 700 ? 30 : 36);
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cvs.clientWidth; h = cvs.clientHeight;
      cvs.width = w * dpr; cvs.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = []; const g = gap();
      for (let y = g / 2; y < h; y += g) for (let x = g / 2; x < w; x += g) pts.push({ x, y, ox: x, oy: y });
    };
    resize(); addEventListener("resize", resize);
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => { const r = cvs.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = -9999; });
    new IntersectionObserver((en) => (visible = en[0].isIntersecting)).observe(hero);
    let t = 0;
    const frame = () => {
      if (!J.reduced) requestAnimationFrame(frame);
      if (!visible) return;
      t += 0.012;
      mouse.x += (mouse.tx - mouse.x) * 0.12; mouse.y += (mouse.ty - mouse.y) * 0.12;
      if (mouse.tx < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      ctx.clearRect(0, 0, w, h);
      const R = innerWidth < 700 ? 120 : 180;
      for (const p of pts) {
        // idle wave
        const wave = Math.sin(p.ox * 0.012 + t * 2) * Math.cos(p.oy * 0.014 + t) * 3;
        let tx = p.ox, ty = p.oy + wave;
        const dx = p.ox - mouse.x, dy = p.oy - mouse.y, d = Math.hypot(dx, dy);
        let k = 0;
        if (d < R) { k = 1 - d / R; const f = k * k * 28; tx += (dx / (d || 1)) * f; ty += (dy / (d || 1)) * f; }
        p.x += (tx - p.x) * 0.15; p.y += (ty - p.y) * 0.15;
        const fade = Math.min(1, p.oy / h + 0.15) * (1 - p.oy / h * 0.6);
        ctx.globalAlpha = (0.16 + k * 0.8) * fade;
        ctx.fillStyle = k > 0.05 ? accent : "#ffffff";
        const s = 1.1 + k * 1.8;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
    };
    if (J.reduced) { addEventListener("resize", () => { resize(); frame(); }); }
    frame();
  }
})();
