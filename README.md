# NEXUS HTML Slide Viewer

A static Office web add-in for PowerPoint Desktop. It imports a website ZIP, previews its HTML in a task pane, and can insert a captured preview image into the selected slide.

## Project files
- `index.html`, `styles.css`, `app.js`: web app
- `manifest.xml`: Office task-pane manifest

## Publish the web app with GitHub Pages
1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main**, folder **/(root)**, then **Save**.
4. Wait for GitHub Pages to report that the site is published.
5. The web app address will be `https://carble173.github.io/NEXUS-HTML-Slide-Viewer/`.

## PowerPoint installation
The manifest points to the GitHub Pages site. PowerPoint Desktop still requires a supported and permitted Office add-in deployment method. A GitHub Pages URL is the add-in's web content address; it is **not** itself a Trusted Add-in Catalog URL. The Trusted Add-in Catalog setting normally expects a supported catalog location, such as an organization's SharePoint catalog or a network share. If **Upload My Add-in** or the required catalog controls are disabled by organization policy, ask the Microsoft 365/PowerPoint administrator to approve deployment. Do not attempt to bypass those controls.

## Use
1. Open the add-in in PowerPoint.
2. Import a ZIP containing an `index.html` (or another HTML file) and its related assets.
3. Preview it in the task pane.
4. Choose **Insert snapshot into slide** to add a static image of the preview at the current slide selection.

## Notes and limitations
- The preview is interactive inside the task pane; the inserted slide image is static.
- ZIP imports are intended for small front-end website projects. External libraries and remote resources need an internet connection.
- Some browser features and third-party resources may be restricted by the Office add-in sandbox.
- This is a client-side preview tool, not a full browser engine or a converter that turns arbitrary websites into editable PowerPoint objects.
