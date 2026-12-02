# NEXUS Slide Browser

This repository now contains two separate PowerPoint add-in manifests:

- `manifest.xml` — the original task-pane web viewer.
- `content-manifest.xml` — the new PowerPoint **content add-in**, designed to insert the NEXUS browser directly onto a slide.

## Slide Browser files
- `content.html` — content add-in page.
- `content.css` — slide-sized browser interface.
- `content.js` — address bar and navigation logic.
- `content-manifest.xml` — PowerPoint ContentApp manifest.

## Install the slide content add-in
1. Wait for GitHub Pages to publish the latest commit.
2. Download `content-manifest.xml`.
3. In PowerPoint Desktop, use **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** (if this option is available).
4. Select `content-manifest.xml`.
5. Insert **NEXUS Slide Browser**. It should appear as a resizable object on the current slide.

## Important limitations
- This is a PowerPoint content add-in, not a `.ppa` or `.ppam` VBA add-in.
- The content add-in is a web component embedded in the slide document. It is not a native Edge browser object.
- Websites that send anti-embedding headers such as `X-Frame-Options` or restrictive CSP `frame-ancestors` may refuse to load inside the viewer. This cannot be overridden by the add-in.
- This project has been committed to GitHub, but it still needs to be installed and tested in the user's PowerPoint environment.
