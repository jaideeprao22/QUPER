import { homes } from "./content.mjs";
import { icon, link } from "./layout.mjs";
import { times, dateRange } from "./schedule.mjs";

export const viewing = {
  page:"viewing", title:"Book a viewing",
  description:"Request a private viewing in Verbier or a guided video tour. Choose a residence, a date and a preferred time in Switzerland.",
  main: `<main id="main" class="viewing-layout">
    <picture class="viewing-photo">
      <source media="(max-width: 860px)" srcset="assets/images/tower.webp">
      <img width="941" height="1672" src="assets/images/tower-portrait.webp" alt="The terraces of QUPER among the firs of Verbier at dusk" fetchpriority="high">
    </picture>
    <div class="booking">
      <div class="booking-intro">
        <p class="overline">Private visits <span id="step-count">01 / 02</span></p>
        <h1>Book a <em>viewing</em></h1>
      </div>
      <noscript>Enable JavaScript to choose your preferred date and request a tour.</noscript>
      <form id="visit" hidden data-days="${dateRange}" method="post" action="api/viewings">
        <section id="visit-options" aria-label="Your visit">
          <fieldset class="choices visit-kind">
            <legend class="visually-hidden">Viewing format</legend>
            <label><input type="radio" name="format" value="person" checked><span>${icon('pin')} In person</span></label>
            <label><input type="radio" name="format" value="video"><span>${icon('screen')} Video tour</span></label>
          </fieldset>
          <label class="field">Residence<select name="home">
            <option value="all">All residences</option>
            ${homes.map(h=>`<option value="${h.id}">${h.name} · ${h.beds} bedrooms</option>`).join("")}
          </select></label>
          <div class="date-carousel">
            <div class="date-nav"><span id="month-label" aria-live="polite"></span>
              <button id="earlier" type="button" aria-label="Earlier dates">${icon('back')}</button>
              <button id="later" type="button" aria-label="Later dates">${icon('arrow')}</button>
            </div>
            <fieldset class="choices" id="dates"><legend class="visually-hidden">Preferred date</legend></fieldset>
          </div>
          <fieldset class="time-set"><legend>Preferred time <small>Local time in Verbier</small></legend>
            <div class="choices">${times.map((time,i)=>`<label><input type="radio" name="time" value="${time}" ${i===0?'checked':''}><span>${time}</span></label>`).join("")}</div>
          </fieldset>
          <button class="button dark" type="button" id="continue">Continue ${icon('arrow')}</button>
        </section>
        <section id="visit-contact" aria-label="Your details" hidden>
          <div class="review"><div><p id="chosen-place"></p><p id="chosen-time"></p></div>
          <button id="edit" type="button">Edit</button></div>
          <label class="field">Full name<input name="name" type="text" required maxlength="100" autocomplete="name" placeholder="Alex Morgan"></label>
          <label class="field">Email address<input type="email" name="email" required maxlength="254" autocomplete="email" placeholder="alex@example.com"></label>
          <label class="field"><span>Message <small>Optional</small></span><textarea name="message" maxlength="1200" rows="3" placeholder="Anything you’d like us to prepare?"></textarea></label>
          <p class="notice">Demo only. Use sample details. Requests are saved locally on the site server. No emails are sent or visits confirmed.</p>
          <p id="form-error" role="alert" hidden></p>
          <button type="submit" class="button dark" id="send">Request a viewing ${icon('diagonal')}</button>
        </section>
      </form>
      <section id="receipt" hidden>
        <span class="circle">${icon("check")}</span>
        <h2 tabindex="-1"></h2>
        <p id="receipt-copy"></p>
        <p id="receipt-details"></p>
        <p id="reference"></p>
        <div class="receipt-actions">
          <a id="save-draft" class="button dark" download="QUPER-viewing.txt">Save details ${icon("download")}</a>
          ${link("Return to tour","index.html","outline","arrow")}
        </div>
        <button type="button" class="line-link" id="another">Start another request ${icon('replay')}</button>
      </section>
    </div>
  </main>`
};
