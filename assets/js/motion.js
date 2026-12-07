(async function () {
  const { esc, img } = J;
  const $ = (s) => document.querySelector(s);
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));
  let data;
  try { data = await J.load(); } catch (e) { console.error(e); return; }
  const p = data.profile;
  document.querySelectorAll("[data-bind]").forEach((el) => { const v = p[el.dataset.bind]; if (v) el.textContent = v; });

  const m = data.motion || {};
  const clips = (data.animations || []).filter((a) => !a.hidden);
  $("#m-title").innerHTML = esc(m.title || "Motion studies.").replace(/(\S+)$/, "<em>$1</em>");
  J.split($("#m-title"));
  requestAnimationFrame(() => $("#m-title").classList.add("in"));
  $("#m-intro").textContent = m.intro || "";
  $("#m-count").textContent = String(clips.length).padStart(2, "0");

  renderProcess(); renderLearnings();
  J.observe(); J.chrome(); J.cursor(); J.magnetic();
  if (!clips.length) { $(".studio").innerHTML = '<p class="muted">No animations yet.</p>'; return; }

  /* ---------- Process stepper ---------- */
  function renderProcess() {
    const steps = m.process || [];
    if (!steps.length) { $("#process-sec").remove(); return; }
    if (m.processTitle) $("#process-title").innerHTML = esc(m.processTitle).replace(/(\S+)$/, "<em>$1</em>");
    J.split($("#process-title"));
    const DUR = 6000;
    $("#steps").innerHTML = steps.map((s, i) => `
      <button class="step" role="tab" id="step-${i}" aria-controls="step-panel" aria-selected="false" data-i="${i}">
        <span class="step-num mono">${String(i + 1).padStart(2, "0")}</span>
        <span class="step-name">${esc(s.title)}</span>
        <span class="step-bar"><i></i></span>
      </button>`).join("");
    const panel = $("#step-panel");
    let cur = 0, timer = null, auto = !J.reduced, inView = false;
    const show = (i, user) => {
      cur = (i + steps.length) % steps.length;
      document.querySelectorAll(".step").forEach((b, k) => {
        b.classList.toggle("on", k === cur); b.classList.toggle("done", k < cur);
        b.setAttribute("aria-selected", k === cur);
        const bar = b.querySelector("i"); bar.style.animation = "none"; void bar.offsetWidth;
        bar.style.animation = k === cur && auto ? `stepfill ${DUR}ms linear forwards` : "";
      });
      panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
      panel.innerHTML = `<span class="step-big mono">${String(cur + 1).padStart(2, "0")}<small>/${String(steps.length).padStart(2, "0")}</small></span>
        <div><h3>${esc(steps[cur].title)}</h3><p>${esc(steps[cur].text)}</p>
        <div class="step-nav"><button class="cbtn" data-go="-1" aria-label="Previous step">←</button><button class="cbtn" data-go="1" aria-label="Next step">→</button></div></div>`;
      document.querySelector(".steps").scrollTo?.({ left: document.querySelector(".step.on").offsetLeft - 16, behavior: "smooth" });
      if (user) { auto = false; document.querySelectorAll(".step i").forEach((x) => (x.style.animation = "")); }
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (auto && inView) timer = setTimeout(() => show(cur + 1), DUR); };
    $("#steps").addEventListener("click", (e) => { const b = e.target.closest(".step"); if (b) show(+b.dataset.i, true); });
    panel.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) show(cur + +b.dataset.go, true); });
    $("#steps").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault(); e.stopPropagation(); show(cur + (e.key === "ArrowRight" ? 1 : -1), true); $("#step-" + cur).focus();
    });
    new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) show(cur); else clearTimeout(timer); }, { threshold: 0.4 }).observe($("#process"));
    show(0);
  }

  /* ---------- Learnings + rig credit ---------- */
  function renderLearnings() {
    const L = m.learnings || [];
    if (m.learningsTitle) $("#learn-title").innerHTML = esc(m.learningsTitle).replace(/(\S+)$/, "<em>$1</em>");
    J.split($("#learn-title"));
    $("#learnings").innerHTML = L.map((x, i) => `
      <article class="learn reveal" style="--d:${(i % 3) * 0.08}s">
        <span class="mono">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>
      </article>`).join("");
    document.querySelectorAll(".learn").forEach((c) => J.tilt(c, 6));
    const r = m.rig;
    if (r && r.name) {
      const card = $("#rig-card"); card.hidden = false;
      card.innerHTML = `
        <div class="rig-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5v6M12 13.5l-4 7M12 13.5l4 7M6 10.5h12"/></svg></div>
        <div class="rig-text"><span class="mono">Rig credit</span><h3>${esc(r.name)}</h3>
          <p>${r.author ? `By <b>${esc(r.author)}</b>` : ""}${r.source ? ` · ${esc(r.source)}` : ""}${r.note ? `<br>${esc(r.note)}` : ""}</p></div>
        ${r.url ? `<a class="btn btn-primary" href="${esc(r.url)}" target="_blank" rel="noopener" data-magnetic>View the rig ${J.icon.arrow}</a>` : ""}`;
      if (!L.length) $("#learnings").remove();
    } else if (!L.length) $("#learn-sec").remove();
  }

  const icons = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  };
  const video = $("#video"), stage = $("#stage"), player = $("#player");
  const pad3 = (n) => String(n).padStart(3, "0");
  let cur = null, fps = 30, total = 1, stripToken = 0;

  /* ---------- Playlist ---------- */
  $("#playlist").innerHTML = clips.map((c, i) => `
    <button class="pl-item" role="listitem" data-id="${esc(c.id)}">
      <span class="pl-thumb"><video muted loop playsinline preload="metadata" ${c.poster ? `poster="${esc(img(c.poster))}"` : ""} src="${esc(J.media(c.src))}#t=0.1"></video></span>
      <span><span class="mono">${String(i + 1).padStart(2, "0")} · ${esc(c.category || "Animation")}<span class="pl-eq"><i></i><i></i><i></i></span></span><b>${esc(c.title)}</b></span>
    </button>`).join("");
  document.querySelectorAll(".pl-item").forEach((b) => {
    const v = b.querySelector("video");
    if (J.fine && !J.reduced) {
      b.addEventListener("pointerenter", () => v.play().catch(() => {}));
      b.addEventListener("pointerleave", () => { v.pause(); });
    }
    b.addEventListener("click", () => {
      select(b.dataset.id, true);
      if (innerWidth < 1025) player.scrollIntoView({ behavior: J.reduced ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- Select a clip ---------- */
  function select(id, autoplay) {
    const c = clips.find((x) => x.id === id) || clips[0];
    cur = c; fps = +c.fps || 30;
    const idx = clips.indexOf(c);
    video.src = J.media(c.src);
    if (c.poster) video.poster = img(c.poster); else video.removeAttribute("poster");
    video.playbackRate = currentSpeed;
    $("#clip-num").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(clips.length).padStart(2, "0")}`;
    $("#clip-title").textContent = c.title;
    $("#clip-desc").textContent = c.description || "";
    $("#clip-tags").innerHTML = [c.category, ...(c.tools || []), `${fps} fps`].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("");
    $("#badge-cat").textContent = c.title;
    document.querySelectorAll(".pl-item").forEach((b) => b.classList.toggle("on", b.dataset.id === c.id));
    history.replaceState(null, "", "#" + encodeURIComponent(c.id));
    document.title = `${c.title} — Motion — ${p.name}`;
    video.addEventListener("loadedmetadata", () => {
      total = Math.max(1, Math.round(video.duration * fps));
      $("#ticks").style.setProperty("--tick", (10 / total) * 100 + "%");
      update();
      if (autoplay && !J.reduced) video.play().catch(() => {});
      buildStrip(c);
    }, { once: true });
  }

  /* ---------- Transport ---------- */
  let currentSpeed = 1;
  const frameOf = (t) => Math.min(total - 1, Math.floor(t * fps + 1e-3));
  const seekFrame = (f) => { f = (f + total) % total; video.currentTime = (f + 0.5) / fps; };
  const togglePlay = () => (video.paused ? video.play().catch(() => {}) : video.pause());
  function update() {
    const d = video.duration || 1, t = video.currentTime, k = Math.min(1, t / d);
    $("#fill").style.width = k * 100 + "%";
    $("#knob").style.left = k * 100 + "%";
    $("#strip-head").style.left = `calc(${k * 100}% - 1px)`;
    $("#timeline").setAttribute("aria-valuenow", Math.round(k * 100));
    $("#frame-read").innerHTML = `F <b>${pad3(frameOf(t) + 1)}</b> / ${pad3(total)}`;
    $("#strip-time").textContent = t.toFixed(2) + "s";
  }
  const loop = () => { update(); if (!video.paused) requestAnimationFrame(loop); };
  video.addEventListener("play", () => { stage.classList.remove("paused"); $("#b-play").innerHTML = icons.pause; document.querySelector(".pl-item.on")?.classList.add("playing"); requestAnimationFrame(loop); });
  video.addEventListener("pause", () => { stage.classList.add("paused"); $("#b-play").innerHTML = icons.play; document.querySelectorAll(".pl-item").forEach((b) => b.classList.remove("playing")); update(); });
  video.addEventListener("seeked", update);
  video.addEventListener("ended", update);
  $("#b-play").innerHTML = icons.play;
  $("#b-play").onclick = togglePlay;
  stage.addEventListener("click", togglePlay);
  $("#b-prev").onclick = () => { video.pause(); seekFrame(frameOf(video.currentTime) - 1); };
  $("#b-next").onclick = () => { video.pause(); seekFrame(frameOf(video.currentTime) + 1); };

  const setSpeed = (s) => {
    currentSpeed = s; video.playbackRate = s;
    document.querySelectorAll("#speeds .cbtn").forEach((b) => b.classList.toggle("on", +b.dataset.speed === s));
    $("#badge-speed").textContent = s === 1 ? "1×" : s === 0.5 ? "½×" : "¼×";
  };
  $("#speeds").addEventListener("click", (e) => { const b = e.target.closest("[data-speed]"); if (b) setSpeed(+b.dataset.speed); });
  const toggle = (btn, on) => { btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on); };
  $("#b-loop").onclick = () => { video.loop = !video.loop; toggle($("#b-loop"), video.loop); };
  $("#b-mirror").onclick = () => { const on = !stage.classList.contains("mirror"); stage.classList.toggle("mirror", on); toggle($("#b-mirror"), on); };
  $("#b-full").onclick = () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  };

  /* ---------- Scrubbing (timeline + filmstrip) ---------- */
  function scrubber(el, onDrag) {
    let wasPlaying = false;
    const at = (e) => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
    el.addEventListener("pointerdown", (e) => {
      wasPlaying = !video.paused; video.pause();
      try { el.setPointerCapture(e.pointerId); } catch {} el.classList.add("drag");
      onDrag(at(e));
      const move = (ev) => onDrag(at(ev));
      const up = () => { el.classList.remove("drag"); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); if (wasPlaying) video.play().catch(() => {}); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    });
  }
  const seekFrac = (k) => { if (video.duration) { seekFrame(Math.min(total - 1, Math.floor(k * total))); update(); } };
  scrubber($("#timeline"), seekFrac);
  scrubber($("#filmstrip"), seekFrac);
  $("#timeline").addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); video.pause(); seekFrame(frameOf(video.currentTime) + (e.key === "ArrowRight" ? 1 : -1)); }
  });

  /* ---------- Filmstrip thumbnails ---------- */
  async function buildStrip(c) {
    const token = ++stripToken;
    const strip = $("#filmstrip");
    strip.querySelectorAll("canvas").forEach((n) => n.remove());
    const N = 10, head = $("#strip-head");
    const canvases = Array.from({ length: N }, () => { const cv = document.createElement("canvas"); cv.width = 160; cv.height = 90; strip.insertBefore(cv, head); return cv; });
    const v = document.createElement("video");
    v.muted = true; v.preload = "auto"; v.playsInline = true; v.src = J.media(c.src);
    try {
      await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; setTimeout(j, 15000); });
      for (let i = 0; i < N; i++) {
        if (token !== stripToken) return;
        v.currentTime = Math.min(v.duration - 0.05, ((i + 0.5) / N) * v.duration);
        await new Promise((r) => (v.onseeked = r));
        const ctx = canvases[i].getContext("2d");
        // crop to the centre of the frame, where the character is
        const sw = v.videoWidth * 0.5, sh = sw * (90 / 160);
        ctx.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, 160, 90);
      }
    } catch (e) { /* thumbnails are decorative */ }
    v.removeAttribute("src"); v.load();
  }

  /* ---------- Keyboard ---------- */
  addEventListener("keydown", (e) => {
    if (/input|textarea|select/i.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "k") { e.preventDefault(); togglePlay(); }
    else if (k === "," || k === "arrowleft") { e.preventDefault(); $("#b-prev").click(); }
    else if (k === "." || k === "arrowright") { e.preventDefault(); $("#b-next").click(); }
    else if (k === "1") setSpeed(0.25); else if (k === "2") setSpeed(0.5); else if (k === "3") setSpeed(1);
    else if (k === "m") $("#b-mirror").click(); else if (k === "l") $("#b-loop").click(); else if (k === "f") $("#b-full").click();
  });

  // pause the main player when it scrolls out of view
  new IntersectionObserver((en) => { if (!en[0].isIntersecting && !video.paused) video.pause(); }, { threshold: 0.15 }).observe(stage);

  const initial = decodeURIComponent(location.hash.slice(1)) || (clips.find((c) => c.featured) || clips[0]).id;
  select(initial, true);
  addEventListener("hashchange", () => select(decodeURIComponent(location.hash.slice(1)), true));
})();
