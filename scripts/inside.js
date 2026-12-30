(() => {
  const fr = document.documentElement.lang==="fr";
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const ordinary = e => !(e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.button);
  for (const link of $$("[data-plan]")) {
    link.addEventListener("click", e => {
      if (!ordinary(e)) return;
      e.preventDefault();
      $("#plan-" + link.dataset.plan).showModal();
    });
  }

  for (const zoom of $$(".zoom-plan")) {
    const drawing = zoom.previousElementSibling;
    function resize(large) {
      zoom.setAttribute("aria-pressed", String(large));
      zoom.querySelector("span").textContent = large ? (fr ? "Réduire" : "Fit plan") : (fr ? "Agrandir" : "Zoom in");
      drawing.classList.toggle("zoomed", large);
      drawing.tabIndex = large ? 0 : -1;
      drawing.scrollTo(0, 0);
    }
    resize(false);
    zoom.addEventListener("click", () => resize(!drawing.classList.contains("zoomed")));
    zoom.closest("dialog").addEventListener("close", () => resize(false));
  }

  const planId = new URLSearchParams(location.search).get("plan");
  const plan = planId && document.getElementById("plan-" + planId);
  if (plan?.classList.contains("plan-dialog")) {
    plan.showModal();
    const url = new URL(location.href);
    url.searchParams.delete("plan");
    history.replaceState(history.state, "", url);
  }

  const viewer = $("#viewer");
  if (viewer) {
    const links = $$("[data-image]");
    const image = viewer.querySelector("img");
    const buttons = [...viewer.querySelectorAll("[data-step]")];
    const activeLinks = () => links.filter(link => !link.closest("figure").hidden);
    let item, start;
    function show(link) {
      item = link;
      image.alt = link.closest("figure").querySelector("img").alt;
      image.src = link.href;
      const visible = activeLinks();
      $("#viewer-caption").textContent = link.dataset.caption;
      $("#viewer-index").textContent = (visible.indexOf(link) + 1) + " / " + visible.length;
      buttons.forEach(button => button.hidden = visible.length < 2);
    }
    function step(delta) {
      const visible = activeLinks();
      const index = (visible.indexOf(item) + delta + visible.length) % visible.length;
      show(visible[index]);
    }
    for (const link of links) {
      link.addEventListener("click", e => {
        if (!ordinary(e)) return;
        e.preventDefault();
        show(link);
        viewer.showModal();
      });
    }
    for (const button of buttons) button.addEventListener("click", () => step(Number(button.dataset.step)));
    viewer.addEventListener("keydown", e => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    });
    image.addEventListener("touchstart", e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    image.addEventListener("touchend", e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(48, 1.5*Math.abs(dy))) step(dx < 0 ? 1 : -1);
      start = null;
    });
  }

  const filters = $$("[data-filter]");
  for (const button of filters) {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filters.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      let count = 0;
      for (const figure of $$("[data-group]")) {
        figure.hidden = category !== "All" && category !== figure.dataset.group;
        if (!figure.hidden) count++;
      }
      $("#gallery-count").textContent = count + (count === 1 ? " image" : " images");
    });
  }

  for (const link of $$("[data-level-link]")) {
    const floors = $$('[data-level="' + link.dataset.levelLink + '"]');
    const mark = on => floors.forEach(el => el.classList.toggle("highlight", on));
    link.addEventListener("pointerenter", () => mark(true));
    link.addEventListener("pointerleave", () => mark(false));
    link.addEventListener("focus", () => mark(true));
    link.addEventListener("blur", () => mark(false));
  }

  const pins = $$("[data-location]");
  for (const pin of pins) {
    const entry = $("#place-" + pin.dataset.location);
    const select = () => {
      if (entry.open) {
        for (const panel of $$(".area details")) {
          if (panel !== entry) panel.open = false;
        }
        pin.setAttribute("aria-current", "location");
      } else pin.removeAttribute("aria-current");
    };
    pin.addEventListener("click", e => {
      if (!ordinary(e)) return;
      e.preventDefault();
      entry.open = true;
      entry.querySelector("summary").focus({preventScroll:true});
      entry.scrollIntoView({block:"nearest"});
    });
    entry.addEventListener("toggle", select);
    if (location.hash === "#" + entry.id) entry.open = true;
    select();
  }
})();
