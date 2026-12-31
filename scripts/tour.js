// The camera position is a fractional stop number. Derive every projection
// from that one number so a scroll can reverse at any point in a doorway.
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = matchMedia("(max-aspect-ratio: 1/1)");
const journey=$(".journey"), stage=$(".stage"), cut=$(".cut"), slab=$(".slab");
const opener=$(".opener"), finale=$(".finale"), travel=$(".travel"), rail=$(".rail");
const pause=$(".pause"), resume=$(".resume"), altitude=$("#altitude");
const stops=$$(".scene").map((el,i)=>({
  el, img:el.querySelector("img"), title:el.dataset.title, level:+el.dataset.floor,
  x:+el.dataset.x/100, y:+el.dataset.y/100, room:$('[data-room="'+i+'"]'),
  pin:$('.tag[data-index="'+i+'"]')
}));
const last=stops.length-1;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const blend=(a,b,t)=>a+(b-a)*t;
const pad=n=>String(n).padStart(2,"0");
const labels=$$(".rail button");
let w,h,range=0,current=-1,position=0,flight=null,requested=0,lastFrame;
let timer, settle, auto=false, previousScroll=0, direction=1;
const read=()=>clamp(scrollY/range)*last;
const write=p=>window.scrollTo(0,Math.round(p*range/last));

function measure() {
  const saved=range?position:null;
  w=stage.clientWidth; h=stage.clientHeight;
  journey.style.height=innerHeight+Math.round(h*last*1.07)+"px";
  range=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  for (const [i,s] of stops.entries()) {
    const mobile=i===0 && portrait.matches;
    const a=mobile?941/1672:1672/941;
    s.dw=Math.max(w,h*a);
    s.dh=Math.max(h,w/a);
    const ax=mobile?.5:i===last?(w<h?.93:.76):s.x;
    // Keep the crown clear of the navigation even on a panoramic display.
    const ay=i===0?(mobile?.47:w/h>1.82?clamp((s.dh*.219-h*.195)/(s.dh-h)):.65):.5;
    s.dx=(s.dw-w)*ax;
    s.dy=(s.dh-h)*ay;
    s.ox=s.dw*(mobile?.5:s.x)-s.dx;
    s.oy=s.dh*s.y-s.dy;
    Object.assign(s.img.style,{width:s.dw+"px",height:s.dh+"px",maxWidth:"none",transformOrigin:"0 0"});
    if (s.pin) {
      const pin=s.pin;
      pin.hidden=false;
      const width=pin.querySelector("span").offsetWidth;
      const half=width/2;
      const x=s.dw*(+pin.dataset.x/100)-s.dx;
      const y=s.dh*(+pin.dataset.y/100)-s.dy;
      const clearance=w-x-width-Math.max(112,w*.108);
      const side=w>h && w>=830 && clearance>=52;
      pin.classList.toggle("side",side);
      pin.style.setProperty("--leader",Math.min(w*.144,clearance)+"px");
      pin.style.left=(side?x:clamp(x,half+16,w-half-(w<580?43:75)))+"px";
      let tip=clamp(y,Math.min(h*.52,pin.offsetHeight+$(".site-header").offsetHeight+12),h*.7);
      if (!side && i===1) tip=h*.446;
      if (!side && i===2) tip=h*.61;
      pin.classList.toggle("below",i===2 && !side && h>570);
      pin.style.top=tip+"px";
      pin.hidden=true;
    }
  }
  if (saved!==null) write(saved);
  paint(position=saved??read());
}

// Project the uncut image at a given distance, with the optical axis through
// a chosen landmark. Crops, the door opening and the labels use one frame.
function project(s, scale=1, x=0, y=0, ox=s.ox, oy=s.oy) {
  const left=x+ox-(ox+s.dx)*scale;
  const top=y+oy-(oy+s.dy)*scale;
  s.img.style.transform="translate3d("+left.toFixed(2)+"px,"+top.toFixed(2)+"px,0) scale("+scale.toFixed(6)+")";
}

function enterHall(t) {
  const door=stops[1],room=stops[2];
  const step=ease(t);
  const cx=w/2;
  // On the entrance photograph the jambs are at x=566 and x=1105.
  // The threshold and lintel lie at y=710 and y=424 on the 1672x941 plate.
  const oy=door.dh*567/941-door.dy;
  const cy=blend(oy,h*.5,step);
  const magnify=1+2.85*step;
  const frontage=.324+.676*step;
  const hw=Math.min(door.dw*.159*magnify,room.dw*frontage*.5);
  const hh=Math.min(door.dh*.15*magnify,room.dh*frontage*.5);
  project(door,magnify,0,cy-oy,cx,oy);
  const clipping=[cy-hh,w-cx-hw,h-cy-hh,cx-hw].map(n=>Math.max(0,n).toFixed(1)+"px");
  room.el.style.clipPath="inset("+clipping.join(" ")+")";
  room.el.style.opacity=ease(t/.19);
  project(room,frontage,0,cy-h*.5,w*.5,h*.5);
}

