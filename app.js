(() => {
  const $ = id => document.getElementById(id);
  const frame = $("webFrame"), input = $("addressInput");
  let historyList = [], historyIndex = -1, activeUrl = "";
  const setStatus = (label, state) => { $("pageLabel").textContent = label || "New tab"; $("pageState").textContent = state || ""; };
  const setMessage = message => $("footerMessage").textContent = message;
  function normalizeAddress(raw) {
    let value = raw.trim();
    if (!value) return "";
    if (!/^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(value)) {
      if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#].*)?$/i.test(value)) value = "http://" + value;
      else if (/^[^\s.]+$/.test(value)) value = "https://www.bing.com/search?q=" + encodeURIComponent(value);
      else value = "https://" + value;
    }
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP and HTTPS websites are supported.");
      return url.href;
    } catch (error) { throw new Error(error.message || "Enter a valid website address."); }
  }
  function updateButtons() {
    $("backBtn").disabled = historyIndex <= 0;
    $("forwardBtn").disabled = historyIndex >= historyList.length - 1;
  }
  function navigate(raw, addHistory = true) {
    let url;
    try { url = normalizeAddress(raw); if (!url) return; }
    catch (error) { setMessage(error.message); input.focus(); return; }
    $("welcome").style.display = "none";
    $("blockedMessage").hidden = true;
    frame.style.display = "block";
    activeUrl = url;
    input.value = url;
    setStatus(new URL(url).hostname, "LOADING WEBSITE");
    $("connectionStatus").textContent = "CONNECTING";
    setMessage("Loading " + url);
    if (addHistory) {
      historyList = historyList.slice(0, historyIndex + 1);
      historyList.push(url);
      historyIndex = historyList.length - 1;
    }
    updateButtons();
    frame.src = url;
  }
  $("addressForm").addEventListener("submit", event => { event.preventDefault(); navigate(input.value); });
  $("backBtn").addEventListener("click", () => { if (historyIndex > 0) { historyIndex--; navigate(historyList[historyIndex], false); updateButtons(); } });
  $("forwardBtn").addEventListener("click", () => { if (historyIndex < historyList.length - 1) { historyIndex++; navigate(historyList[historyIndex], false); updateButtons(); } });
  $("reloadBtn").addEventListener("click", () => { if (activeUrl) { setStatus(new URL(activeUrl).hostname, "RELOADING"); frame.src = activeUrl; } });
  $("homeBtn").addEventListener("click", () => { frame.src = "about:blank"; frame.style.display = "none"; $("blockedMessage").hidden = true; $("welcome").style.display = "flex"; activeUrl = ""; input.value = ""; setStatus("New tab", "WAITING FOR ADDRESS"); $("connectionStatus").textContent = "READY"; setMessage("Ready to browse."); });
  $("openExternalBtn").addEventListener("click", () => { if (activeUrl) window.open(activeUrl, "_blank", "noopener"); });
  $("retryBtn").addEventListener("click", () => { if (activeUrl) navigate(activeUrl, false); });
  document.querySelectorAll("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url)));
  frame.addEventListener("load", () => {
    if (!activeUrl) return;
    $("connectionStatus").textContent = "VIEWER ACTIVE";
    setStatus(new URL(activeUrl).hostname, "PAGE LOADED");
    setMessage("The page has loaded. If the site shows a refusal message, it blocks embedded browsing.");
  });
  if (window.Office) Office.onReady(info => {
    if (info.host === Office.HostType.PowerPoint) {
      $("connectionStatus").textContent = "POWERPOINT CONNECTED";
      setMessage("NEXUS Web Viewer is running inside PowerPoint.");
    }
  });
})();