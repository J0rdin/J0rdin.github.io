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
  let cur = 0, lastFocus;
  const show = (i) => {
    cur = (i + gal.length) % gal.length;
    lbImg.style.opacity = 0;
    const src = img(gal[cur].src);
    const pre = new Image(); pre.onload = pre.onerror = () => { lbImg.src = src; lbImg.alt = gal[cur].caption || pr.title; lbImg.style.opacity = 1; }; pre.src = src;
    $("#lb-count").textContent = `${String(cur + 1).padStart(2, "0")} / ${String(gal.length).padStart(2, "0")}`;
    $("#lb-cap").textContent = gal[cur].caption || "";
  };
  const open = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $("#lb-close").focus(); };
  const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  const single = gal.length < 2;
  $("#lb-prev").hidden = $("#lb-next").hidden = single;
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
    if (sx == null || single) return; const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null;
  });

  J.observe(); J.chrome(); J.cursor(); J.magnetic();
  requestAnimationFrame(() => $("#p-title").classList.add("in"));
})();