function crossFloor(i,t) {
  const descending=i===0;
  const high=stops[descending?i:i+1], low=stops[descending?i+1:i];
  // A three-dimensional floor section passes the eye. The room beyond it
  // only occupies the portion of the view on its own side of that section.
  const y=descending ? 1.24-1.49*ease((t-.29)/.54) : -.24+1.48*ease((t-.085)/.82);
  const edge=clamp(y);
  high.el.style.clipPath="inset(0 0 "+(1-edge)*100+"% 0)";
  low.el.style.clipPath="inset("+edge*100+"% 0 0)";
  cut.hidden=y<-.23||y>1.23;
  slab.style.transform="translate3d(0,"+((y-.044)*h).toFixed(2)+"px,0)";
  if (descending) {
    const approach=ease(t/.54);
    const zoom=blend(1,portrait.matches?1.77:clamp(w/(high.dw*.18),2,5.6),approach);
    const oy=high.dh*.91-high.dy;
    const dx=(w/2-high.ox)*approach;
    project(high,zoom,dx,(h-oy)*approach-(1-edge)*h,high.ox,oy);
    project(low,1+.21*ease((1-t)/.77),0,.86*h*edge);
  } else {
    const exit=i===last-1;
    project(low,1+.15*ease(t),0,.79*h*edge);
    const zoom=1+(exit?1.08:.16)*ease(1-t);
    project(high,zoom,0,-(exit?.48:.77)*h*(1-edge));
  }
}

function select(i) {
  if (i===current) return;
  current=i;
  for (const b of $$("[data-go]")) {
    if (+b.dataset.go===i) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  }
  altitude.value=String(i);
  altitude.setAttribute("aria-valuetext",stops[i].title);
  $("#tour-status").textContent=stops[i].title+" · "+(i+1)+" / "+stops.length;
  $(".travel b").textContent=pad(i+1);
  travel.hidden=i===0 || i===last;
  $(".directory-trigger span").hidden=!travel.hidden;
}
function fade(el,alpha) {
  const hide=alpha<.001;
  if (el.hidden!==hide) el.hidden=hide;
  if (hide) return;
  if (el.inert!==(alpha<.4)) el.inert=alpha<.4;
  el.style.opacity=alpha;
}

function paint(p) {
  const at=Math.round(p);
  if (reduced.matches || Math.abs(p-at)<.001) p=at;
  if (at!==current) select(at);
  const i=Math.floor(p),t=p-i;
  const first=1-ease((p-.045)/.24);
  fade(opener,first);
  opener.style.transform="translateY("+(-26*(1-first))+"px)";
  fade(finale,ease((p-last+.34)/.305));
  stage.style.setProperty("--inside",1-first);
  rail.style.setProperty("--from",p/last*100+"%");
  for (const [k,s] of stops.entries()) {
    const needed=k===i || (k===i+1 && t>0);
    const distance=Math.abs(k-p);
    const alpha=1-ease((distance-.1)/.22);
    if (s.room) fade(s.room,alpha);
    if (s.pin) fade(s.pin,1-ease((distance-.038)/.135));
    if (s.el.hidden===needed) s.el.hidden=!needed;
    if (!needed) continue;
    s.el.style.opacity=1;
    s.el.style.clipPath="";
  }
  cut.hidden=true;
  if (!t) project(stops[i]);
  else if (!stops[i+1].img.naturalWidth) project(stops[i]);
  else if (i===1) enterHall(t);
  else crossFloor(i,t);
}

function schedule() {
  if (!requested) requested=requestAnimationFrame(draw);
}
function draw(now) {
  requested=0;
  const dt=Math.min(90,now-(lastFrame||now-16));
  lastFrame=now;
  let target;
  if (flight) {
    const t=clamp((now-flight.start)/flight.duration);
    target=position=blend(flight.startAt,flight.dest,ease(t));
    write(position);
    if (t>=1) {
      flight=null;
      if (auto) advance();
    }
  } else {
    target=read();
    position+=(target-position)*(reduced.matches?1:1-Math.exp(-dt/62));
    if (Math.abs(target-position)<.0002) position=target;
  }
  paint(position);
  if (flight || position!==target) schedule();
  else lastFrame=undefined;
}

