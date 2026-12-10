/* Portfolio admin — edits data/site.js and uploads images through the GitHub API.
   Only someone holding a GitHub token with write access to the repo (i.e. the owner) can publish. */
(function () {
  const CFG = { owner: "j0rdin", repo: "j0rdin.github.io", branch: "main", dataPath: "data/site.js" };
  const HEADER = "/* Site content — edited by the admin panel (/admin/). Plain JSON after the '=' sign. */\nwindow.SITE_DATA = ";
  const toFile = (data) => HEADER + JSON.stringify(data, null, 2) + ";\n";
  const fromFile = (text) => JSON.parse(text.slice(text.indexOf("=") + 1).trim().replace(/;\s*$/, ""));
  const API = "https://api.github.com";
  const $ = (s, r = document) => r.querySelector(s);
  const S = { token: null, mode: null, data: null, sha: null, pending: {}, previews: {}, dirty: false, tab: "projects", user: null };
  const isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  /* ---------------- DOM helper ---------------- */
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "html") n.innerHTML = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && c !== false && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  }
  const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);
  const src = (p) => S.previews[p] || J.img(p);
  const vsrc = (p) => S.previews[p] || J.media(p);

  function dirty(v = true) {
    S.dirty = v;
    $("#dirty").hidden = !v;
    $("#save").disabled = !v;
  }

  /** Text/textarea/select bound to obj[key] */
  function field(label, obj, key, opts = {}) {
    const tag = opts.textarea ? "textarea" : opts.options ? "select" : "input";
    const inp = el(tag, { type: opts.type || (tag === "input" ? "text" : null), placeholder: opts.placeholder || "", rows: opts.rows });
    if (opts.options) opts.options.forEach(([v, t]) => inp.append(el("option", { value: v }, t)));
    const get = opts.get || ((o) => (o[key] == null ? "" : o[key]));
    const set = opts.set || ((o, v) => (o[key] = v));
    inp.value = get(obj);
    inp.addEventListener("input", () => { set(obj, inp.value); dirty(); opts.onInput && opts.onInput(inp.value); });
    return el("label", { class: "a-field" + (opts.full ? " full" : "") }, el("span", {}, label), inp, opts.hint ? el("small", {}, opts.hint) : null);
  }
  const listField = (label, obj, key, hint) => field(label, obj, key, {
    hint, get: (o) => (o[key] || []).join(", "),
    set: (o, v) => (o[key] = v.split(",").map((s) => s.trim()).filter(Boolean)),
  });

  function move(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; dirty(); }

  /** Generic editor for arrays of flat objects */
  function listEditor(arr, fields, blank, opts = {}) {
    const wrap = el("div", { class: "gal" });
    const draw = () => {
      wrap.innerHTML = "";
      arr.forEach((item, i) => {
        const fs = el("div", { class: "fields", style: `--cols:${opts.cols || 2}` },
          fields.map((f) => field(f.label, item, f.key, { textarea: f.textarea, full: f.full, placeholder: f.placeholder, onInput: f.onInput && ((v) => f.onInput(item, v)) })));
        wrap.append(el("div", { class: "litem" }, fs, el("div", { class: "ctl" },
          el("button", { class: "ib", title: "Move up", "aria-label": "Move up", disabled: i === 0, onclick: () => { move(arr, i, -1); draw(); } }, "↑"),
          el("button", { class: "ib", title: "Move down", "aria-label": "Move down", disabled: i === arr.length - 1, onclick: () => { move(arr, i, 1); draw(); } }, "↓"),
          el("button", { class: "ib danger", title: "Remove", "aria-label": "Remove", onclick: () => { if (opts.onRemove && opts.onRemove(item) === false) return; arr.splice(i, 1); dirty(); draw(); } }, "✕"))));
      });
      wrap.append(el("div", {}, el("button", { class: "btn btn-ghost btn-sm", onclick: () => { arr.push(JSON.parse(JSON.stringify(blank))); dirty(); draw(); } }, "+ " + (opts.addLabel || "Add"))));
    };
    draw();
    return wrap;
  }

  const card = (title, ...kids) => el("section", { class: "card-a" }, title ? el("h3", {}, title) : null, ...kids);

  /* ---------------- Images ---------------- */
  async function processImage(file, maxDim = 2400) {
    if (!/^image\/(png|jpe?g|webp|bmp)$/.test(file.type)) return { blob: file, ext: (file.name.split(".").pop() || "bin").toLowerCase() };
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return { blob: file, ext: file.name.split(".").pop().toLowerCase() };
    const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.86));
    if (blob && blob.type === "image/webp") return { blob, ext: "webp" };
    return { blob: file, ext: file.name.split(".").pop().toLowerCase() };
  }
  const toB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = rej; fr.readAsDataURL(blob); });

  /** Queue a file for upload; returns its repo path */
  async function addFile(file, folder = "assets/images") {
    const { blob, ext } = await processImage(file, folder === "assets/images" ? 2400 : Infinity);
    const maxMB = file.type.startsWith("video/") ? 50 : 20;
    if (blob.size > maxMB * 1024 * 1024) { alert(`${file.name} is too large (max ${maxMB} MB).${maxMB === 50 ? " Export a shorter or more compressed MP4 (H.264, 1080p, ~5–10 MB is ideal)." : ""}`); return null; }
    const base = slug(file.name.replace(/\.[^.]+$/, "")) || "image";
    const path = `${folder}/${base}-${Date.now().toString(36)}.${ext}`;
    S.pending[path] = await toB64(blob);
    S.previews[path] = URL.createObjectURL(blob);
    dirty();
    return path;
  }

  function imagePicker(label, obj, key, opts = {}) {
    const prev = el("img", { class: "prev", alt: "" });
    const path = el("input", { type: "text", placeholder: "assets/images/…" });
    const sync = () => { path.value = obj[key] || ""; prev.src = obj[key] ? src(obj[key]) : ""; prev.style.visibility = obj[key] ? "visible" : "hidden"; };
    path.addEventListener("change", () => { obj[key] = path.value.trim(); dirty(); sync(); opts.onChange && opts.onChange(); });
    const fileIn = el("input", { type: "file", accept: opts.accept || "image/*" });
    fileIn.addEventListener("change", async () => {
      const f = fileIn.files[0]; if (!f) return;
      const p = await addFile(f, opts.folder); if (!p) return;
      obj[key] = p; sync(); opts.onChange && opts.onChange(); fileIn.value = "";
    });
    sync();
    const body = el("div", { class: "a-field" }, el("span", {}, label), path,
      el("div", { class: "row-actions" }, el("span", { class: "btn btn-ghost btn-sm upload" }, "Upload new…", fileIn),
        opts.clearable ? el("button", { class: "btn btn-ghost btn-sm", onclick: () => { obj[key] = ""; dirty(); sync(); } }, "Clear") : null),
      opts.hint ? el("small", {}, opts.hint) : null);
    if (opts.noPreview) return body;
    return el("div", { class: "imgpick" }, prev, body);
  }

  /* ---------------- GitHub ---------------- */
  async function gh(path, opts = {}) {
    const r = await fetch(API + path, {
      ...opts,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + S.token, "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) },
    });
    if (!r.ok) { const e = new Error((await r.json().catch(() => ({}))).message || r.statusText); e.status = r.status; throw e; }
    return r.status === 204 ? null : r.json();
  }
  const enc = (s) => { const b = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
  const dec = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const repoPath = (p) => `/repos/${CFG.owner}/${CFG.repo}/contents/${p.split("/").map(encodeURIComponent).join("/")}`;

  async function loadRemote() {
    try {
      const f = await gh(repoPath(CFG.dataPath) + "?ref=" + CFG.branch);
      S.sha = f.sha; return fromFile(dec(f.content));
    } catch (e) {
      if (e.status !== 404) throw e;
      // first publish: data file not in the repo yet — start from the bundled copy
      S.sha = null; return J.load();
    }
  }

  async function publish() {
    if (S.mode === "local") return downloadJSON();
    const busy = $("#busy"); busy.hidden = false;
    const msg = $("#busy-msg");
    try {
      const files = Object.keys(S.pending);
      for (let i = 0; i < files.length; i++) {
        msg.textContent = `Uploading image ${i + 1} of ${files.length}…`;
        await gh(repoPath(files[i]), { method: "PUT", body: JSON.stringify({ message: `Upload ${files[i]} via admin`, content: S.pending[files[i]], branch: CFG.branch }) });
        delete S.pending[files[i]];
      }
      msg.textContent = "Saving content…";
      const body = { message: "Update site content via admin", content: enc(toFile(S.data)), branch: CFG.branch };
      if (S.sha) body.sha = S.sha;
      const res = await gh(repoPath(CFG.dataPath), { method: "PUT", body: JSON.stringify(body) });
      S.sha = res.content.sha;
      dirty(false);
      J.toast("Published! The live site updates in about a minute.");
    } catch (e) {
      if (e.status === 409 || e.status === 422) alert("The content changed on GitHub since you loaded it (maybe from another device). Reload the admin page and re-apply your edits.\n\n" + e.message);
      else alert("Publishing failed: " + e.message);
    } finally { busy.hidden = true; }
  }

  function downloadJSON() {
    const a = el("a", { href: URL.createObjectURL(new Blob([toFile(S.data)], { type: "text/javascript" })), download: "site.js" });
    document.body.append(a); a.click(); a.remove();
    if (Object.keys(S.pending).length) alert("Local mode: images you uploaded were not saved anywhere. Sign in with GitHub to publish images.");
    dirty(false);
  }

  /* ---------------- Auth ---------------- */
  async function signIn(token, remember) {
    S.token = token;
    const user = await gh("/user");
    if (user.login.toLowerCase() !== CFG.owner.toLowerCase()) { S.token = null; throw new Error(`This token belongs to "${user.login}". Only the site owner can sign in.`); }
    S.user = user.login;
    S.data = await loadRemote();
    S.mode = "github";
    (remember ? localStorage : sessionStorage).setItem("pf_token", token);
    start();
  }

  function start() {
    normalize();
    $("#login").hidden = true; $("#app").hidden = false;
    $("#who").textContent = S.mode === "local" ? "Local preview mode" : "@" + S.user;
    $("#save").textContent = S.mode === "local" ? "Download site.js" : "Publish changes";
    render();
  }

  function normalize() {
    const d = S.data;
    d.profile = d.profile || {}; d.profile.socials = d.profile.socials || [];
    ["stats", "skills", "tools", "education", "experience", "categories", "projects", "animations"].forEach((k) => (d[k] = d[k] || []));
    d.motion = d.motion || { title: "Motion studies.", intro: "" };
    d.animations.forEach((a) => { a.tools = a.tools || []; a.fps = a.fps || 30; });
    d.settings = d.settings || {};
    d.projects.forEach((p) => { p.gallery = p.gallery || []; p.links = p.links || []; p.journey = p.journey || []; p.playables = p.playables || []; p.videos = p.videos || []; p.documents = p.documents || []; p.tools = p.tools || []; });
  }

  /* ---------------- Tabs ---------------- */
  const TITLES = { projects: "Projects", animations: "Animations",profile: "Profile & hero", about: "Stats", skills: "Skills & tools", journey: "Experience & education", categories: "Categories", settings: "Settings" };
  function render() {
    const panel = $("#panel"); panel.innerHTML = "";
    $("#tab-title").textContent = TITLES[S.tab];
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === S.tab));
    VIEWS[S.tab](panel);
    window.scrollTo(0, 0);
  }

  const catOptions = () => S.data.categories.map((c) => [c.id, c.label]);

  const VIEWS = {
    projects(panel) {
      const d = S.data;
      panel.append(el("div", { class: "row-actions" },
        el("button", { class: "btn btn-primary btn-sm", onclick: () => newProject() }, "+ Add project"),
        el("p", { class: "hint" }, "★ = featured (shown large first on the homepage). Eye = visible / hidden draft. Order here is the order on the site.")));
      const list = el("div", { class: "plist" });
      const draw = () => {
        list.innerHTML = "";
        if (!d.projects.length) list.append(el("p", { class: "hint" }, "No projects yet."));
        d.projects.forEach((p, i) => {
          const cat = (d.categories.find((c) => c.id === p.category) || {}).label || p.category || "—";
          list.append(el("div", { class: "prow" + (p.hidden ? " is-hidden" : "") },
            p.cover ? el("img", { src: src(p.cover), alt: "", loading: "lazy" }) : el("div", { class: "thumb-empty" }),
            el("div", {}, el("h4", {}, p.title || "Untitled"),
              el("div", { class: "meta" }, el("span", {}, cat), p.featured ? el("span", { class: "badge acc" }, "Featured") : null, p.hidden ? el("span", { class: "badge" }, "Hidden") : null, el("span", {}, `${p.gallery.length} image${p.gallery.length === 1 ? "" : "s"}`))),
            el("div", { class: "row-actions" },
              el("button", { class: "ib" + (p.featured ? " on" : ""), title: "Toggle featured", "aria-label": "Toggle featured", onclick: () => { p.featured = !p.featured; dirty(); draw(); } }, "★"),
              el("button", { class: "ib" + (p.hidden ? "" : " on"), title: p.hidden ? "Hidden — click to show" : "Visible — click to hide", "aria-label": "Toggle visibility", onclick: () => { p.hidden = !p.hidden; dirty(); draw(); } }, p.hidden ? "◌" : "◉"),
              el("button", { class: "ib", title: "Move up", "aria-label": "Move up", disabled: i === 0, onclick: () => { move(d.projects, i, -1); draw(); } }, "↑"),
              el("button", { class: "ib", title: "Move down", "aria-label": "Move down", disabled: i === d.projects.length - 1, onclick: () => { move(d.projects, i, 1); draw(); } }, "↓"),
              el("button", { class: "btn btn-ghost btn-sm", onclick: () => openProject(p, draw) }, "Edit"),
              el("button", { class: "ib danger", title: "Delete", "aria-label": "Delete", onclick: () => { if (confirm(`Delete "${p.title}"? (Its images stay in the repo.)`)) { d.projects.splice(i, 1); dirty(); draw(); } } }, "✕"))));
        });
      };
      draw();
      panel.append(list);
      VIEWS._drawProjects = draw;
    },

    animations(panel) {
      const d = S.data;
      panel.append(card("Motion page",
        field("Page title", d.motion, "title", { hint: "Last word is highlighted." }),
        field("Intro", d.motion, "intro", { textarea: true, rows: 3 })));
      d.motion.rig = d.motion.rig || {}; d.motion.process = d.motion.process || []; d.motion.learnings = d.motion.learnings || [];
      const r = d.motion.rig;
      panel.append(
        card("Rig credit",
          el("div", { class: "grid2" }, field("Rig name", r, "name"), field("Made by", r, "author"), field("Source", r, "source", { placeholder: "Gumroad" }), field("Link", r, "url", { placeholder: "https://…" })),
          field("Credit note", r, "note", { textarea: true, rows: 2 }),
          el("p", { class: "hint" }, "Leave the rig name empty to hide the credit card.")),
        card("Process steps", field("Section title", d.motion, "processTitle", { hint: "Last word is highlighted." }),
          listEditor(d.motion.process, [{ label: "Step", key: "title", placeholder: "Planning" }, { label: "What happens", key: "text", textarea: true, full: true }], { title: "", text: "" }, { addLabel: "Add step" })),
        card("What I learned", field("Section title", d.motion, "learningsTitle"),
          listEditor(d.motion.learnings, [{ label: "Title", key: "title" }, { label: "Text", key: "text", textarea: true, full: true }], { title: "", text: "" }, { addLabel: "Add takeaway" })),
        el("h3", { style: "margin:8px 0 0;font:600 16px var(--font-display)" }, "Clips"));

      const list = el("div", { class: "gal" });
      const draw = () => {
        list.innerHTML = "";
        if (!d.animations.length) list.append(el("p", { class: "hint" }, "No animations yet."));
        d.animations.forEach((a, i) => {
          const vid = el("video", { muted: true, loop: true, playsinline: true, preload: "metadata", controls: true, class: "anim-prev" });
          vid.muted = true;
          if (a.src) vid.src = vsrc(a.src);
          if (a.poster) vid.poster = src(a.poster);
          const up = el("input", { type: "file", accept: "video/mp4,video/webm" });
          up.addEventListener("change", async () => {
            const f = up.files[0]; if (!f) return;
            const p = await addFile(f, "animation"); if (!p) return;
            a.src = p; if (!a.title) a.title = f.name.replace(/\.[^.]+$/, "");
            if (!a.id) a.id = slug(a.title);
            draw();
          });
          const featured = el("input", { type: "checkbox" }); featured.checked = !!a.featured; featured.onchange = () => { a.featured = featured.checked; dirty(); };
          const visible = el("input", { type: "checkbox" }); visible.checked = !a.hidden; visible.onchange = () => { a.hidden = !visible.checked; dirty(); };
          list.append(el("div", { class: "card-a anim-row" },
            el("div", { class: "anim-grid" },
              el("div", { class: "a-field" }, vid,
                el("div", { class: "row-actions" }, el("span", { class: "btn btn-ghost btn-sm upload" }, a.src ? "Replace video…" : "Upload video…", up)),
                el("small", { class: "hint" }, a.src || "MP4 (H.264) recommended, under 50 MB.")),
              el("div", { class: "gal" },
                el("div", { class: "grid2" }, field("Title", a, "title"), field("URL id", a, "id", { hint: "animation.html#id" }),
                  field("Category", a, "category", { placeholder: "Locomotion, Combat…" }), field("Frame rate (fps)", a, "fps", { type: "number", set: (o, v) => (o.fps = Math.max(1, parseInt(v, 10) || 30)) })),
                field("Description", a, "description", { textarea: true, rows: 3 }),
                listField("Tools (comma separated)", a, "tools", "e.g. Maya, Blender"),
                imagePicker("Poster image (optional)", a, "poster", { noPreview: true, clearable: true, hint: "Shown before the video loads. Leave empty to use the first frame." }),
                el("div", { class: "row-actions" }, el("label", { class: "check" }, featured, "Show first on the Motion page"), el("label", { class: "check" }, visible, "Visible on site")))),
            el("div", { class: "row-actions", style: "justify-content:flex-end" },
              el("button", { class: "ib", "aria-label": "Move up", title: "Move up", disabled: i === 0, onclick: () => { move(d.animations, i, -1); draw(); } }, "↑"),
              el("button", { class: "ib", "aria-label": "Move down", title: "Move down", disabled: i === d.animations.length - 1, onclick: () => { move(d.animations, i, 1); draw(); } }, "↓"),
              el("button", { class: "btn btn-ghost btn-sm", onclick: () => { if (confirm(`Remove "${a.title || "this animation"}"? (The video file stays in the repo.)`)) { d.animations.splice(i, 1); dirty(); draw(); } } }, "Remove"))));
        });
      };
      panel.append(el("div", { class: "row-actions" },
        el("button", { class: "btn btn-primary btn-sm", onclick: () => { d.animations.unshift({ id: "", title: "", category: "", description: "", src: "", poster: "", fps: 30, tools: [], featured: false }); dirty(); draw(); } }, "+ Add animation"),
        el("p", { class: "hint" }, "The first four visible clips also appear on the homepage. Order here is the order on the site.")), list);
      draw();
    },

    profile(panel) {
      const p = S.data.profile;
      panel.append(
        card("Identity",
          el("div", { class: "grid2" }, field("Full name", p, "name"), field("Logo initials", p, "shortName"),
            field("Role / title", p, "role"), field("Location", p, "location"),
            field("Availability badge", p, "availability", { hint: "Shown with a green dot in the hero." }), field("Email", p, "email", { type: "email" }))),
        card("Hero",
          field("Headline", p, "headline", { hint: "The last word is styled as an outline." }),
          field("Tagline", p, "tagline", { textarea: true, rows: 2 }),
          imagePicker("Hero image", p, "heroImage"),
          field("Hero image caption", p, "heroCaption")),
        card("About",
          field("About heading", p, "aboutTitle", { hint: "Last word is highlighted." }),
          field("About text", p, "about", { textarea: true, rows: 7, hint: "Leave an empty line between paragraphs." }),
          imagePicker("Résumé / CV (PDF, optional)", p, "resume", { folder: "assets/files", accept: "application/pdf", noPreview: true, clearable: true, hint: "When set, a download button appears in the About section." })),
        card("Social links", listEditor(p.socials, [{ label: "Label", key: "label", placeholder: "ArtStation" }, { label: "URL", key: "url", placeholder: "https://…" }], { label: "", url: "" }, { addLabel: "Add link" })));
    },

    about(panel) {
      panel.append(card("Stats under the About section", el("p", { class: "hint" }, "Type auto as the value to always show your current number of visible projects. Other numbers (e.g. 09) animate when scrolled into view. Four items look best."),
        listEditor(S.data.stats, [{ label: "Value", key: "value" }, { label: "Label", key: "label" }], { value: "", label: "" }, { addLabel: "Add stat" })));
    },

    skills(panel) {
      panel.append(
        card("Skill areas", listEditor(S.data.skills, [{ label: "Title", key: "title" }, { label: "Description", key: "text" }], { title: "", text: "" }, { addLabel: "Add skill" })),
        card("Toolkit", field("Tools (one per line)", { t: S.data.tools }, "t", {
          textarea: true, rows: 8, get: (o) => o.t.join("\n"),
          set: (o, v) => { S.data.tools.length = 0; v.split("\n").map((s) => s.trim()).filter(Boolean).forEach((x) => S.data.tools.push(x)); },
        })));
    },

    journey(panel) {
      panel.append(
        card("Experience", listEditor(S.data.experience, [{ label: "Period", key: "period", placeholder: "Apr 2026" }, { label: "Role", key: "title" }, { label: "Company", key: "place" }, { label: "Description", key: "text", textarea: true, full: true }], { period: "", title: "", place: "", text: "" }, { addLabel: "Add experience" })),
        card("Education", listEditor(S.data.education, [{ label: "Period", key: "period" }, { label: "Degree", key: "title" }, { label: "Institution", key: "place", full: true }], { period: "", title: "", place: "" }, { addLabel: "Add education" })));
    },

    categories(panel) {
      const d = S.data;
      panel.append(card("Project categories", el("p", { class: "hint" }, "These become the filter buttons in the Work section. Categories without projects are hidden automatically."),
        listEditor(d.categories, [
          { label: "Label", key: "label" },
          { label: "ID (no spaces)", key: "id", onInput: (item, v) => {
            // keep projects linked when renaming an id
            const old = item._prev ?? item.id; const nv = slug(v);
            d.projects.forEach((p) => { if (p.category === old) p.category = nv; });
            item.id = nv; item._prev = nv;
          } },
        ], { id: "", label: "" }, {
          addLabel: "Add category",
          onRemove: (c) => { const n = d.projects.filter((p) => p.category === c.id).length; return n ? confirm(`${n} project(s) use this category. Remove anyway?`) : true; },
        })));
    },

    settings(panel) {
      const s = S.data.settings;
      const color = el("input", { type: "color", value: s.accent || "#f4b000", style: "height:44px;padding:4px" });
      color.addEventListener("input", () => { s.accent = color.value; document.documentElement.style.setProperty("--accent", color.value); dirty(); });
      panel.append(
        card("Look", el("label", { class: "a-field" }, el("span", {}, "Accent colour"), color, el("small", {}, "Used for buttons, highlights and the cursor."))),
        card("Contact form", field("Form endpoint (optional)", s, "formEndpoint", { placeholder: "https://formspree.io/f/xxxxxxx", hint: "Leave empty and the form opens the visitor's email app. Paste a Formspree (or similar) endpoint to receive messages directly." })),
        card("Backup",
          el("p", { class: "hint" }, `Content lives in ${CFG.dataPath} in ${CFG.owner}/${CFG.repo} (${CFG.branch}). Every publish is a git commit, so you can always roll back on GitHub.`),
          el("div", { class: "row-actions" },
            el("button", { class: "btn btn-ghost btn-sm", onclick: () => { const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(S.data, null, 2)], { type: "application/json" })), download: "site-backup.json" }); a.click(); } }, "Download backup"),
            (() => { const f = el("input", { type: "file", accept: "application/json" }); f.addEventListener("change", async () => { try { S.data = JSON.parse(await f.files[0].text()); normalize(); dirty(); render(); J.toast("Backup loaded — publish to apply"); } catch { alert("That file isn't valid JSON."); } }); return el("span", { class: "btn btn-ghost btn-sm upload" }, "Restore from file…", f); })())));
    },
  };

  /* ---------------- Project editor ---------------- */
  function newProject() {
    const p = { id: "", title: "", category: (S.data.categories[0] || {}).id || "", type: "", year: String(new Date().getFullYear()), role: "", featured: false, hidden: true, tools: [], summary: "", intro: "", description: "", cover: "", gallery: [], journey: [], playables: [], videos: [], documents: [], links: [], _new: true };
    S.data.projects.unshift(p); dirty();
    openProject(p, VIEWS._drawProjects);
  }

  /** List of uploaded media (videos or documents) on a project */
  function mediaList(arr, blank, addLabel, fileFields, textKey = "caption") {
    const wrap = el("div", { class: "gal" });
    const draw = () => {
      wrap.innerHTML = "";
      arr.forEach((m, i) => wrap.append(el("div", { class: "litem" },
        el("div", { class: "gal" }, field("Title", m, "title"), field(textKey === "text" ? "Text" : "Caption", m, textKey, { textarea: true, rows: textKey === "text" ? 4 : 2 }), ...fileFields(m)),
        el("div", { class: "ctl" },
          el("button", { class: "ib", "aria-label": "Move up", disabled: i === 0, onclick: () => { move(arr, i, -1); draw(); } }, "↑"),
          el("button", { class: "ib", "aria-label": "Move down", disabled: i === arr.length - 1, onclick: () => { move(arr, i, 1); draw(); } }, "↓"),
          el("button", { class: "ib danger", "aria-label": "Remove", onclick: () => { arr.splice(i, 1); dirty(); draw(); } }, "✕")))));
      wrap.append(el("div", {}, el("button", { class: "btn btn-ghost btn-sm", onclick: () => { arr.push(JSON.parse(JSON.stringify(blank))); dirty(); draw(); } }, "+ " + addLabel)));
    };
    draw();
    return wrap;
  }

  /** Page images shown in a document's on-page viewer */
  function pagesEditor(d) {
    d.pages = d.pages || [];
    const list = el("div");
    const draw = () => { list.innerHTML = ""; if (d.pages.length) list.append(listEditor(d.pages, [{ label: "Page image", key: "src" }, { label: "Caption", key: "caption" }], { src: "", caption: "" }, { addLabel: "Add page by path" })); };
    const up = el("input", { type: "file", accept: "image/*", multiple: true });
    up.addEventListener("change", async () => {
      for (const f of [...up.files]) { const path = await addFile(f); if (path) d.pages.push({ src: path, caption: "" }); }
      up.value = ""; draw();
    });
    draw();
    return el("div", { class: "a-field" }, el("span", {}, "Page images (optional)"), list,
      el("div", {}, el("span", { class: "btn btn-ghost btn-sm upload" }, "Upload page images…", up)),
      el("small", {}, "Visitors flip through these on the page. Without them, only the Open PDF button shows."));
  }

  function openProject(p, onClose) {
    const body = $("#drawer-body"); body.innerHTML = "";
    $("#drawer-title").textContent = p._new ? "New project" : "Edit project";
    let idTouched = !p._new;
    const idInput = field("URL id", p, "id", { hint: "Used in the link: project.html?id=…", onInput: () => (idTouched = true) });
    const titleField = field("Title", p, "title", { onInput: (v) => { if (!idTouched) { p.id = slug(v); idInput.querySelector("input").value = p.id; } } });

    const galWrap = el("div", { class: "gal" });
    const coverPick = el("div");
    const drawCover = () => { coverPick.innerHTML = ""; coverPick.append(imagePicker("Cover image (used on cards)", p, "cover")); };
    const drawGal = () => {
      galWrap.innerHTML = "";
      p.gallery.forEach((g, i) => {
        const cap = el("input", { type: "text", placeholder: "Caption", value: g.caption || "" });
        cap.addEventListener("input", () => { g.caption = cap.value; dirty(); });
        galWrap.append(el("div", { class: "gitem" }, el("img", { src: src(g.src), alt: "" }), cap,
          el("div", { class: "row-actions" },
            el("button", { class: "ib" + (p.cover === g.src ? " on" : ""), title: "Use as cover", "aria-label": "Use as cover", onclick: () => { p.cover = g.src; dirty(); drawGal(); drawCover(); } }, "★"),
            el("button", { class: "ib", "aria-label": "Move up", disabled: i === 0, onclick: () => { move(p.gallery, i, -1); drawGal(); } }, "↑"),
            el("button", { class: "ib", "aria-label": "Move down", disabled: i === p.gallery.length - 1, onclick: () => { move(p.gallery, i, 1); drawGal(); } }, "↓"),
            el("button", { class: "ib danger", "aria-label": "Remove", onclick: () => { p.gallery.splice(i, 1); dirty(); drawGal(); } }, "✕"))));
      });
    };
    const addImages = async (files) => {
      for (const f of files) {
        if (!f.type.startsWith("image/")) continue;
        const path = await addFile(f); if (!path) continue;
        p.gallery.push({ src: path, caption: "" });
        if (!p.cover) { p.cover = path; drawCover(); }
      }
      drawGal();
    };
    const multi = el("input", { type: "file", accept: "image/*", multiple: true });
    multi.addEventListener("change", () => { addImages([...multi.files]); multi.value = ""; });
    const drop = el("div", { class: "drop upload" }, "Drop images here or click to upload (auto-converted to WebP)", multi);
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); addImages([...e.dataTransfer.files]); });

    drawCover(); drawGal();
    body.append(
      card("Basics",
        el("div", { class: "grid2" }, titleField, idInput,
          field("Category", p, "category", { options: catOptions() }), field("Type label", p, "type", { placeholder: "3D Environment Art" }),
          field("Year", p, "year"), field("Role", p, "role", { placeholder: "Solo artist" })),
        listField("Tools / software (comma separated)", p, "tools"),
        el("div", { class: "row-actions" },
          (() => { const c = el("input", { type: "checkbox" }); c.checked = !!p.featured; c.onchange = () => { p.featured = c.checked; dirty(); }; return el("label", { class: "check" }, c, "Featured on homepage"); })(),
          (() => { const c = el("input", { type: "checkbox" }); c.checked = !p.hidden; c.onchange = () => { p.hidden = !c.checked; dirty(); }; return el("label", { class: "check" }, c, "Visible on site"); })())),
      card("Text",
        field("Short summary (cards & SEO)", p, "summary", { textarea: true, rows: 2 }),
        field("Intro (big lead text)", p, "intro", { textarea: true, rows: 3 }),
        field("Description", p, "description", { textarea: true, rows: 8, hint: "Empty line = new paragraph." })),
      card("Images", coverPick, el("h3", {}, "Gallery"), galWrap, drop),
      card("Development journey", mediaList(p.journey, { title: "", text: "", outcome: "", image: "" }, "Add step", (m) => [
        field("Outcome tag (optional)", m, "outcome", { placeholder: "Cancelled" }),
        imagePicker("Image (optional)", m, "image", { noPreview: true, clearable: true })], "text")),
      card("Playable prototypes", mediaList(p.playables, { title: "", caption: "", src: "" }, "Add prototype", (m) => [
        field("Web page to embed", m, "src", { placeholder: "https://… or prototypes/name/index.html" })])),
      card("Videos", mediaList(p.videos, { title: "", caption: "", src: "", poster: "" }, "Add video", (m) => [
        imagePicker("Video file", m, "src", { folder: "assets/video", accept: "video/mp4,video/webm", noPreview: true, hint: "MP4 (H.264), under 50 MB." }),
        imagePicker("Poster image (optional)", m, "poster", { noPreview: true, clearable: true })])),
      card("Documents", mediaList(p.documents, { title: "", caption: "", file: "", pages: [] }, "Add document", (m) => [
        imagePicker("PDF file", m, "file", { folder: "assets/files", accept: "application/pdf", noPreview: true, clearable: true, hint: "Under 20 MB." }),
        pagesEditor(m)])),
      card("Links (videos, itch.io, ArtStation…)", listEditor(p.links, [{ label: "Label", key: "label", placeholder: "Watch video" }, { label: "URL", key: "url", placeholder: "https://…" }], { label: "", url: "" }, { addLabel: "Add link" })),
    );

    const drawer = $("#drawer");
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    const close = () => {
      if (!p.title.trim()) {
        if (p._new) { S.data.projects.splice(S.data.projects.indexOf(p), 1); }
        else { alert("Give the project a title first."); return; }
        drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
        document.removeEventListener("keydown", esc); onClose && onClose(); return;
      }
      p.id = slug(p.id || p.title) || "project";
      // ensure unique id
      let base = p.id, n = 2;
      while (S.data.projects.some((x) => x !== p && x.id === p.id)) p.id = `${base}-${n++}`;
      delete p._new;
      drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
      $("#drawer-done").onclick = null; document.removeEventListener("keydown", esc);
      onClose && onClose();
    };
    const esc = (e) => { if (e.key === "Escape") close(); };
    $("#drawer-done").onclick = close;
    document.addEventListener("keydown", esc);
    setTimeout(() => body.querySelector("input").focus(), 350);
  }

  /* ---------------- Wire up ---------------- */
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    S.tab = b.dataset.tab; render(); $(".side").classList.remove("open");
  });
  $("#menu-btn").onclick = () => $(".side").classList.toggle("open");
  $("#save").onclick = publish;
  $("#logout").onclick = () => {
    if (S.dirty && !confirm("You have unpublished changes. Sign out anyway?")) return;
    localStorage.removeItem("pf_token"); sessionStorage.removeItem("pf_token"); S.dirty = false; location.reload();
  };
  addEventListener("beforeunload", (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ""; } });
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); if (S.dirty) publish(); } });

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter || $("#login-form .btn-primary"), err = $("#login-err");
    err.textContent = ""; btn.disabled = true; btn.textContent = "Checking…";
    try { await signIn($("#token").value.trim(), $("#remember").checked); }
    catch (x) { err.textContent = x.status === 401 ? "That token isn't valid or has expired." : x.message; }
    finally { btn.disabled = false; btn.textContent = "Sign in"; }
  });

  if (isLocalHost || location.protocol === "file:") {
    const b = $("#local-mode"); b.hidden = false;
    b.onclick = async () => { S.data = await J.load(); S.mode = "local"; start(); };
  }

  // auto sign-in with a remembered token
  const saved = localStorage.getItem("pf_token") || sessionStorage.getItem("pf_token");
  if (saved) signIn(saved, !!localStorage.getItem("pf_token")).catch(() => { localStorage.removeItem("pf_token"); sessionStorage.removeItem("pf_token"); });
})();
