(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const fr = document.documentElement.lang === "fr";
  const names = fr
    ? ["Niveau vallée","Niveau sommet","Rez-de-chaussée","Étage","Après-midi","Crépuscule","Soirée"]
    : ["Valley level","Summit level","Ground floor","Level","Afternoon","Sunset","Evening"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const journey = $(".journey"), stage = $(".stage");
  const altitude = $("#altitude"), hours = $("#hours");
  const opener = $(".opener"), finale = $(".finale");
  const pause = $(".pause"), resume = $(".resume");
  const clock = $(".clock"), floor = $(".floor"), story = $(".story-nav");
  const label = $(".rail-current"), note = $(".note"), fact = $(".rail-fact");
  const alternate = $("#alternate"), beam = $(".light-beam");
  const markers = $$("[data-jump]");
  const screens = $$(".scene").map((el,i)=>({
    el, image:el.querySelector("img"), name:el.dataset.title, floor:Number(el.dataset.floor),
    aim:[el.dataset.x/100, el.dataset.y/100], tags:$$('[data-stop="' + i + '"]')
  }));
  const last = screens.length-1;
  const clamp = (n,lo=0,hi=1) => Math.max(lo,Math.min(hi,n));
  const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
  const pad = n => String(n).padStart(2,"0");
  const between = (a,b,t) => a+(b-a)*t;
  const viewport = {width:0,height:0,range:0};
  const read = () => clamp(scrollY / viewport.range)*last;
  const write = p => window.scrollTo(0,Math.round(viewport.range*p/last));
  let current=-1, value=0, target=0, scheduled=0, lastTime;
  let ride=null, timer, settle, automatic=false, cover=1, direction=1;
  let previousScroll = 0;
  const narrowTags = {entrance:1,library:2,pool:0,facade:0,ridge:0,summit:0,terrace:1};

  function text(el, next) {
    if (el.textContent === next) return;
    el.textContent = next;
    if (!reduced.matches && current >= 0 && el.animate) {
      el.animate([{opacity:.2,translate:"0 " + direction*10 + "px"}, {opacity:1,translate:"0 0"}],
        {duration:285,easing:"cubic-bezier(.22,.72,.22,1)"});
    }
  }

  function select(i) {
    const room = screens[i];
    const first = i===0, end = i===last;
    const leavesFocus = opener.contains(document.activeElement) || finale.contains(document.activeElement) ||
      story.contains(document.activeElement) || clock.contains(document.activeElement);
    if (leavesFocus && ((first||end) || opener.contains(document.activeElement) || finale.contains(document.activeElement))) {
      altitude.focus({preventScroll:true});
    }
    opener.inert = !first;
    finale.hidden = !end;
    story.hidden = first || i>=5;
    note.hidden = !room.el.dataset.note;
    clock.hidden = i<5 || end;
    fact.hidden = i!==4;
    floor.classList.toggle("large",!first);
    label.classList.toggle("place",!first && !end);
    text(label,first||end ? "01" : room.name);
    text($(".zone"),i>=7 ? names[1] : names[0]);
    $(".note span").textContent = room.el.dataset.note;
    $(".clock-caption").textContent = room.el.dataset.caption;
    markers.forEach(b=>{
      if (Number(b.dataset.jump)===i) b.setAttribute("aria-current","step");
      else b.removeAttribute("aria-current");
    });
    altitude.value = String(i);
    altitude.setAttribute("aria-valuetext",room.name);
    $("#tour-status").textContent = room.name + " · " + (i+1) + " / " + screens.length;
    current = i;
  }

  function updateClock(p) {
    const fraction = clamp((p-5)/2);
    const minutes = Math.round(270*fraction);
    const time = (16+Math.floor(minutes/60))+":"+pad(minutes%60);
    hours.value = minutes;
    hours.setAttribute("aria-valuetext",time);
    clock.style.setProperty("--at",fraction*100+"%");
    $(".clock-time").textContent = time+" · "+names[minutes<113 ? 4 : minutes<209 ? 5 : 6];
  }

  // Project feature locations from the source photo through the same cover
  // crop as the image. Off-screen features stay out of the tab order.
  function pins(room, amount, scale) {
    const {width:w,height:h}=viewport;
    const [ox,oy] = room.origin;
    const near = amount>.15;
    const narrow = w < h;
    let farEdge = -1;
    for (const [index,pin] of room.tags.entries()) {
      const x = ox+(room.drawWidth*pin.dataset.x/100-room.drawWidth*room.anchor[0])*scale;
      const y = oy+(room.drawHeight*pin.dataset.y/100-room.drawHeight*room.anchor[1])*scale;
      const center = clamp(x,pin.half+(narrow?25:12),w-pin.half-(narrow?62:55));
      const top = clamp(y,h*.32,h*(narrow ? .6 : .72));
      const show = near && (narrow ? narrowTags[room.el.id]===index : x > -w*.09 && x<w*.96 && center-pin.half>farEdge);
      pin.hidden = !show;
      if (!show) continue;
      farEdge = center+pin.half+10;
      pin.style.opacity = amount;
      pin.style.left = center+"px";
      pin.style.top = top+"px";
    }
  }

  const cut = document.createElement("div");
  cut.className = "section-cut";
  cut.innerHTML = '<div class="slab"><div class="shadow"></div><div class="deck"></div><div class="soffit"><i></i><i></i><i></i></div><div class="bronze"></div></div>';
  cut.hidden = true;
  $(".scenery").append(cut);
  const slab = cut.firstElementChild;

  // Move the camera past the floor plates. The two rooms meet at the
  // projection of the slab, so they remain distinct even on a slow scroll.
  function crossFloor(from,t) {
    const down = from === 0;
    const y = down ? 1.26 - 1.52*ease((t-.16)/.69) : 1.26 - 1.52*ease((.84-t)/.69);
    const front = down ? screens[from] : screens[from+1];
    const back = down ? screens[from+1] : screens[from];
    const {height:h}=viewport;
    const travel = clamp(y);
    const vertical = down ? .52 : .72;
    const approach = .15*ease(t/.28) + (viewport.width < h ? .94 : 2.43)*ease((t-.16)/.31);
    cut.hidden = y<-.22 || y>1.22;
    slab.style.transform = "translate3d(0," + ((y-.052)*h).toFixed(2) + "px,0)";
    front.el.style.opacity = 1;
    front.el.style.clipPath = "inset(0 0 "+ ((1-travel)*100)+"% 0)";
    front.image.style.transform = "translateY("+(-vertical*(1-travel)*h)+"px) scale("+
      (1+(down ? approach : .11*ease(1-t)))+")";
    back.el.style.opacity = 1;
    back.el.style.clipPath = "inset("+(100*travel)+"% 0 0)";
    back.image.style.transform = "translateY("+(vertical*travel*h)+"px) scale("+
      (1+(down ? .46*ease((1-t)/.76) : .2*ease(t)))+")";
  }

  // Project the two jambs of the open front door as we step through.
  // The view from inside the lounge is visible only through the opening.
  function throughDoor(t) {
    const door=screens[1], lounge=screens[2];
    const {width:w,height:h}=viewport;
    const walk=ease((t-.05)/.79);
    const scale=1/(1-walk*.9);
    const x=w*.5;
    const y=h*.5+door.drawHeight*.165;
    const cy=between(y,h*.5,walk);
    const hw=door.drawWidth*.067*scale;
    const hh=door.drawHeight*.122*scale;
    door.image.style.transformOrigin=x+"px "+y+"px";
    door.image.style.transform="translateY("+(cy-y)+"px) scale("+scale+")";
    door.el.style.opacity=1;
    lounge.el.style.clipPath="inset(" + [cy-hh,x-hw,h-cy-hh,x-hw].map(n=>Math.max(0,n)+"px").join(" ") + ")";
    lounge.el.style.opacity=ease((t-.19)/.24);
    const pan = (1-ease((t-.42)/.48));
    const amount = Math.min(Math.max(0,x-hw),w*.28*pan);
    lounge.image.style.transform="translateX("+(-amount)+"px) scale("+(1+pan*.16)+")";
  }

  function transfer(p) {
    const from=Math.floor(p), t=p-from;
    cut.hidden=true;
    if (t<.0002 || t>.9998) return;
    if (!screens[from+1].image.naturalWidth) {
      screens[from].el.hidden=false;
      screens[from].el.style.opacity=1;
      return;
    }
    if (from===1) throughDoor(t);
    else if (from<=6) crossFloor(from,t);
  }


  function paint(p) {
    const at = Math.round(p);
    if (at!==current) select(at);
    const a=Math.floor(p), b=Math.min(a+1,last), t=p-a;
    const progress = reduced.matches ? at : p;
    const altitudeNow = Math.round(between(screens[a].floor,screens[b].floor,t));
    text($(".level span"),altitudeNow ? names[3] : names[2]);
    text($(".level b"),altitudeNow ? pad(altitudeNow) : "");
    if (!clock.hidden) updateClock(progress);
    const heading = 1-ease((progress-.11)/.16);
    opener.style.opacity = heading;
    opener.style.transform = "translateY("+(-24*(1-heading))+"px)";
    opener.hidden = heading===0;
    if (cover!==1) {
      alternate.style.opacity=heading;
      alternate.hidden=heading===0;
    }
    stage.style.setProperty("--inside",1-heading);
    // Dusk is an optical dissolve, separate from the physical ascent.
    const blend = ease((t-.455)/.09);
    const defocus = reduced.matches ? 0 : 1-ease(Math.abs(progress-7.5)/.118);
    if (defocus>0) {
      $(".scenery").style.filter="blur("+ (defocus*10) +"px) brightness("+(1-.52*defocus)+")";
    } else if ($(".scenery").style.filter) $(".scenery").style.filter="";
    if (at===last) finale.style.opacity=ease((progress-7.55)/.28);
    for (let i=0;i<screens.length;i++) {
      const room = screens[i];
      const d = progress-i;
      if (Math.abs(d)>=.9998) {
        if (!room.el.hidden) {
          room.el.hidden = true;
          room.tags.forEach(pin=>pin.hidden=true);
        }
        continue;
      }
      room.el.hidden = false;
      room.el.style.clipPath="";
      const incoming = d<0;
      const k = Math.abs(d);
      const zoom = ease((k-.07)/.75);
      const scale = 1 + zoom * (incoming ? .24 : .29);
      room.el.style.opacity = incoming ? blend : 1;
      room.image.style.transform = "scale("+scale.toFixed(5)+")";
      if (room.tags.length) pins(room,1-ease((k-.14)/.18),scale);
    }
    transfer(progress);
    const trace = reduced.matches ? 0 : ease((p-last+.3)/.3);
    beam.style.transform = "scaleY("+trace+")";
    beam.style.opacity = trace*.62;
  }

  function frame() {
    if (!scheduled) scheduled = requestAnimationFrame(draw);
  }
  function draw(now) {
    scheduled=0;
    const elapsed = Math.min(90, now-(lastTime||now-16));
    lastTime=now;
    if (ride) {
      const t=clamp((now-ride.start)/ride.duration);
      target=value=between(ride.from,ride.to,ease(t));
      write(value);
      if (t===1) {
        ride=null;
        if (automatic) wait();
      }
    } else {
      target=read();
      value += (target-value)*(reduced.matches ? 1 : 1-Math.exp(-elapsed/65));
      if (Math.abs(target-value)<.0001) value=target;
    }
    paint(value);
    if (ride || value!==target) frame();
    else lastTime=undefined;
  }

  function stop() {
    clearTimeout(timer);
    clearTimeout(settle);
    automatic=false;
    pause.hidden=true;
    resume.hidden=true;
    if (ride) { ride=null; frame(); }
  }
  function go(to, animate=true, playing=false) {
    if (!playing) stop();
    clearTimeout(settle);
    to=clamp(to,0,last);
    const delta=to-value;
    direction=delta>0?1:-1;
    if (reduced.matches || !animate || Math.abs(delta)<.018) {
      write(to);
      paint(value=target=to);
      if (playing) wait();
    } else {
      ride={start:performance.now(), from:value, to, duration:playing?2000:clamp(Math.abs(delta)*1100,380,1380)};
      frame();
    }
  }
  function wait() {
    if (value>=last-.01) { stop(); return; }
    timer=setTimeout(()=>go(Math.round(value)+1,true,true),2600);
  }
  function startAt(i) {
    go(i,false);
    automatic=true;
    pause.hidden=false;
    pause.focus({preventScroll:true});
    timer=setTimeout(()=>go(i+1,true,true),950);
  }
  function play() { startAt(0); }
  function pauseTour() {
    go(current);
    if (current===last) return;
    resume.hidden=false;
    resume.focus({preventScroll:true});
  }
  function locate() {
    if (location.hash==="#tour") { play(); return; }
    const pos=screens.findIndex(({el})=>"#"+el.id===location.hash);
    if (pos>=0) {
      screens[pos].image.fetchPriority="high";
      screens[pos].image.loading="eager";
      go(pos,false);
    }
  }
  function resize() {
    const w=stage.clientWidth,h=stage.clientHeight;
    const previous = viewport.range ? value : null;
    viewport.width=w;
    viewport.height=h;
    journey.style.height=(innerHeight+Math.round(9.4*h))+"px";
    viewport.range=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const dw=Math.max(w,h*1672/941), dh=Math.max(h,w*941/1672);
    for (const [i,room] of screens.entries()) {
      const [x,y]=room.aim;
      const cx=i===last ? (w<h ? .88 : .95) : x;
      const cy=i===0 ? (w/h>1.9 ? .48 : .61) : .5;
      const ox=clamp(x*dw-(dw-w)*cx,0,w);
      const oy=clamp(y*dh-(dh-h)*cy,0,h);
      room.drawWidth=dw;
      room.drawHeight=dh;
      room.anchor=[((dw-w)*cx+ox)/dw,((dh-h)*cy+oy)/dh];
      room.origin=[ox,oy];
      room.image.style.objectPosition=(cx*100)+"% "+(cy*100)+"%";
      room.image.style.transformOrigin=ox+"px "+oy+"px";
      room.tags.forEach(tag=>{
        tag.hidden=false;
        tag.half=tag.offsetWidth/2;
        tag.hidden=true;
      });
      if (i===last) {
        beam.style.left=(.841*dw-(dw-w)*cx)+"px";
        beam.style.bottom=(.083*dh-(dh-h)*.5)+"px";
        beam.style.height=(dh*.755)+"px";
      }
    }
    if (previous!==null) write(previous);
    paint(value=target=read());
  }

  for (const link of $$("[data-lang]")) {
    link.addEventListener("click",()=>{
      const next=new URL(link.href);
      next.hash=current>0 ? screens[current].el.id : "";
      link.href=next;
    });
  }
  for (const [i,button] of $$("[data-cover]").entries()) {
    button.addEventListener("click",()=>{
      if (i===cover) return;
      cover=i;
      const {cover:id, kicker, headline, action, url}=button.dataset;
      $$("[data-cover]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      $(".opener h1").textContent=headline;
      $(".opener .kicker").textContent=kicker;
      $(".explore").textContent=action;
      $(".explore").href=url;
      alternate.hidden=i===1;
      if (i!==1) {
        alternate.src="assets/images/"+id+".webp";
        alternate.style.opacity=1;
      }
    });
  }
  markers.forEach(btn=>btn.addEventListener("click",()=>go(Number(btn.dataset.jump))));
  $("#replay").addEventListener("click",play);
  // Returning to the same fragment does not fire hashchange.
  $('#site-menu a[href$="#tour"]').addEventListener("click",event=>{
    if (location.hash!=="#tour" || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    $("#site-menu").close();
    play();
  });
  pause.addEventListener("click",pauseTour);
  resume.addEventListener("click",()=>startAt(current));
  altitude.addEventListener("input",()=>go(Number(altitude.value),false));
  hours.addEventListener("input",()=>go(5+Number(hours.value)*2/270,false));
  for (const range of [hours,altitude]) {
    for (const type of ["touchstart","pointerdown","keydown"]) range.addEventListener(type,stop,{passive:true});
  }
  function leaveScene() {
    stop();
    if (Math.abs(value-current)>.12) go(current,false);
  }
  document.addEventListener("menuopen",leaveScene);
  window.addEventListener("wheel",stop,{passive:true});
  window.addEventListener("touchmove",stop,{passive:true});
  window.addEventListener("keydown",event=>{
    if ($("dialog[open]") || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key==="Escape" && automatic) { pauseTour(); return; }
    if (event.target.matches("input")) return;
    const index=Math.round(ride?.to??current);
    const keys={ArrowLeft:index-1,ArrowRight:index+1,ArrowDown:index+1,ArrowUp:index-1,Home:0,End:last,PageUp:index-1,PageDown:index+1};
    if (Object.hasOwn(keys,event.key)) { event.preventDefault(); go(keys[event.key]); }
  });
  window.addEventListener("scroll",()=>{
    frame();
    direction = scrollY>=previousScroll?1:-1;
    previousScroll=scrollY;
    clearTimeout(settle);
    if (ride || automatic || hours.matches(":active")) return;
    // Leave small offsets alone to let successive wheel notches build up.
    // When a gesture ends mid-flight always settle on a readable stop.
    settle=setTimeout(()=>{
      const p=read(),k=Math.round(p);
      if (ride || automatic || $("dialog[open]") || Math.abs(k-p)<.135) return;
      const dest = direction>0 ? Math.ceil(p) : Math.floor(p);
      go(dest);
    },390);
  },{passive:true});
  window.addEventListener("resize",resize);
  window.addEventListener("pagehide",stop);
  window.addEventListener("hashchange",locate);
  document.addEventListener("visibilitychange",()=>{ if (document.hidden) leaveScene(); });
  reduced.addEventListener("change",()=>go(current,false));
  document.documentElement.classList.add("live");
  resize();
  locate();
  document.fonts.ready.then(resize);
  // A late image should refresh a paused or partially scrubbed transition.
  for (const room of screens) room.image.addEventListener("load",frame,{once:true});
  screens[0].image.decode().catch(()=>{}).then(()=>{
    screens.slice(1).forEach(s=>s.image.loading="eager");
  });
})();