function stop() {
  clearTimeout(timer);
  clearTimeout(settle);
  auto=false;
  pause.hidden=resume.hidden=true;
  if (flight) {flight=null;schedule()}
}
function go(dest, animate=true,playing=false) {
  if (!playing) stop();
  dest=clamp(dest,0,last);
  const delta=Math.abs(dest-position);
  if (reduced.matches || !animate || delta<.015) {
    write(dest);
    paint(position=dest);
    if (playing) advance();
  } else {
    flight={dest, startAt:position,start:performance.now(),
      duration:playing?(dest<=2?2300:1850):clamp(delta*1060,340,2060)};
    schedule();
  }
}
function advance() {
  if (position>last-.01) {stop();return}
  timer=setTimeout(()=>go(current+1,true,true),2500);
}
function play(i=0) {
  go(i,false);
  auto=true;
  pause.hidden=false;
  pause.focus({preventScroll:true});
  timer=setTimeout(()=>go(i+1,true,true),950);
}
function pauseHere() {
  go(current);
  if (current===last) return;
  resume.hidden=false;
  resume.focus({preventScroll:true});
}
function locate() {
  if (location.hash==="#tour") {play();return}
  const i=stops.findIndex(s=>"#"+s.el.id===location.hash);
  if (i>=0) {
    stops[i].img.fetchPriority="high";
    stops[i].img.loading="eager";
    go(i,false);
  }
}

for (const link of $$("[data-lang]")) link.addEventListener("click",()=>{
  const next=new URL(link.href);
  next.hash=current?stops[current].el.id:"";
  link.href=next;
});
for (const b of $$("[data-go]")) b.addEventListener("click",()=>{
  b.closest("dialog")?.close();
  go(+b.dataset.go);
});
for (const b of $$("[data-play]")) b.addEventListener("click",()=>{
  b.closest("dialog")?.close();
  play();
});
for (const b of $$("[data-move]")) b.addEventListener("click",()=>go((flight?.dest??current)+Number(b.dataset.move)));
pause.addEventListener("click",pauseHere);
resume.addEventListener("click",()=>play(current));
altitude.addEventListener("input",()=>go(+altitude.value,false));
altitude.addEventListener("pointerdown",stop);
altitude.addEventListener("pointermove",e=>{
  if (e.pointerType!=="mouse") return;
  const box=rail.getBoundingClientRect();
  const k=Math.round(clamp((e.clientY-box.top)/box.height)*last);
  labels.forEach((el,i)=>el.classList.toggle("pointed",k===i));
});
altitude.addEventListener("pointerleave",()=>labels.forEach(el=>el.classList.remove("pointed")));

window.addEventListener("keydown",e=>{
  if ($("dialog[open]") || e.ctrlKey || e.altKey || e.metaKey || e.target.matches("input")) return;
  if (e.key==="Escape" && auto) {pauseHere();return}
  const k=flight?.dest??current;
  const keys={Home:0,End:last,PageUp:k-1,PageDown:k+1,ArrowUp:k-1,ArrowLeft:k-1,ArrowDown:k+1,ArrowRight:k+1};
  if (Object.hasOwn(keys,e.key)) {e.preventDefault();go(keys[e.key])}
});

function interrupt() {
  stop();
  if (Math.abs(position-current)>.03) go(current,false);
}
document.addEventListener("menuopen",interrupt);
let swiping=false;
function settleScroll() {
  clearTimeout(settle);
  if (swiping||flight||auto||$("dialog[open]")) return;
  settle=setTimeout(()=>{
    const p=read(),dist=Math.abs(Math.round(p)-p);
    if (flight||auto||$("dialog[open]")||dist<.002) return;
    const landing=dist<.075?Math.round(p):direction>0?Math.ceil(p):Math.floor(p);
    go(landing);
  },330);
}
// On some phones the last touchmove arrives after the last scroll event.
// Wait for release before choosing a floor, then allow for inertial scrolling.
window.addEventListener("touchmove",()=>{swiping=true;stop()},{passive:true});
function release() {
  if (!swiping) return;
  swiping=false;
  settleScroll();
}
window.addEventListener("touchend",release,{passive:true});
window.addEventListener("touchcancel",release,{passive:true});
window.addEventListener("wheel",()=>{stop();settleScroll()},{passive:true});
window.addEventListener("scroll",()=>{
  direction=scrollY>=previousScroll?1:-1;
  previousScroll=scrollY;
  schedule();
  settleScroll();
},{passive:true});
window.addEventListener("hashchange",locate);
window.addEventListener("resize",measure);
// Dynamic viewport units can settle after the rotation event on mobile.
// Measure the fixed stage again once the browser has set its new bounds.
new ResizeObserver(()=>{
  if (stage.clientWidth!==w || stage.clientHeight!==h) measure();
}).observe(stage);
window.addEventListener("pagehide",stop);
document.addEventListener("visibilitychange",()=>{if (document.hidden) interrupt()});
reduced.addEventListener("change",()=>go(current,false));
document.documentElement.classList.add("live");
measure();
locate();
document.fonts.ready.then(measure);
for (const s of stops) s.img.addEventListener("load",schedule);
stops[0].img.decode().catch(()=>{}).then(()=>{
  stops.slice(1).forEach(s=>s.img.loading="eager");
});
