import {icon, button, photo, number} from "./ui.mjs";
import {cover, invite, panel} from "./layout.mjs";
import {checks,stages,studies} from "../scripts/catalog.js";

export const options = values=>Object.entries(values).map(([id,label])=>`<option value="${id}">${label}</option>`).join("");

function indexPage(ctx) {
  const {url,areas,stages}=ctx;
  const title="Study register";
  return {page:"studies",title,script:"studies",
    description:"Find quantum computing studies by title, author, journal, research area or stage. Save records and export your results.",
    main:`<main id="main">
      ${cover(ctx,"processor","Quantum computing",title)}
      <div class="listing page-block">
        <noscript>Enable JavaScript to search the register.</noscript>
        <nav class="views" aria-label="Collections">
          <a href="${url("studies")}" data-view="all">All studies</a>
          <a href="${url("studies")}?saved=1" data-view="saved">Saved <span id="saved-number"></span></a>
        </nav>
        <form class="filters" id="filters" role="search">
          <label class="field find"><span>Search</span>
             <span class="input-wrap">${icon("search")}<input type="search" name="q" autocomplete="off" placeholder="Title, author, journal or ID"></span>
          </label>
          <label class="field"><span>Research area</span><span class="select"><select name="area"><option value="">All areas</option>${options(areas)}</select>${icon("chevron")}</span></label>
          <label class="field"><span>Stage</span><span class="select"><select name="stage"><option value="">All stages</option>${options(stages)}</select>${icon("chevron")}</span></label>
          <label class="field"><span>Sort by</span><span class="select"><select name="sort">
            <option value="latest">Newest</option><option value="earliest">Oldest</option>
            <option value="title">Title A–Z</option>
          </select>${icon("chevron")}</span></label>
        </form>
        <div class="result-info">
          <p role="status" id="results-count">Loading studies…</p>
          <button id="reset" type="button" hidden>Clear filters</button>
          <button class="text-link" id="export" type="button" disabled>${icon("download")}Export CSV</button>
        </div>
        <div id="results"></div>
        <nav id="pagination" aria-label="Pages"></nav>
        <template id="entry">
          <article class="entry">
            <div class="entry-meta"><span class="study-id"></span><span class="status"></span></div>
            <div class="entry-body"><p class="subject"></p><h2><a class="study-title"></a></h2><p class="byline"></p></div>
            <time></time>
            <button type="button" class="save circle" data-save="">${icon("save")}</button>
          </article>
        </template>
      </div>
    </main>`};
}

function studyPage(ctx) {
  const {url}=ctx;
  return {page:"study",script:"record",title:"Study record",
    description:"Read a study summary, look up the team and cite the record.",
    main:`<main id="main" class="record page-block">
      <a class="text-link" id="back-list" href="${url("studies")}">${icon("back")} Study register</a>
      <div id="waiting" role="status"><h1>Study record</h1><p>Loading…</p></div>
      <noscript>Enable JavaScript to load this record.</noscript>
      <article hidden id="record">
        <div class="identity"><span class="study-id"></span><span class="status"></span><span class="origin"></span></div>
        <h1></h1><p class="byline"></p>
        <div class="record-actions">
          <button class="text-link save" data-save="">${icon("save")}<span>Save study</span></button>
          <button class="text-link" id="copy-link">${icon("copy")} Copy link</button>
          <button class="text-link" data-open="citation" aria-haspopup="dialog">${icon("cite")} Cite study</button>
          <span class="feedback" id="copy-feedback" role="status"></span>
        </div>
        <div class="record-layout">
          <div class="abstract"><h2>In plain words</h2><p id="summary"></p>
            <div id="keywords">
              <h3>People and data</h3><p id="people"></p>
              <h3>Quantum computer</h3><p id="hardware"></p>
              <h3>Main result (AUC)</h3><p id="result"></p>
            </div>
            <a class="line-link" hidden id="doi" target="_blank" rel="noopener noreferrer"><span></span>${icon("diagonal")}</a>
          </div>
          <aside class="metadata">
            <dl><div><dt>Research area</dt><dd id="meta-area"></dd></div>
              <div><dt>Published</dt><dd id="published"></dd></div></dl>
            <h3>Checks</h3><dl>${checks.map((label,i)=>`<div><dt>${label}</dt><dd id="check-${i}"></dd></div>`).join("")}</dl>
          </aside>
        </div>
        <section class="related"><h2>Related studies</h2><div></div></section>
      </article>
      ${panel("citation","Cite this study",`<p id="reference"></p>
        <div class="actions"><button class="button dark" id="copy-citation">Copy citation${icon("copy")}</button>
        <a class="button outline" id="bib" download>BibTeX ${icon("download")}</a></div><p class="feedback" id="citation-note" role="status"></p>`)}
    </main>`};
}

