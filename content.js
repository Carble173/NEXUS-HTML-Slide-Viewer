(() => {
  const $ = id => document.getElementById(id);
  const frame = $("site");
  const input = $("address");
  let history = [];
  let index = -1;
  let current = "";

  function normalize(raw) {
    let value = raw.trim();
    if (!value) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = "https://" + value;
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP and HTTPS addresses are supported.");
    return url.href;
  }
  function buttons() {
    $("back").disabled = index <= 0;
    $("forward").disabled = index < 0 || index >= history.length - 1;
  }
  function navigate(raw, record = true) {
    try {
      const url = normalize(raw);
      if (!url) return;
      current = url;
      input.value = url;
      $("welcome").hidden = true;
      $("notice").hidden = true;
      frame.style.display = "block";
      $("status").textContent = "Loading " + new URL(url).hostname;
      if (record) {
        history = history.slice(0, index + 1);
        history.push(url);
        index = history.length - 1;
      }
      buttons();
      frame.src = url;
    } catch (e) {
      $("status").textContent = e.message || "Enter a valid web address.";
    }
  }
  $("addressForm").addEventListener("submit", e => { e.preventDefault(); navigate(input.value); });
  $("back").addEventListener("click", () => { if (index > 0) navigate(history[--index], false); buttons(); });
  $("forward").addEventListener("click", () => { if (index < history.length - 1) navigate(history[++index], false); buttons(); });
  $("reload").addEventListener("click", () => { if (current) { $("status").textContent = "Reloading page"; frame.src = current; } });
  $("external").addEventListener("click", () => { if (current) window.open(current, "_blank", "noopener"); });
  document.querySelectorAll("[data-url]").forEach(b => b.addEventListener("click", () => navigate(b.dataset.url)));
  frame.addEventListener("load", () => {
    if (!current) return;
    $("status").textContent = "Page loaded — if it shows a refusal, that site blocks embedding.";
  });
})();