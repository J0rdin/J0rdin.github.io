# Jordin Johns — Portfolio

A fast static site for GitHub Pages: plain HTML, CSS and JavaScript, with no build step. All content lives in **`data/site.js`** and you edit it from the **admin panel** at `/admin/`.

## Structure

```
index.html            Home: hero, about, work grid with filters, expertise, journey, contact
project.html          Case-study page (project.html?id=church)
animation.html        Motion page: animation player (frame step, slow-mo, scrub, mirror)
animation/            Your animation videos (MP4)
projects.html         Redirects old links to index.html#work
data/site.js        ALL content: profile, stats, skills, projects…
assets/css/site.css   Styles
assets/js/core.js     Shared helpers and animations
assets/js/home.js     Homepage rendering and the interactive hero
assets/js/project.js  Project page, gallery and lightbox
assets/js/motion.js   Motion page player
assets/images/        Your images (keep the existing ones)
admin/                Admin panel (owner only)
tools/serve.ps1       Local preview server
```

## Publishing changes

This folder is a git copy of https://github.com/j0rdin/j0rdin.github.io. Content edits are easiest in the **admin panel**, which publishes straight to GitHub. For code or design changes made in this folder, run:

```powershell
git add -A
git commit -m "Describe the change"
git push
```

GitHub Pages redeploys in about a minute. The old pages in `projects/` (Flipside, Impale, Project DN, Bike Ride Simulator) are from an earlier version of the site and still use `styles.css` and `script.js`, so keep those two files while those pages exist.

## Admin panel: https://j0rdin.github.io/admin/

The admin page is public, but it can only make changes with a GitHub token that has write access to this repo. It also checks that the token belongs to **j0rdin**, so nobody else can sign in.

**Create your token (one time):**
1. GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate new token.
2. Repository access: **Only select repositories** → `j0rdin.github.io`.
3. Permissions → Repository permissions → **Contents: Read and write**.
4. Copy the token and paste it on the admin sign-in page. Tick "Remember on this device" only on your own devices.

**What you can do:**
- Add, edit, reorder, feature, hide (draft) or delete projects.
- Add, replace, reorder or hide animation videos (MP4, under 50 MB) on the Animations tab.
- Add a development journey, playable prototypes, videos and PDF documents to a project (in the project editor). Prototypes are web pages, such as the ones in `prototypes/`; Adobe XD files have to be converted first.
- Upload gallery images by drag and drop. They're converted to WebP and resized automatically.
- Edit your hero, about text, stats, skills, tools, experience, education, social links, categories, accent colour and contact form endpoint.
- Click **Publish changes** (or press Ctrl+S). Each publish is a git commit, so you can always roll back on GitHub.

If a token leaks, revoke it on GitHub right away and create a new one.

## Preview locally

```powershell
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```
Then open http://localhost:5500 — or just double-click `index.html`. Locally, the admin panel has a "Local preview mode" that downloads `site.js` instead of publishing.

## Contact form

By default the form opens the visitor's email app. To receive messages directly, create a free form at https://formspree.io and paste its endpoint into **Admin → Settings → Contact form**.
