(async function () {
  const { esc, img, icon } = J;
  const $ = (s) => document.querySelector(s);
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));
  let data;
  try { data = await J.load(); } catch (e) { console.error(e); return; }
  const p = data.profile;
  document.querySelectorAll("[data-bind]").forEach((el) => { const v = p[el.dataset.bind]; if (v) el.textContent = v; });

  const list = data.projects.filter((x) => !x.hidden);
  const id = new URLSearchParams(location.search).get("id");
  const idx = Math.max(0, list.findIndex((x) => x.id === id));
  const pr = list[idx];
  if (!pr) { $("#p-title").textContent = "Project not found"; return; }

  const cat = (data.categories.find((c) => c.id === pr.category) || {}).label || "";
  document.title = `${pr.title} — ${p.name}`;
  const md = document.querySelector('meta[name="description"]'); if (md) md.content = pr.summary || pr.intro || "";

  $("#p-type").textContent = `${String(idx + 1).padStart(2, "0")} / ${pr.type || cat}`;
  $("#p-title").textContent = pr.title;
  J.split($("#p-title"));
  const meta = [
    ["Category", cat],
    ["Tools", (pr.tools || []).join(", ")],
    ["Year", pr.year],
    ["Role", pr.role || "Solo artist"],
  ].filter((m) => m[1]);
  $("#p-meta").innerHTML = meta.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  const cover = $("#p-cover"); cover.src = img(pr.cover); cover.alt = pr.title;
  $("#p-intro").textContent = pr.intro || pr.summary || "";
  $("#p-desc").innerHTML = J.paras(pr.description) +
    ((pr.links || []).length ? `<div class="p-links">${pr.links.map((l) => `<a class="btn btn-ghost btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)} ${icon.arrow}</a>`).join("")}</div>` : "");

  const gal = pr.gallery && pr.gallery.length ? pr.gallery : [{ src: pr.cover, caption: pr.title }];
  $("#gallery").innerHTML = gal.map((g, i) => `
    <figure class="reveal" data-i="${i}" data-cursor="view" style="--d:${(i % 2) * 0.08}s">
      <div class="g-media"><img src="${esc(img(g.src))}" alt="${esc(g.caption || pr.title)}" loading="lazy" decoding="async"></div>
      ${g.caption ? `<figcaption><span class="mono">${String(i + 1).padStart(2, "0")}</span>${esc(g.caption)}</figcaption>` : ""}
    </figure>`).join("");

  /* ---------- Development journey ---------- */
  const journey = (pr.journey || []).filter((s) => s.title || s.text);
  if (journey.length) {
    const sec = $("#p-journey"); sec.hidden = false;
    const shots = journey.filter((s) => s.image).map((s) => ({ src: s.image, caption: s.title }));
    let n = 0;
    sec.innerHTML = `<div class="container">
      <div class="p-media-head reveal"><div><div class="eyebrow mono">Process</div><h2>The journey</h2></div></div>
      <ol class="journey">${journey.map((s, i) => `
        <li class="reveal"><span class="mono accent">${String(i + 1).padStart(2, "0")}</span>
          <div class="j-text"><h3>${esc(s.title)}</h3>${s.outcome ? `<span class="j-tag mono">${esc(s.outcome)}</span>` : ""}${J.paras(s.text)}</div>
          ${s.image ? `<button class="j-shot" type="button" data-shot="${n++}" data-cursor="view" aria-label="Enlarge image: ${esc(s.title)}"><img src="${esc(img(s.image))}" alt="${esc(s.title)}" loading="lazy" decoding="async"></button>` : ""}
        </li>`).join("")}</ol></div>`;
    sec.addEventListener("click", (e) => { const b = e.target.closest("[data-shot]"); if (b) open(+b.dataset.shot, shots); });
  }

  /* ---------- Playable prototypes ---------- */
  const playables = (pr.playables || []).filter((v) => v.src);
  if (playables.length) {
    const sec = $("#p-play"); sec.hidden = false;
    sec.innerHTML = `<div class="container">${playables.map((v) => `
      <div class="p-media-head reveal"><div><div class="eyebrow mono">Playable</div><h2>${esc(v.title || "Prototype")}</h2></div>${v.caption ? `<p>${esc(v.caption)}</p>` : ""}</div>
      <div class="p-play reveal"><iframe src="${esc(J.media(v.src))}" title="${esc(v.title || pr.title)}" loading="lazy" allow="fullscreen; gamepad"></iframe></div>`).join("")}</div>`;
  }

  /* ---------- Videos ---------- */
  const videos = (pr.videos || []).filter((v) => v.src);
  if (videos.length) {
    const sec = $("#p-videos"); sec.hidden = false;
    sec.innerHTML = `<div class="container">${videos.map((v) => `
      <div class="p-clip"><div class="p-media-head reveal"><div><div class="eyebrow mono">Video</div><h2>${esc(v.title || "Video")}</h2></div>${v.caption ? `<p>${esc(v.caption)}</p>` : ""}</div>
      <div class="p-video reveal"><video controls playsinline preload="metadata" aria-label="${esc(v.title || pr.title)}" ${v.poster ? `poster="${esc(img(v.poster))}"` : ""} src="${esc(J.media(v.src))}"></video></div></div>`).join("")}</div>`;
    // Only one video plays at a time
    sec.addEventListener("play", (e) => sec.querySelectorAll("video").forEach((v) => v !== e.target && v.pause()), true);
  }

  /* ---------- Documents (page viewer + PDF) ---------- */
  const docs = (pr.documents || []).filter((d) => d.file || (d.pages || []).length);
  if (docs.length) {
    const sec = $("#p-docs"); sec.hidden = false;
    sec.innerHTML = `<div class="container">${docs.map((d, di) => {
      const pages = d.pages || [];
      const pdf = d.file ? `<a class="btn btn-ghost btn-sm" href="${esc(J.media(d.file))}" target="_blank" rel="noopener">Open PDF ${icon.arrow}</a>` : "";
      return `<div class="p-media-head reveal"><div><div class="eyebrow mono">Document</div><h2>${esc(d.title || "Document")}</h2></div><div>${d.caption ? `<p>${esc(d.caption)}</p>` : ""}${pdf}</div></div>
      ${pages.length ? `<div class="book reveal" data-doc="${di}" role="group" aria-label="${esc(d.title || "Document")} pages">
        <button class="book-stage" type="button" aria-label="Enlarge page" data-cursor="view"><img alt="" decoding="async"></button>
        <div class="book-bar"><button class="lb-btn" type="button" data-step="-1" aria-label="Previous page">${icon.left}</button>
          <span class="book-cap" aria-live="polite"></span>
          <button class="lb-btn" type="button" data-step="1" aria-label="Next page">${icon.right}</button></div>
        <div class="book-thumbs">${pages.map((g, i) => `<button type="button" data-page="${i}" aria-label="Page ${i + 1}${g.caption ? ": " + esc(g.caption) : ""}"><img src="${esc(img(g.src))}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>
      </div>` : ""}`;
    }).join("")}</div>`;
    sec.querySelectorAll(".book").forEach((book) => {
      const pages = docs[+book.dataset.doc].pages;
      const pic = book.querySelector(".book-stage img"), thumbs = book.querySelector(".book-thumbs");
      let at = 0;
      const go = (i) => {
        at = (i + pages.length) % pages.length;
        pic.src = img(pages[at].src); pic.alt = pages[at].caption || `Page ${at + 1}`;
        book.querySelector(".book-cap").innerHTML = `<span class="mono accent">${String(at + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}</span> ${esc(pages[at].caption || "")}`;
        thumbs.querySelectorAll("button").forEach((b, n) => { b.classList.toggle("on", n === at); b.setAttribute("aria-current", n === at); });
        const t = thumbs.children[at]; // scroll the strip only, never the page
        thumbs.scrollTo({ left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: J.reduced ? "auto" : "smooth" });
      };
      book.addEventListener("click", (e) => {
        const step = e.target.closest("[data-step]"), page = e.target.closest("[data-page]");
        if (step) go(at + +step.dataset.step);
        else if (page) go(+page.dataset.page);
        else if (e.target.closest(".book-stage")) open(at, pages, go);
      });
      book.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(at - 1); else if (e.key === "ArrowRight") go(at + 1); });
      // Portrait pages (A4) get a taller viewer
      pic.addEventListener("load", () => book.classList.toggle("tall", pic.naturalHeight > pic.naturalWidth));
      go(0);
    });
  }

  const next = list[(idx + 1) % list.length];
  $("#next").href = "project.html?id=" + encodeURIComponent(next.id);
  $("#next-title").textContent = next.title;
  $("#next-thumb img").src = img(next.cover);
  if (J.fine) {
    const th = $("#next-thumb");
    $("#next").addEventListener("pointermove", (e) => { th.style.left = e.clientX + "px"; th.style.top = e.clientY + "px"; });
  }

  // cover parallax
  if (!J.reduced) {
    const wrap = $(".p-cover");
    const par = () => { const r = wrap.getBoundingClientRect(); const k = (r.top + r.height) / (innerHeight + r.height); cover.style.transform = `translateY(${(k - 1) * 16}%)`; };
    addEventListener("scroll", () => requestAnimationFrame(par), { passive: true }); par();
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("#lb-img");
  $("#lb-close").innerHTML = icon.close; $("#lb-prev").innerHTML = icon.left; $("#lb-next").innerHTML = icon.right;
  let cur = 0, lastFocus, items = gal, onShow = null;
  const show = (i) => {
    cur = (i + items.length) % items.length;
    const item = items[cur];
    lbImg.style.opacity = 0;
    const src = img(item.src);
    const pre = new Image(); pre.onload = pre.onerror = () => { if (items[cur] !== item) return; lbImg.src = src; lbImg.alt = item.caption || pr.title; lbImg.style.opacity = 1; }; pre.src = src;
    $("#lb-count").textContent = `${String(cur + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    $("#lb-cap").textContent = item.caption || "";
    if (onShow) onShow(cur);
  };
  const open = (i, set = gal, cb = null) => {
    items = set; onShow = cb; lastFocus = document.activeElement;
    $("#lb-prev").hidden = $("#lb-next").hidden = items.length < 2;
    show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $("#lb-close").focus(); };
  const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  $("#gallery").addEventListener("click", (e) => { const f = e.target.closest("figure"); if (f) open(+f.dataset.i); });
  $("#lb-close").onclick = close; $("#lb-prev").onclick = () => show(cur - 1); $("#lb-next").onclick = () => show(cur + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.id === "lb-stage") close(); });
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
  });
  let sx = null;
  $("#lb-stage").addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  $("#lb-stage").addEventListener("touchend", (e) => {
    if (sx == null || items.length < 2) return; const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null;
  });

  J.observe(); J.chrome(); J.cursor(); J.magnetic();
  requestAnimationFrame(() => $("#p-title").classList.add("in"));
})();
