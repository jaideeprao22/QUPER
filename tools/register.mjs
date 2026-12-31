import {photo,icon,button} from "./ui.mjs";

export function register({url,navigation}) {
  return {page:"register",title:navigation.register,description:"Suggest a published health study for QUPER.",
    main:`<main id="main" class="registration">
      <div class="registration-photo">
        ${photo("spire","",true)}
        <div><h1>${navigation.register}</h1>
          <a href="${url("guide")}" class="line-link">Guidelines ${icon("arrow")}</a>
        </div>
      </div>
      <div class="workspace">
        <h2>Send a paper</h2>
        <p class="intro">Know a health study that ran on a real quantum computer? Email the paper's link to info@clinoble.com. The founder checks every suggestion against the paper before it is listed.</p>
        <div class="actions">${button("mailto:info@clinoble.com","Email the paper’s link","dark","diagonal")}</div>
      </div>
    </main>`};
}
