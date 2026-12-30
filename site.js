(() => {
  "use strict";

  const get = selector => document.querySelector(selector);
  const menu = get(".menu");
  const links = get("#navigation");
  const panels = Array.from(document.querySelectorAll(".panel"));

  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
  }

  function showPage() {
    const page = panels.find(panel => "#" + panel.id === location.hash) || get("#contact");
    for (const panel of panels) panel.hidden = panel !== page;
    for (const link of links.querySelectorAll("a")) {
      if (link.hash === "#" + page.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    document.title = links.querySelector("[aria-current]").textContent + " — QUPER";
    closeMenu();
    window.scrollTo(0, 0);
  }

  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener("focusin", event => {
    if (!menu.contains(event.target) && !links.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });
  window.addEventListener("hashchange", showPage);
  // A second click on the current route shouldn't jump past the header.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      if (link.hash === location.hash) {
        event.preventDefault();
        showPage();
      }
    });
  });
  showPage();

  const services = get("#services");
  const options = Array.from(services.querySelectorAll("input"));
  const selected = () => options.filter(item => item.checked).map(item => item.value);
  const clear = get("#clear");
  const modal = get("#brief");
  const request = get("#request");
  const draft = get("#draft");
  const compose = get("#compose");
  const status = get("#draft [role=status]");

  function updateSelection() {
    const items = selected();
    clear.hidden = !items.length;
    get("#chosen").textContent = items.join(", ") || "General inquiry";
  }

  services.addEventListener("change", updateSelection);
  clear.addEventListener("click", () => {
    for (const option of options) option.checked = false;
    updateSelection();
    options[0].focus();
  });
  window.addEventListener("pageshow", updateSelection);
  updateSelection();

  function editBrief() {
    request.hidden = false;
    draft.hidden = true;
    status.textContent = "";
    modal.scrollTop = 0;
  }

  get("[data-inquire]").addEventListener("click", () => {
    updateSelection();
    editBrief();
    modal.showModal();
    request.elements.name.focus();
  });
  get(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.close();
  });
  get(".summary").addEventListener("click", () => {
    modal.close();
    options[0].focus();
  });

  // Names and messages stay in the browser. A draft is handed to the visitor's
  // mail client only when they activate the final link.
  request.addEventListener("submit", event => {
    event.preventDefault();
    const fields = new FormData(request);
    const name = fields.get("name").trim();
    const email = fields.get("email").trim();
    const message = fields.get("message").trim();
    if (!name || !message) {
      const field = name ? request.elements.message : request.elements.name;
      field.setCustomValidity("Please enter more than just spaces.");
      field.reportValidity();
      return;
    }
    const subject = "Project inquiry — " + (selected().join(", ") || "General");
    const body = "Hello QUPER,\n\n" + message + "\n\n" + name + "\n" + email;
    const address = get("#email").getAttribute("href");
    get("#recipient").textContent = address.slice("mailto:".length);
    get("#draft pre").textContent = subject + "\n\n" + body;
    compose.href = address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    request.hidden = true;
    draft.hidden = false;
    modal.scrollTop = 0;
    compose.focus({ preventScroll: true });
  });
  request.addEventListener("input", event => event.target.setCustomValidity(""));
  get("#edit").addEventListener("click", () => {
    editBrief();
    request.elements.message.focus();
  });
  get("#copy").addEventListener("click", async () => {
    const text = get("#draft pre");
    try {
      await navigator.clipboard.writeText(text.textContent);
      status.textContent = "Draft copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(text);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Draft selected. Use your device’s Copy command.";
    }
  });
})();