const email='<a href="mailto:info@clinoble.com">info@clinoble.com</a>';
const policy=`The founder, Dr. Jaideep Rao M., checks every entry against the paper before it is listed. The list is updated on 31 December every year, after a search of PubMed, OpenAlex, arXiv and medRxiv. The founder's own studies are scored only by an outside doctor or researcher. Corrections: ${email}.`;
const founder=`MBBS, MD Community Medicine; Director, Clinoble Innovations, Hyderabad; Assistant Professor, Community Medicine, MNR Medical College & Hospital, Sangareddy.`;

function editorial(ctx,about) {
  const {url}=ctx;
  const title=about?"About QUPER":"Guidelines";
  return {page:about?"about":"guide",title,description:"How QUPER checks and lists health studies run on real quantum computers.",
    main:`<main id="main">
      ${cover(ctx,about?"spire":"cryostat",about?"The register":"For researchers",title)}
      <div class="about page-block">
        <section class="about-intro"><h2>Quantum Unified Patient Evidence Registry</h2>
          <div><p>${policy}</p><p><strong>Dr. Jaideep Rao M.</strong><br>${founder}</p>
          <p>Permanent copy: <a href="https://doi.org/10.5281/zenodo.25781900">https://doi.org/10.5281/zenodo.25781900</a></p>
          <p>Licence: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
          ${button(url(about?"studies":"register"),about?"Browse studies":"Suggest a study","dark","diagonal")}</div>
        </section>
        ${about?`<section class="topic"><a class="topic-image" href="index.html#tour" aria-label="Tower tour">${photo("quantum-hall")}<span>${icon("play")}</span></a>
        <div class="topic-copy"><h2>Inside the tower</h2>${button("index.html#tour","Play tour","dark","play")}</div></section>`:""}
        ${[["Checks",checks],["Stages",Object.values(stages)]].map(([heading,items])=>`<section class="faq"><h2>${heading}</h2><ul>${items.map(item=>`<li>${item}</li>`).join("")}</ul></section>`).join("")}
        ${about?`<section id="privacy" class="faq"><h2>Data &amp; privacy</h2><div>
          <p>Search and filtering happen in your browser. Saved study IDs stay in this browser’s local storage until you remove them or clear site data. Search terms and filters can appear in page URLs, browser history and links you share.</p>
          <p>GitHub Pages hosts this site and may log web requests, including IP addresses. The suggestion button opens your email app. Only send the paper’s link. Do not send patient records or personal medical information.</p>
          <p>This website counts visits with Cloudflare Web Analytics. It records the page opened, the website you came from, your country, your browser and type of device, and how fast the page loaded. It uses no cookies and stores nothing on your device. Cloudflare receives your internet address when a page opens and then discards it. I see totals only.</p>
        </div></section>`:""}
      </div></main>`};
}

export function pages(ctx) {
  const {url,areas}=ctx;
  const areaPage={page:"areas",title:"Research areas",description:Object.values(areas).join(", "),
    main:`<main id="main">${cover(ctx,"photons","Inside the tower","Research areas")}
      <div class="topics page-block">${studies.map(({id,area,title},i)=>{
        const address="study.html?id="+id;
        return `<section class="topic" id="${area}">
          <a href="${address}" class="topic-image" aria-label="${title}">${photo(["quantum-hall","processors","operations"][i])}<span>${icon("diagonal")}</span></a>
          <div class="topic-copy"><p class="eyebrow">${id}</p><h2>${areas[area]}</h2><p>${title}</p>
          <div class="actions">${button(url("studies")+"?area="+area,"View studies")}<a class="line-link" href="${address}">Read study ${icon("arrow")}</a></div></div></section>`;
      }).join("")}</div>${invite(ctx)}</main>`};
  return [indexPage(ctx),studyPage(ctx),areaPage,editorial(ctx,false),editorial(ctx,true)];
}
