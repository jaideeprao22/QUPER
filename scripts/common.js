(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const french = document.documentElement.lang === "fr";

  document.documentElement.classList.add("enhanced");
  function open(id) {
    const old = $("dialog[open]");
    old?.close();
    const dialog = document.getElementById(id);
    if (id === "search") {
      search.value = "";
      search.dispatchEvent(new Event("input"));
    }
    if (id === "saved") updateSaved();
    dialog.showModal();
    dialog.scrollTop = 0;
    document.dispatchEvent(new Event("menuopen"));
  }
  for (const trigger of $$("[data-open]")) {
    trigger.addEventListener("click", () => open(trigger.dataset.open));
  }
  for (const modal of $$("dialog")) {
    modal.querySelector("[data-close]")?.addEventListener("click", () => modal.close());
    modal.addEventListener("click", event => {
      if (event.target.closest("a[href]") && modal.matches(".site-menu,.panel")) {
        modal.close();
        return;
      }
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right ||
          event.clientY<box.top || event.clientY>box.bottom) modal.close();
    });
  }
  window.addEventListener("pagehide", () => {
    for (const modal of $$("dialog[open]")) modal.close();
  });

  const search = $("#search input");
  const results = $$("#search-results a");
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"");
  search.addEventListener("input", () => {
    const words = normalize(search.value.trim()).split(/\s+/);
    for (const link of results) {
      const label = normalize(link.textContent);
      link.hidden = !words.every(word => label.includes(word));
    }
    $("#empty-search").hidden = results.some(link => !link.hidden);
    $("#search-results").scrollTop = 0;
  });
  search.addEventListener("keydown", e => {
    const hit = results.find(link => !link.hidden);
    if (e.key === "Enter" && hit) { e.preventDefault(); hit.click(); }
    if (e.key === "ArrowDown" && hit) { e.preventDefault(); hit.focus(); }
  });

  const key = "quper.chalets";
  const saved = new Set();
  function updateSaved() {
    try {
      const items = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(items)) {
        saved.clear();
        for (const item of items) saved.add(item);
      }
    } catch { /* Storage is optional in private browsing. */ }
    $$("[data-saved]").forEach(el => el.hidden = !saved.has(el.dataset.saved));
    $("#no-saved").hidden = !!$("#saved a[data-saved]:not([hidden])");
    $$("[data-save]").forEach(el => {
      el.setAttribute("aria-pressed",String(saved.has(el.dataset.save)));
    });
  }
  updateSaved();
  for (const button of $$("[data-save]")) {
    button.addEventListener("click", () => {
      const slug = button.dataset.save;
      if (!saved.delete(slug)) saved.add(slug);
      try { localStorage.setItem(key,JSON.stringify([...saved])); } catch { /* In-memory only. */ }
      updateSaved();
    });
  }
  window.addEventListener("storage", updateSaved);
  window.addEventListener("pageshow", updateSaved);
  for (const language of $$("[data-lang]")) {
    if ((language.dataset.lang === "fr") === french) language.setAttribute("aria-current","true");
    language.addEventListener("click", () => {
      const url = new URL(language.href);
      url.search = location.search;
      url.hash = location.hash;
      language.href = url;
    });
  }
})();
