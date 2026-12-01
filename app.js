(() => {
  const $ = id => document.getElementById(id);
  const fileInput = $("projectFile"), frame = $("preview"), empty = $("emptyState");
  const insertBtn = $("insertBtn"), hint = $("hint");
  let projectName = "Website preview", currentHtml = "", zipFiles = new Map(), officeReady = false;
  const setHint = text => hint.textContent = text;
  const escapeScriptClose = s => s.replace(/<\/script/gi, "<\\/script");
  function showPreview(html, title) {
    currentHtml = html; projectName = title || "Website preview";
    frame.srcdoc = html; frame.style.display = "block"; empty.style.display = "none";
    $("projectTitle").textContent = projectName;
    $("address").textContent = "nexus-preview:// " + projectName;
    insertBtn.disabled = false;
    setHint("Preview loaded. Interactions run inside the preview frame.");
  }
  function injectAssets(html) {
    const base = new URL(".", location.href).href;
    const shim = '<base href="' + base + '"><meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">';
    return /<head[^>]*>/i.test(html) ? html.replace(/<head([^>]*)>/i, '<head$1>' + shim) : shim + html;
  }
  function injectCaptureBridge(html) {
    const closeTag = "</scr" + "ipt>";
    const bridge = '<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js">' + closeTag +
      '<script>window.addEventListener("message",async function(e){if(!e.data||e.data.type!=="NEXUS_CAPTURE")return;try{if(!window.html2canvas)throw new Error("Capture library did not load");var c=await html2canvas(document.body,{backgroundColor:"#ffffff",scale:1,useCORS:true,logging:false});parent.postMessage({type:"NEXUS_CAPTURE_RESULT",data:c.toDataURL("image/png")},"*")}catch(err){parent.postMessage({type:"NEXUS_CAPTURE_ERROR",message:err.message},"*")}});' + closeTag;
    const bodyEnd = html.toLowerCase().lastIndexOf("</body>");
    return bodyEnd >= 0 ? html.slice(0, bodyEnd) + bridge + html.slice(bodyEnd) : html + bridge;
  }
  async function loadZip(file) {
    if (!window.JSZip) throw new Error("The ZIP library did not load. Check your internet connection and reload.");
    const zip = await JSZip.loadAsync(file);
    zipFiles.clear();
    const entries = Object.values(zip.files).filter(x => !x.dir);
    for (const entry of entries) zipFiles.set(entry.name, await entry.async("blob"));
    const htmlEntry = entries.find(x => /(^|\/)index\.html?$/i.test(x.name)) || entries.find(x => /\.html?$/i.test(x.name));
    if (!htmlEntry) throw new Error("No HTML file was found in the ZIP. Include an index.html file.");
    let html = await htmlEntry.async("string");
    const folder = htmlEntry.name.includes("/") ? htmlEntry.name.slice(0, htmlEntry.name.lastIndexOf("/") + 1) : "";
    for (const [name, blob] of zipFiles) {
      const relative = name.startsWith(folder) ? name.slice(folder.length) : name;
      if (!relative || relative.includes("/")) continue;
      const url = URL.createObjectURL(blob);
      const escaped = relative.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp('(["\\'])' + escaped + '\\1', "g"), '"' + url + '"');
    }
    showPreview(injectCaptureBridge(injectAssets(html)), file.name.replace(/\.zip$/i, ""));
    $("fileMeta").textContent = entries.length + " files · " + file.name;
  }
  async function loadHtml(file) {
    const html = await file.text();
    showPreview(injectCaptureBridge(html), file.name);
    $("fileMeta").textContent = file.name;
  }
  fileInput.addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    try { if (/\.zip$/i.test(file.name)) await loadZip(file); else await loadHtml(file); }
    catch (err) { setHint(err.message); }
  });
  $("dropzone").addEventListener("dragover", e => { e.preventDefault(); $("dropzone").classList.add("drag"); });
  $("dropzone").addEventListener("dragleave", () => $("dropzone").classList.remove("drag"));
  $("dropzone").addEventListener("drop", e => { e.preventDefault(); $("dropzone").classList.remove("drag"); const f=e.dataTransfer.files[0]; if(f){const dt=new DataTransfer();dt.items.add(f);fileInput.files=dt.files;fileInput.dispatchEvent(new Event("change"));} });
  $("refreshBtn").addEventListener("click", () => { if(currentHtml) frame.srcdoc=currentHtml; });
  $("resetBtn").addEventListener("click", () => { frame.srcdoc="";frame.style.display="none";empty.style.display="flex";insertBtn.disabled=true;currentHtml="";$("projectTitle").textContent="Your project preview";$("fileMeta").textContent="No project loaded";setHint("Import a ZIP to start previewing."); });
  $("openTabBtn").addEventListener("click", () => { if(currentHtml){const w=window.open();if(w){w.document.open();w.document.write(currentHtml);w.document.close();}} });
  function requestPreviewCapture() {
    return new Promise((resolve, reject) => {
      const listener = event => {
        if (event.source !== frame.contentWindow || !event.data) return;
        if (event.data.type === "NEXUS_CAPTURE_RESULT") { window.removeEventListener("message", listener); resolve(event.data.data.split(",")[1]); }
        if (event.data.type === "NEXUS_CAPTURE_ERROR") { window.removeEventListener("message", listener); reject(new Error(event.data.message || "Preview capture failed")); }
      };
      window.addEventListener("message", listener);
      frame.contentWindow.postMessage({type:"NEXUS_CAPTURE"}, "*");
      window.setTimeout(() => { window.removeEventListener("message", listener); reject(new Error("The preview did not respond to the capture request.")); }, 20000);
    });
  }
  async function insertSnapshot() {
    if (!officeReady || !window.Office || !Office.context || !Office.context.document) {
      setHint("Standalone preview mode: open this add-in inside PowerPoint to insert a slide snapshot.");
      return;
    }
    try {
      const data = await requestPreviewCapture();
      await new Promise((resolve,reject) => Office.context.document.setSelectedDataAsync(data,{coercionType:Office.CoercionType.Image},r => r.status===Office.AsyncResultStatus.Succeeded?resolve():reject(r.error)));
      setHint("Snapshot inserted at the current selection in the slide.");
    } catch(err) { setHint("Could not insert snapshot: " + err.message); }
  }
  insertBtn.addEventListener("click", insertSnapshot);
  if (window.Office) Office.onReady(info => {
    if (info.host === Office.HostType.PowerPoint) {
      officeReady=true; $("officeStatus").textContent="Connected to PowerPoint";
      setHint("PowerPoint connected. Import a website and insert a slide snapshot.");
    }
  });
})();