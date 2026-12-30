(() => {
  const $ = selector => document.querySelector(selector);
  const fr = document.documentElement.lang === "fr";
  const say = (english, french) => fr ? french : english;
  const form = $("#visit");
  const fields = form.elements;
  const query = new URLSearchParams(location.search);
  const range = Number(form.dataset.days);
  const size = 5;
  const dayMs = 86400000;
  const fmt = (date, options) => new Intl.DateTimeFormat(fr ? "fr-CH" : "en-GB", {timeZone:"UTC", ...options}).format(date);
  const getToday = () => new Intl.DateTimeFormat("sv-SE", {
    timeZone:"Europe/Zurich", year:"numeric", month:"2-digit", day:"2-digit"
  }).format(new Date());
  const getDate = days => new Date(Date.parse(today) + days * dayMs);
  let today, offset, downloadUrl;

  function renderDates() {
    const first = getDate(offset + 1);
    const last = getDate(offset + size);
    const title = {month:"short", year:"numeric"};
    const shared = first.getUTCMonth() === last.getUTCMonth();
    const start = first.getUTCFullYear() === last.getUTCFullYear() ? {month:"short"} : title;
    $("#month-label").textContent = shared ? fmt(first,{month:"long", year:"numeric"})
      : fmt(first,start) + " – " + fmt(last,title);
    $("#earlier").disabled = offset === 0;
    $("#later").disabled = offset + size >= range;
    const dates = $("#dates");
    dates.querySelectorAll("label").forEach(el => el.remove());
    for (let i=1; i<=size; i++) {
      const date = getDate(offset+i);
      const label = document.createElement("label");
      const input = document.createElement("input");
      const span = document.createElement("span");
      input.type = "radio";
      input.name = "date";
      input.value = date.toISOString().slice(0,10);
      input.setAttribute("aria-label", fmt(date,{dateStyle:"full"}));
      input.checked = i === 1;
      const number = document.createElement("b");
      number.textContent = fmt(date,{day:"2-digit"});
      span.append(fmt(date,{weekday:"short"}), number);
      label.append(input,span);
      dates.append(label);
    }
  }
  function start() {
    form.reset();
    if ([...fields.home.options].some(o=>o.value === query.get("home"))) fields.home.value = query.get("home");
    if (query.get("format") === "video") fields.format.value = "video";
    today = getToday();
    offset = 0;
    renderDates();
    $(".booking-intro").hidden = false;
    $("#receipt").hidden = true;
    $("#form-error").hidden = true;
    form.hidden = false;
    stage(false);
  }
  function stage(contact) {
    $("#visit-options").hidden = contact;
    $("#visit-contact").hidden = !contact;
    $("#step-count").textContent = contact ? "02 / 02" : "01 / 02";
  }
  function bringIntoView(selector) {
    $(selector).focus({preventScroll:true});
    const booking = $(".booking").getBoundingClientRect();
    if (booking.top < 0 || booking.bottom > innerHeight) $(".booking").scrollIntoView({block:"start"});
  }
  function chooseDate(step) {
    offset = Math.min(range-size,Math.max(0,offset+step*size));
    renderDates();
    if (document.activeElement === document.body) fields.date[0].focus({preventScroll:true});
  }
  $("#earlier").addEventListener("click", () => chooseDate(-1));
  $("#later").addEventListener("click", () => chooseDate(1));
  $("#continue").addEventListener("click", () => {
    if (today !== getToday()) {
      today = getToday();
      offset = 0;
      renderDates();
      return;
    }
    const home = fields.home.selectedOptions[0].textContent.split(" · ")[0];
    const format = fields.format.value === "video" ? say("Video tour","Visite vidéo") : say("In person","Sur place");
    $("#chosen-place").textContent = home + " · " + format;
    $("#chosen-time").textContent = fmt(new Date(fields.date.value),{dateStyle:"medium"})
      + " · " + fields.time.value + " (Verbier)";
    stage(true);
    bringIntoView("input[name=name]");
  });
  $("#edit").addEventListener("click", () => {
    stage(false);
    bringIntoView("input[name=format]:checked");
  });
  $("#another").addEventListener("click", () => {
    start();
    bringIntoView("input[name=format]:checked");
  });
  fields.name.addEventListener("input", () => fields.name.setCustomValidity(""));

  function finish(data, ref) {
    $(".booking-intro").hidden = form.hidden = true;
    $("#receipt").hidden = false;
    $("#receipt h2").textContent = ref ? say("Request saved.","Demande enregistrée.") : say("Your draft is ready.","Votre brouillon est prêt.");
    $("#receipt-copy").textContent = ref
      ? say("This demo request was recorded locally. No appointment has been booked and no email was sent.","Cette demande de démonstration a été enregistrée localement. Aucune visite n’a été réservée et aucun e-mail n’a été envoyé.")
      : say("This is a static preview. Save a copy of your request below. Nothing has been submitted.","Cet aperçu est statique. Enregistrez une copie de votre demande. Aucune information n’a été envoyée.");
    const details = $("#chosen-place").textContent + "\n" + $("#chosen-time").textContent;
    $("#receipt-details").textContent = details;
    $("#reference").textContent = ref ? say("Reference ","Référence ") + ref : "";
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    const note = [say("QUPER — Viewing request", "QUPER — Demande de visite"), details, data.name, data.email, data.message, $("#reference").textContent, $("#receipt-copy").textContent].filter(Boolean).join("\n\n");
    downloadUrl = URL.createObjectURL(new Blob([note], {type:"text/plain;charset=utf-8"}));
    $("#save-draft").href = downloadUrl;
    bringIntoView("#receipt h2");
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if ($("#visit-contact").hidden || $("#send").disabled) return;
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim()) {
      fields.name.setCustomValidity(say("Please enter a name.","Veuillez saisir un nom."));
      fields.name.reportValidity();
      return;
    }
    const error = $("#form-error");
    error.hidden = true;
    $("#send").disabled = $("#edit").disabled = true;
    $("#send").firstChild.textContent = say("Saving… ","Enregistrement… ");
    form.setAttribute("aria-busy","true");
    try {
      if (location.protocol === "file:") return finish(data);
      const response = await fetch(form.action, {
        method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify(data), signal:AbortSignal.timeout(12000)
      });
      if ([404,405,501].includes(response.status)) return finish(data);
      const reply = await response.json();
      if (response.status === 201 && reply.reference) return finish(data,reply.reference);
      error.textContent = say(reply.error || "We couldn’t save the request. Please try again.","Vérifiez votre adresse e-mail et la date choisie, puis réessayez.");
      error.hidden = false;
    } catch {
      error.textContent = say("We couldn’t verify your request. Please check your connection and try again.","Nous n’avons pas pu vérifier votre demande. Vérifiez votre connexion et réessayez.");
      error.hidden = false;
    } finally {
      $("#send").disabled = $("#edit").disabled = false;
      $("#send").firstChild.textContent = say("Request a viewing ","Demander une visite ");
      form.removeAttribute("aria-busy");
    }
  });
  // Keep non-identifying selections when moving to the other language.
  for (const item of document.querySelectorAll("[data-lang]")) {
    item.addEventListener("click", () => {
      const next = new URL(item.href);
      next.search = new URLSearchParams({home:fields.home.value, format:fields.format.value, date:fields.date.value, time:fields.time.value});
      item.href = next;
    });
  }
  start();
  if (query.has("date")) {
    const gap = (Date.parse(query.get("date")) - Date.parse(today)) / dayMs;
    if (Number.isInteger(gap) && gap > 0 && gap <= range) {
      offset = Math.floor((gap - 1) / size) * size;
      renderDates();
      fields.date[gap - offset - 1].checked = true;
    }
  }
  if ([...fields.time].some(option => option.value === query.get("time"))) fields.time.value = query.get("time");
})();
