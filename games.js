// Bunny Day mini games. Each game gets a stage element and an api from the page:
//   api.progress(fraction, label)  api.say(text, "ok"|"warn"|"")  api.win()
//   api.fill(text)  (fills {bunny}/{her})   api.bunnyArt()  (a fresh bunny drawing)
// start() returns a cleanup function that stops timers and listeners.
(function(){
const FX = window.FX;
const h = (tag, cls, html) => { const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random()*(b-a);
const shuffle = a => { for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function loop(fn){
  let raf = 0, last = 0, alive = true;
  const step = t => { if(!alive) return; const dt = last ? Math.min(.05,(t-last)/1000) : 0; last = t; fn(dt); raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(raf); };
}

/* ======================= art ======================= */
const TUFT = '<svg viewBox="0 0 60 40" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M6 32 C18 20 30 18 54 10" stroke="#c99a33" stroke-width="3"/><path d="M4 26 C20 22 34 26 56 22" stroke="#e3b64f" stroke-width="3"/><path d="M8 36 C22 28 38 30 52 30" stroke="#f1d27d" stroke-width="3"/><path d="M10 18 C24 20 36 12 50 6" stroke="#e3b64f" stroke-width="2.5"/><path d="M14 34 C26 24 40 18 48 16" stroke="#c99a33" stroke-width="2"/><path d="M12 28 C26 26 38 22 58 16" stroke="#f1d27d" stroke-width="2"/></g></svg>';
const FACE = '<svg class="bunny-face" viewBox="0 0 80 84" aria-hidden="true"><g class="face-ears"><ellipse class="fur ear-out" cx="27" cy="22" rx="8" ry="20"/><ellipse class="ear-in" cx="27" cy="24" rx="4" ry="13"/><ellipse class="fur ear-out" cx="53" cy="22" rx="8" ry="20"/><ellipse class="ear-in" cx="53" cy="24" rx="4" ry="13"/></g><circle class="fur" cx="40" cy="54" r="26"/><g class="face-lop"><ellipse class="fur ear-out" cx="15" cy="56" rx="8" ry="19" transform="rotate(14 15 56)"/><ellipse class="fur ear-out" cx="65" cy="56" rx="8" ry="19" transform="rotate(-14 65 56)"/></g><g class="crown" transform="translate(-32 -24)"><path d="M57 60 L59 44 L66 52 L72 39 L78 52 L85 44 L87 60 Z"/><circle class="gem" cx="72" cy="50" r="2.6"/></g><circle class="eye-ring" cx="31" cy="50" r="5.6"/><circle class="eye-ring" cx="49" cy="50" r="5.6"/><circle class="eye" cx="31" cy="50" r="3.6"/><circle class="eye" cx="49" cy="50" r="3.6"/><path class="eye-happy" d="M27 52 q4 -6 8 0 M45 52 q4 -6 8 0"/><ellipse class="nose" cx="40" cy="59" rx="3.5" ry="2.6"/><circle class="cheek-f" cx="26" cy="62" r="5"/><circle class="cheek-f" cx="54" cy="62" r="5"/></svg>';
const PAW = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse class="pad" cx="32" cy="40" rx="13" ry="11"/><ellipse class="pad" cx="17" cy="24" rx="5.5" ry="7"/><ellipse class="pad" cx="27" cy="17" rx="5.5" ry="7"/><ellipse class="pad" cx="38" cy="17" rx="5.5" ry="7"/><ellipse class="pad" cx="48" cy="24" rx="5.5" ry="7"/></svg>';
const svg = inner => '<svg viewBox="0 0 64 64" aria-hidden="true">' + inner + '</svg>';
const ICON = {
  romaine:  svg('<path d="M32 5 C47 18 49 42 32 60 C15 42 17 18 32 5Z" fill="#6fbf73"/><path d="M32 5 C40 16 41 34 32 60 C23 34 24 16 32 5Z" fill="#8fd18a"/><path d="M32 12 V58" stroke="#e6f5d6" stroke-width="3" stroke-linecap="round"/>'),
  cilantro: svg('<path d="M32 60 V34 M32 42 L19 28 M32 38 L45 24" stroke="#4f9a57" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M12 24 a7 7 0 0 1 10 -8 a7 7 0 0 1 4 10 a7 7 0 0 1 -14 -2Z" fill="#6fbf73"/><path d="M40 18 a7 7 0 0 1 10 -8 a7 7 0 0 1 4 10 a7 7 0 0 1 -14 -2Z" fill="#6fbf73"/><path d="M25 22 a8 8 0 0 1 12 -10 a8 8 0 0 1 3 13 a8 8 0 0 1 -15 -3Z" fill="#4f9a57"/>'),
  parsley:  svg('<path d="M32 60 V30" stroke="#4f9a57" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="24" r="8" fill="#3f8a4a"/><circle cx="42" cy="24" r="8" fill="#3f8a4a"/><circle cx="32" cy="15" r="9" fill="#4f9a57"/><circle cx="26" cy="32" r="6" fill="#4f9a57"/><circle cx="38" cy="32" r="6" fill="#4f9a57"/>'),
  basil:    svg('<path d="M32 60 V24" stroke="#4f9a57" stroke-width="3" stroke-linecap="round"/><ellipse cx="21" cy="30" rx="12" ry="7" transform="rotate(-30 21 30)" fill="#5cae5f"/><ellipse cx="43" cy="30" rx="12" ry="7" transform="rotate(30 43 30)" fill="#5cae5f"/><ellipse cx="32" cy="15" rx="7" ry="11" fill="#6fbf73"/>'),
  dandelion:svg('<path d="M32 60 L30 30 L22 34 L26 26 L16 26 L26 20 L20 12 L30 16 L32 6 L34 16 L44 12 L38 20 L48 26 L38 26 L42 34 L34 30Z" fill="#5cae5f"/><circle cx="46" cy="44" r="9" fill="#f6c94c"/><circle cx="46" cy="44" r="4" fill="#e3a72f"/>'),
  bokchoy:  svg('<path d="M24 60 C20 44 22 30 26 24 L38 24 C42 30 44 44 40 60Z" fill="#eef6e4"/><path d="M26 26 C14 22 12 6 24 6 C30 6 32 14 32 22 C32 14 34 6 40 6 C52 6 50 22 38 26Z" fill="#4f9a57"/>'),
  mint:     svg('<path d="M32 60 V12" stroke="#3f8a4a" stroke-width="3" stroke-linecap="round"/><path d="M32 40 C22 42 12 36 12 28 C22 26 30 32 32 40Z" fill="#7cc48c"/><path d="M32 40 C42 42 52 36 52 28 C42 26 34 32 32 40Z" fill="#7cc48c"/><path d="M32 24 C24 26 16 20 17 13 C25 12 31 18 32 24Z" fill="#8fd18a"/><path d="M32 24 C40 26 48 20 47 13 C39 12 33 18 32 24Z" fill="#8fd18a"/>'),
  iceberg:  svg('<circle cx="32" cy="34" r="24" fill="#dff2c8"/><path d="M14 30 C22 22 42 22 50 30 M16 42 C26 34 40 34 48 42 M24 20 C30 16 36 16 42 22" stroke="#b8dc98" stroke-width="2.5" fill="none"/>'),
  onion:    svg('<path d="M32 8 C34 16 50 24 50 40 C50 52 42 58 32 58 C22 58 14 52 14 40 C14 24 30 16 32 8Z" fill="#a35d9e"/><path d="M32 14 C30 26 26 40 32 56 M32 14 C36 26 40 40 34 56" stroke="#c98ac4" stroke-width="2" fill="none"/><path d="M28 58 l-3 4 M32 58 v5 M36 58 l3 4" stroke="#d9c7a3" stroke-width="2" stroke-linecap="round"/>'),
  chocolate:svg('<rect x="12" y="10" width="40" height="44" rx="4" fill="#6b3e26"/><path d="M12 25 H52 M12 39 H52 M25 10 V54 M39 10 V54" stroke="#4e2a17" stroke-width="2.5"/><path d="M38 10 L52 10 L52 26 Z" fill="#d6d9de"/>'),
  avocado:  svg('<path d="M32 6 C42 6 46 18 48 30 C52 46 44 60 32 60 C20 60 12 46 16 30 C18 18 22 6 32 6Z" fill="#4c7a2e"/><path d="M32 12 C40 12 42 22 44 32 C46 44 40 54 32 54 C24 54 18 44 20 32 C22 22 24 12 32 12Z" fill="#c9df7a"/><circle cx="32" cy="40" r="9" fill="#7a4b2a"/>'),
  bread:    svg('<path d="M10 30 C10 16 54 16 54 30 C54 36 50 36 50 36 V54 H14 V36 C14 36 10 36 10 30Z" fill="#d79b52"/><path d="M14 36 V54 H50 V36" fill="#f2d39a"/><path d="M22 24 l4 4 M30 22 l4 4 M38 22 l4 4" stroke="#b97c35" stroke-width="2" stroke-linecap="round"/>'),
  cookie:   svg('<circle cx="32" cy="32" r="24" fill="#d9a35b"/><circle cx="24" cy="24" r="3.5" fill="#5a3320"/><circle cx="38" cy="22" r="3" fill="#5a3320"/><circle cx="40" cy="38" r="3.5" fill="#5a3320"/><circle cx="26" cy="40" r="3" fill="#5a3320"/><circle cx="33" cy="31" r="2.5" fill="#5a3320"/>'),
  potato:   svg('<path d="M14 30 C12 18 26 10 38 12 C52 14 56 28 52 40 C48 52 32 56 22 50 C14 46 15 38 14 30Z" fill="#c9a26a"/><circle cx="26" cy="26" r="2" fill="#8d6a3a"/><circle cx="40" cy="22" r="2" fill="#8d6a3a"/><circle cx="44" cy="38" r="2" fill="#8d6a3a"/><circle cx="28" cy="42" r="2" fill="#8d6a3a"/>'),
  garlic:   svg('<path d="M32 8 C32 16 50 24 50 40 C50 52 42 58 32 58 C22 58 14 52 14 40 C14 24 32 16 32 8Z" fill="#f3eee4"/><path d="M32 18 C24 28 22 44 26 58 M32 18 C40 28 42 44 38 58 M32 18 V58" stroke="#d9cfbd" stroke-width="2" fill="none"/>'),
  willow:   svg('<circle cx="32" cy="32" r="24" fill="#c8a36b"/><path d="M10 28 C22 20 42 20 54 28 M10 38 C22 46 42 46 54 38 M28 8 C20 20 20 44 28 56 M36 8 C44 20 44 44 36 56" stroke="#8d6a3a" stroke-width="3" fill="none"/>'),
  applestick:svg('<path d="M14 52 L50 12" stroke="#7a5233" stroke-width="9" stroke-linecap="round"/><path d="M20 44 l4 -2 M30 34 l4 -2 M40 22 l4 -2" stroke="#a37a52" stroke-width="2" stroke-linecap="round"/><path d="M44 20 C48 12 56 12 56 12 C56 18 52 24 44 22Z" fill="#6fbf73"/>'),
  cardboard:svg('<rect x="18" y="8" width="28" height="48" rx="6" fill="#c9a26a"/><ellipse cx="32" cy="10" rx="14" ry="4" fill="#8d6a3a"/><path d="M18 22 L46 14 M18 36 L46 28 M18 50 L46 42" stroke="#b08a52" stroke-width="2"/>'),
  haycube:  svg('<rect x="12" y="14" width="40" height="36" rx="4" fill="#e3b64f"/><path d="M14 22 L50 18 M14 30 L50 28 M14 38 L50 36 M14 46 L50 44" stroke="#c99a33" stroke-width="2"/><path d="M12 30 H52" stroke="#7a5233" stroke-width="3"/>'),
  rubber:   svg('<ellipse cx="32" cy="32" rx="22" ry="14" fill="none" stroke="#e9798f" stroke-width="6"/>'),
  plastic:  svg('<path d="M32 6 L39 24 L58 24 L43 36 L49 56 L32 44 L15 56 L21 36 L6 24 L25 24Z" fill="#5aa8f0"/><circle cx="32" cy="30" r="4" fill="#ffd35a"/>'),
  cable:    svg('<path d="M8 50 C20 50 18 30 30 30 C42 30 40 14 50 14" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="46" y="8" width="12" height="12" rx="2" fill="#555"/><path d="M58 11 h4 M58 17 h4" stroke="#999" stroke-width="2"/>'),
  painted:  svg('<path d="M14 22 L32 12 L50 22 L50 44 L32 54 L14 44Z" fill="#e85d5d"/><path d="M14 22 L32 32 L50 22 M32 32 V54" stroke="#ffffff" stroke-width="2" opacity=".6" fill="none"/><path d="M32 12 L50 22 L32 32 L14 22Z" fill="#ffd35a"/>'),
  cherry:   svg('<path d="M10 20 C24 18 34 22 54 14" stroke="#6b4129" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 21 L24 40 M30 21 L38 42" stroke="#4f7a2e" stroke-width="2" fill="none"/><circle cx="24" cy="44" r="7" fill="#c8323d"/><circle cx="38" cy="46" r="7" fill="#c8323d"/>')
};

/* ======================= 1. hay: drag tufts into the rack ======================= */
function hayGame(stage, api){
  stage.classList.add("g-hay");
  stage.innerHTML = '<div class="hay-rack"><div class="hay-fill"></div><div class="hay-bars"></div><span class="hay-tag">Hay rack</span></div><div class="hay-bale"><i></i><i></i><i></i></div>';
  const rack = stage.querySelector(".hay-rack"), fillEl = stage.querySelector(".hay-fill");
  const N = 6; let got = 0;
  const spots = shuffle([[4,40],[18,44],[32,40],[6,60],[20,64],[34,60]]);
  for(let i=0;i<N;i++){
    const t = h("div","tuft",TUFT);
    t.style.left = spots[i][0]+"%"; t.style.top = spots[i][1]+"%";
    t.style.setProperty("--rot", rand(-18,18).toFixed(1)+"deg");
    t.style.animationDelay = (i*60)+"ms";
    stage.appendChild(t);
    let sx = 0, sy = 0, dragging = false;
    t.addEventListener("pointerdown", e => {
      if(t.classList.contains("in")) return;
      dragging = true; t.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY;
      t.classList.add("held"); FX.sfx("tick");
    });
    t.addEventListener("pointermove", e => {
      if(!dragging) return;
      t.style.translate = (e.clientX-sx)+"px "+(e.clientY-sy)+"px";
      const rr = rack.getBoundingClientRect();
      rack.classList.toggle("ready", e.clientX>rr.left && e.clientX<rr.right && e.clientY>rr.top-30 && e.clientY<rr.bottom);
    });
    const end = e => {
      if(!dragging) return; dragging = false; t.classList.remove("held"); rack.classList.remove("ready");
      const rr = rack.getBoundingClientRect();
      if(e.type!=="pointercancel" && e.clientX>rr.left && e.clientX<rr.right && e.clientY>rr.top-30 && e.clientY<rr.bottom){
        t.classList.add("in"); got++;
        FX.sfx("crunch"); FX.buzz(10);
        FX.burst(e.clientX, e.clientY, {type:"straw", count:12, speed:3.5});
        fillEl.style.height = (got/N*100)+"%";
        api.progress(got/N, got+" of "+N+" tufts in");
        setTimeout(()=>t.remove(), 300);
        if(got===N){ FX.burstAt(rack,{type:"sparkle",count:18,speed:5}); api.win(); }
      } else {
        t.style.translate = "";
        if(got<N) api.say("Drop it right into the rack.", "");
      }
    };
    t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
  }
  api.progress(0, "0 of "+N+" tufts in");
  return () => {};
}

/* ======================= 2. water: hold to pour, stop at the line ======================= */
function waterGame(stage, api){
  stage.classList.add("g-water");
  stage.innerHTML = '<div class="w-jug"></div><div class="w-stream"></div><div class="w-bowl"><div class="w-water"><i></i></div><div class="w-band"><span>fill line</span></div></div><button class="hold-btn" type="button">Hold to pour</button>';
  const bowl = stage.querySelector(".w-bowl"), water = stage.querySelector(".w-water"), band = stage.querySelector(".w-band"), btn = stage.querySelector(".hold-btn");
  const lo = rand(.58,.7), hi = lo + .15;
  band.style.bottom = (lo*100)+"%"; band.style.height = ((hi-lo)*100)+"%";
  let level = 0, pouring = false, dropT = 0, done = false;
  const draw = () => {
    water.style.height = (Math.min(level,1)*100)+"%";
    const inBand = level>=lo && level<=hi;
    bowl.classList.toggle("in-band", inBand);
    api.progress(Math.min(level/hi,1), inBand ? "Let go now!" : level>hi ? "Too full!" : "Stop at the fill line");
  };
  const stopLoop = loop(dt => {
    if(!pouring) return;
    level += dt*(.2 + level*.22);
    dropT += dt;
    if(dropT>.06){ dropT = 0; const r = bowl.getBoundingClientRect(); FX.burst(r.left+r.width*.5+rand(-6,6), r.bottom - r.height*Math.min(level,1) - 4, {type:"drop",count:2,speed:1.6,gravity:.25,life:18,size:6}); }
    if(level>=1.02) spill();
    draw();
  });
  function start(){
    if(done || pouring) return;
    pouring = true; stage.classList.add("pouring"); btn.classList.add("down"); FX.pourStart(); api.say("", "");
  }
  function stop(){
    if(!pouring) return;
    pouring = false; stage.classList.remove("pouring"); btn.classList.remove("down"); FX.pourStop();
    if(level>=lo && level<=hi){
      done = true; btn.disabled = true;
      FX.burstAt(bowl,{type:"sparkle",count:16,speed:4}); FX.sfx("chime"); api.win();
    } else if(level<lo){ api.say("A little more...", ""); }
  }
  function spill(){
    pouring = false; stage.classList.remove("pouring"); btn.classList.remove("down"); FX.pourStop();
    FX.sfx("splash"); FX.buzz(30); FX.shake(bowl);
    const r = bowl.getBoundingClientRect();
    FX.burst(r.left+r.width/2, r.top, {type:"drop",count:26,speed:5,up:true,spread:2.4,gravity:.3});
    level = 0; draw();
    api.say("Whoops, it overflowed! Emptied it. Try again.", "warn");
  }
  btn.addEventListener("pointerdown", e => { e.preventDefault(); btn.setPointerCapture(e.pointerId); start(); });
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("lostpointercapture", stop);
  btn.addEventListener("keydown", e => { if((e.key===" "||e.key==="Enter") && !e.repeat){ e.preventDefault(); start(); } });
  btn.addEventListener("keyup", e => { if(e.key===" "||e.key==="Enter"){ e.preventDefault(); stop(); } });
  btn.addEventListener("contextmenu", e => e.preventDefault());
  draw();
  return () => { stopLoop(); FX.pourStop(); };
}

/* ======================= 3. pick the safe ones (greens, chew toys) ======================= */
function pickGame(cfg){
  return function(stage, api){
    stage.classList.add("g-pick");
    stage.innerHTML = '<div class="pick-grid"></div><div class="pick-bowl"><div class="pick-heap"></div><span class="pick-count"></span></div>';
    const grid = stage.querySelector(".pick-grid"), bowl = stage.querySelector(".pick-bowl"), heap = stage.querySelector(".pick-heap"), countEl = stage.querySelector(".pick-count");
    let got = 0, timers = [];
    const shown = () => [...grid.children].map(c => c._item).filter(Boolean);
    function nextItem(){
      const onBoard = shown();
      const safeOnBoard = onBoard.filter(i=>i.ok).length;
      let pool = cfg.items.filter(i => !onBoard.includes(i));
      if(safeOnBoard < 2) pool = pool.filter(i=>i.ok);
      return pool[Math.floor(Math.random()*pool.length)];
    }
    function setCard(card, item){
      card._item = item; card.classList.remove("nope","gone");
      card.innerHTML = item.icon + '<span></span>';
      card.querySelector("span").textContent = item.name;
      card.setAttribute("aria-label", item.name);
    }
    for(let i=0;i<6;i++){
      const card = h("button","pick-card"); card.type = "button";
      card.style.animationDelay = (i*50)+"ms";
      grid.appendChild(card);
    }
    [...grid.children].forEach(c => setCard(c, nextItem()));
    const update = () => { countEl.textContent = got+" / "+cfg.need; api.progress(got/cfg.need, got+" of "+cfg.need+" picked"); };
    grid.addEventListener("click", e => {
      const card = e.target.closest(".pick-card"); if(!card || !card._item || card.classList.contains("gone") || got>=cfg.need) return;
      const item = card._item;
      if(item.ok){
        got++; card.classList.add("gone");
        FX.sfx("pop"); FX.buzz(8);
        // fly a copy to the bowl
        const sr = stage.getBoundingClientRect(), cr = card.getBoundingClientRect(), br = bowl.getBoundingClientRect();
        const fly = h("div","pick-fly", item.icon);
        fly.style.left = (cr.left-sr.left+cr.width/2-22)+"px"; fly.style.top = (cr.top-sr.top+cr.height/2-22)+"px";
        stage.appendChild(fly);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{ fly.style.transform = "translate("+(br.left+br.width/2-cr.left-cr.width/2)+"px,"+(br.top+br.height*.35-cr.top-cr.height/2)+"px) scale(.55) rotate("+rand(-40,40)+"deg)"; fly.style.opacity = ".2"; }));
        timers.push(setTimeout(()=>{
          fly.remove();
          const bit = h("i","heap-bit", item.icon); bit.style.left = rand(8,62)+"%"; bit.style.rotate = rand(-40,40)+"deg"; heap.appendChild(bit);
          FX.burstAt(bowl,{type:cfg.particle,count:8,speed:2.6,up:true});
          bowl.classList.remove("bump"); void bowl.offsetWidth; bowl.classList.add("bump");
        }, 420));
        api.say(item.yay ? api.fill(item.yay) : "", "ok");
        update();
        if(got>=cfg.need){ timers.push(setTimeout(()=>api.win(), 600)); }
        else timers.push(setTimeout(()=>setCard(card, nextItem()), 450));
      } else {
        card.classList.remove("nope"); void card.offsetWidth; card.classList.add("nope");
        FX.sfx("wrong"); FX.buzz(25);
        api.say(item.name+": "+item.tip, "warn");
        timers.push(setTimeout(()=>{ if(card._item===item) setCard(card, nextItem()); }, 1300));
      }
    });
    update();
    return () => timers.forEach(clearTimeout);
  };
}
const GREENS = [
  {name:"Romaine",        ok:true,  icon:ICON.romaine},
  {name:"Cilantro",       ok:true,  icon:ICON.cilantro},
  {name:"Parsley",        ok:true,  icon:ICON.parsley},
  {name:"Basil",          ok:true,  icon:ICON.basil},
  {name:"Dandelion greens",ok:true, icon:ICON.dandelion},
  {name:"Bok choy",       ok:true,  icon:ICON.bokchoy},
  {name:"Mint",           ok:true,  icon:ICON.mint},
  {name:"Iceberg lettuce",ok:false, icon:ICON.iceberg,  tip:"mostly water, and it can upset a bunny's tummy."},
  {name:"Onion",          ok:false, icon:ICON.onion,    tip:"toxic to bunnies."},
  {name:"Chocolate",      ok:false, icon:ICON.chocolate,tip:"toxic to bunnies."},
  {name:"Avocado",        ok:false, icon:ICON.avocado,  tip:"toxic to bunnies."},
  {name:"Bread",          ok:false, icon:ICON.bread,    tip:"too starchy for a bunny's gut."},
  {name:"Cookie",         ok:false, icon:ICON.cookie,   tip:"sugary snacks can make bunnies really sick."},
  {name:"Potato",         ok:false, icon:ICON.potato,   tip:"too starchy, and the skins can be toxic."},
  {name:"Garlic",         ok:false, icon:ICON.garlic,   tip:"not safe for bunnies."}
];
const TOYS = [
  {name:"Willow ball",    ok:true,  icon:ICON.willow},
  {name:"Apple stick",    ok:true,  icon:ICON.applestick},
  {name:"Cardboard tube", ok:true,  icon:ICON.cardboard},
  {name:"Hay cube",       ok:true,  icon:ICON.haycube},
  {name:"Rubber band",    ok:false, icon:ICON.rubber,  tip:"rubber can block a bunny's gut if swallowed."},
  {name:"Plastic toy",    ok:false, icon:ICON.plastic, tip:"chewed plastic can cause blockages."},
  {name:"Phone cable",    ok:false, icon:ICON.cable,   tip:"dangerous to chew. Bunny-proof those cords!"},
  {name:"Painted block",  ok:false, icon:ICON.painted, tip:"paint and varnish can be toxic."},
  {name:"Cherry branch",  ok:false, icon:ICON.cherry,  tip:"cherry wood is toxic to bunnies."}
];

/* ======================= 4. pellets: catch them in the bowl ======================= */
function catchGame(stage, api){
  stage.classList.add("g-catch");
  stage.innerHTML = '<div class="c-chute"></div><div class="c-bowl"><div class="c-heap"></div></div><p class="c-hint">Slide to move the bowl</p>';
  const bowl = stage.querySelector(".c-bowl"), heap = stage.querySelector(".c-heap"), hint = stage.querySelector(".c-hint");
  const N = 12; let got = 0, bx = .5, spawnT = .4, items = [], over = false;
  const size = () => stage.getBoundingClientRect();
  // Position the bowl with `left` (not transform) so the catch bounce can't fight it,
  // and move it right away on every finger move instead of waiting for the next frame.
  const place = W => { const bw = Math.min(110, W*.28); bowl.style.width = bw+"px"; bowl.style.left = (bx*W - bw/2)+"px"; return bw; };
  const move = e => { const r = size(); bx = clamp((e.clientX-r.left)/r.width, .08, .92); place(r.width); hint.classList.add("hide"); };
  place(size().width);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerdown", e => { move(e); try{ stage.setPointerCapture(e.pointerId); }catch(_){} });
  const key = e => { if(e.key==="ArrowLeft"){ bx = clamp(bx-.07,.08,.92); e.preventDefault(); } if(e.key==="ArrowRight"){ bx = clamp(bx+.07,.08,.92); e.preventDefault(); } place(size().width); };
  document.addEventListener("keydown", key);
  const stopLoop = loop(dt => {
    const r = size(), W = r.width, H = r.height, by = H - 58;
    const bw = place(W);
    if(!over){
      spawnT -= dt;
      if(spawnT<=0){
        spawnT = rand(.45,.8);
        const cube = Math.random()<.14;
        const el = h("i", cube ? "c-cube" : "c-pellet");
        stage.appendChild(el);
        items.push({el, x: rand(.08,.92)*W, y:-20, v: rand(150,190)+got*7, val: cube?2:1, r: rand(-1,1)});
      }
    }
    for(let i=items.length-1;i>=0;i--){
      const it = items[i];
      it.y += it.v*dt; it.el.style.transform = "translate("+it.x+"px,"+it.y+"px) rotate("+(it.y*it.r)+"deg)";
      if(!over && it.y>=by-12 && it.y<=by+14 && Math.abs(it.x - bx*W) < bw/2){
        got = Math.min(N, got+it.val);
        const sr = r;
        FX.burst(sr.left+it.x, sr.top+by, {type: it.val>1?"sparkle":"pellet", count: it.val>1?12:6, speed:2.5, up:true});
        FX.sfx(it.val>1?"chime":"catch"); FX.buzz(6);
        it.el.remove(); items.splice(i,1);
        const bit = h("i","c-bit"); bit.style.left = rand(10,80)+"%"; bit.style.bottom = rand(0,12)+"px"; heap.appendChild(bit);
        bowl.classList.remove("bump"); void bowl.offsetWidth; bowl.classList.add("bump");
        api.progress(got/N, got+" of "+N+" pellets");
        if(got>=N){ over = true; items.forEach(o=>o.el.classList.add("fade")); api.win(); }
        continue;
      }
      if(it.y>H+20){ it.el.remove(); items.splice(i,1); }
    }
  });
  api.progress(0, "0 of "+N+" pellets");
  return () => { stopLoop(); document.removeEventListener("keydown", key); };
}

/* ======================= 5. scrub clean (litter box, deep clean) ======================= */
function scrubGame(cfg){
  return function(stage, api){
    stage.classList.add("g-scrub", cfg.cls);
    const cv = h("canvas","scrub-cv"); stage.appendChild(cv);
    const tag = h("span","scrub-tag", cfg.label); stage.appendChild(tag);
    const r = stage.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(window.devicePixelRatio||1, 2);
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
    const ctx = cv.getContext("2d"); ctx.scale(dpr,dpr);
    cfg.paint(ctx, W, H);
    const count = () => { const d = ctx.getImageData(0,0,cv.width,cv.height).data; let n = 0; for(let i=3;i<d.length;i+=4*7) if(d[i]>40) n++; return n; };
    const total = Math.max(1, count());
    let last = null, scrubbing = false, done = false, sndT = 0, cntT = null, sparkT = 0;
    const brush = Math.max(22, Math.min(W,H)*cfg.brush);
    ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = brush*2;
    function measure(){
      cntT = null; if(done) return;
      const clean = 1 - count()/total;
      api.progress(Math.min(1, clean/cfg.goal), Math.round(Math.min(1,clean/cfg.goal)*100)+"% clean");
      if(clean>=cfg.goal){
        done = true; cv.classList.add("clear");
        const sr = stage.getBoundingClientRect();
        for(let i=0;i<4;i++) setTimeout(()=>FX.burst(sr.left+rand(.2,.8)*sr.width, sr.top+rand(.2,.8)*sr.height, {type:"sparkle",count:10,speed:3.5}), i*120);
        FX.sfx("chime"); api.win();
      }
    }
    function at(e){ const b = cv.getBoundingClientRect(); return {x:e.clientX-b.left, y:e.clientY-b.top}; }
    function scrub(p, e){
      if(last){ ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(p.x,p.y,brush,0,6.28); ctx.fill(); }
      last = p;
      const now = performance.now();
      if(now-sndT>85){ sndT = now; FX.sfx("scrub"); }
      if(now-sparkT>160){ sparkT = now; FX.burst(e.clientX, e.clientY, {type: Math.random()<.5?"sparkle":cfg.dust, count:3, speed:2, life:30, size:6}); }
      if(!cntT) cntT = setTimeout(measure, 140);
    }
    cv.addEventListener("pointerdown", e => { if(done) return; scrubbing = true; last = null; cv.setPointerCapture(e.pointerId); scrub(at(e), e); tag.classList.add("hide"); });
    cv.addEventListener("pointermove", e => { if(scrubbing && !done) scrub(at(e), e); });
    const end = () => { scrubbing = false; last = null; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    api.progress(0, "0% clean");
    return () => clearTimeout(cntT);
  };
}
function paintLitter(ctx, W, H){
  // wet spots and little piles of round droppings
  for(let s=0;s<3;s++){
    const x = rand(.2,.8)*W, y = rand(.25,.75)*H, rr = rand(.1,.15)*Math.min(W,H);
    const g = ctx.createRadialGradient(x,y,2,x,y,rr); g.addColorStop(0,"rgba(176,140,62,.75)"); g.addColorStop(1,"rgba(176,140,62,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,rr,0,6.28); ctx.fill();
  }
  for(let c=0;c<6;c++){
    const cx = rand(.15,.85)*W, cy = rand(.18,.82)*H, n = 4 + Math.floor(Math.random()*5);
    for(let i=0;i<n;i++){
      const x = cx+rand(-22,22), y = cy+rand(-16,16), rr = rand(4.5,7.5);
      ctx.fillStyle = "#6e4f33"; ctx.beginPath(); ctx.arc(x,y,rr,0,6.28); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.arc(x-rr*.3,y-rr*.35,rr*.35,0,6.28); ctx.fill();
    }
  }
}
function paintGrime(ctx, W, H){
  ctx.fillStyle = "rgba(150,128,92,.72)"; ctx.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){ ctx.fillStyle = "rgba("+(90+Math.random()*40|0)+",70,40,"+rand(.2,.5)+")"; ctx.beginPath(); ctx.arc(rand(0,W),rand(0,H),rand(1,4),0,6.28); ctx.fill(); }
  for(let i=0;i<5;i++){
    const x = rand(.1,.9)*W, y = rand(.1,.9)*H, rr = rand(.08,.16)*Math.min(W,H);
    const g = ctx.createRadialGradient(x,y,2,x,y,rr); g.addColorStop(0,"rgba(96,72,40,.85)"); g.addColorStop(1,"rgba(96,72,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,rr,0,6.28); ctx.fill();
  }
  for(let i=0;i<16;i++){ ctx.strokeStyle = "rgba(227,182,79,.8)"; ctx.lineWidth = 2; ctx.beginPath(); const x=rand(0,W), y=rand(0,H); ctx.moveTo(x,y); ctx.lineTo(x+rand(-18,18), y+rand(-8,8)); ctx.stroke(); }
}

/* ======================= 6. play: boop the bunny when she pops out ======================= */
function boopGame(stage, api){
  stage.classList.add("g-boop");
  const field = h("div","boop-field"); stage.appendChild(field);
  const holes = [];
  for(let i=0;i<6;i++){
    const hole = h("div","boop-hole", '<div class="boop-pit"></div><button class="boop-bun" type="button" tabindex="-1" aria-label="Boop the bunny">'+FACE+'</button><div class="boop-lip"></div>');
    hole.querySelector("svg").setAttribute("data-skin", api.skin || "snowball");
    field.appendChild(hole); holes.push(hole);
  }
  const N = 6; let got = 0, cur = -1, hideT = null, nextT = null, alive = true;
  function show(){
    if(!alive || got>=N) return;
    let i; do{ i = Math.floor(Math.random()*holes.length); } while(i===cur);
    cur = i; const hole = holes[i];
    hole.classList.remove("booped"); hole.classList.add("up");
    const btn = hole.querySelector(".boop-bun"); btn.tabIndex = 0;
    FX.sfx("tick");
    hideT = setTimeout(()=>hide(hole), Math.max(700, 1250 - got*70));
  }
  function hide(hole){
    hole.classList.remove("up"); hole.querySelector(".boop-bun").tabIndex = -1;
    nextT = setTimeout(show, rand(280,560));
  }
  field.addEventListener("click", e => {
    const btn = e.target.closest(".boop-bun"); if(!btn) return;
    const hole = btn.parentElement;
    if(!hole.classList.contains("up") || hole.classList.contains("booped")) return;
    hole.classList.add("booped"); clearTimeout(hideT);
    got++;
    FX.sfx("boop"); FX.buzz(12);
    FX.burstAt(btn,{type:"heart",count:9,speed:3.4,up:true,size:9});
    api.progress(got/N, got+" of "+N+" boops");
    if(got>=N){ setTimeout(()=>{ hole.classList.remove("up"); api.win(); }, 450); }
    else hideT = setTimeout(()=>hide(hole), 420);
  });
  nextT = setTimeout(show, 600);
  api.progress(0, "0 of "+N+" boops");
  return () => { alive = false; clearTimeout(hideT); clearTimeout(nextT); };
}

/* ======================= 7. health check: tap each spot ======================= */
function checkGame(stage, api){
  stage.classList.add("g-check");
  const wrap = h("div","spot-wrap"); stage.appendChild(wrap);
  const art = api.bunnyArt(); art.setAttribute("class","bunny m2"); wrap.appendChild(art);
  const SPOTS = [
    {x:60, y:86,  name:"Eyes",  ok:"Eyes look good",  tip:"bright and clear, with no crust or weepiness."},
    {x:37, y:97,  name:"Nose",  ok:"Nose looks good", tip:"clean and dry. Lots of sneezing can mean a cold."},
    {x:74, y:30,  name:"Ears",  ok:"Ears look good",  tip:"clean inside, with no dark crust or head tilting."},
    {x:50, y:112, name:"Teeth", ok:"Teeth look good", tip:"front teeth meet neatly and {bunny} is eating normally."},
    {x:170,y:108, name:"Poops", ok:"Poops look good", tip:"plenty of round, dry droppings and a clean bottom."}
  ];
  let got = 0; const timers = [];
  SPOTS.forEach((s,i) => {
    const b = h("button","spot"); b.type = "button";
    b.style.left = (s.x/200*100)+"%"; b.style.top = (s.y/175*100)+"%";
    b.style.animationDelay = (i*180)+"ms";
    b.setAttribute("aria-label", "Check "+s.name.toLowerCase());
    b.innerHTML = '<span class="spot-ring"></span><span class="spot-dot"></span>';
    b.addEventListener("click", () => {
      if(b.classList.contains("done")) return;
      b.classList.add("done"); got++;
      FX.sfx("chime"); FX.buzz(8);
      FX.burstAt(b,{type:"sparkle",count:10,speed:3});
      api.say(s.ok+": "+api.fill(s.tip), "ok");
      api.progress(got/SPOTS.length, got+" of "+SPOTS.length+" checked");
      if(got===SPOTS.length) timers.push(setTimeout(()=>api.win(), 1400));
    });
    wrap.appendChild(b);
  });
  api.progress(0, "0 of "+SPOTS.length+" checked");
  return () => timers.forEach(clearTimeout);
}

/* ======================= 8. cuddles: stroke the bunny ======================= */
function petGame(stage, api){
  stage.classList.add("g-pet");
  const wrap = h("div","pet-wrap"); stage.appendChild(wrap);
  const art = api.bunnyArt(); art.setAttribute("class","bunny m2"); wrap.appendChild(art);
  const purr = h("span","purr-text","tooth purr..."); wrap.appendChild(purr);
  let love = 0, last = null, down = false, heartDist = 0, purred = false, done = false;
  const need = () => wrap.getBoundingClientRect().width * 3.6;
  function onBunny(e){
    const r = art.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width*200, y = (e.clientY-r.top)/r.height*175;
    const body = ((x-116)/62)**2 + ((y-118)/46)**2 <= 1;
    const head = (x-72)**2 + (y-92)**2 <= 40*40;
    return body || head;
  }
  wrap.addEventListener("pointerdown", e => { down = true; last = {x:e.clientX,y:e.clientY}; try{ wrap.setPointerCapture(e.pointerId); }catch(_){} });
  wrap.addEventListener("pointermove", e => {
    if(!down || done) return;
    const p = {x:e.clientX,y:e.clientY};
    if(last && onBunny(e)){
      const d = Math.hypot(p.x-last.x, p.y-last.y);
      love += d/need(); heartDist += d;
      if(heartDist>46){ heartDist = 0; FX.burst(p.x,p.y-10,{type:"heart",count:1,speed:1.2,up:true,gravity:-.02,life:50,size:9}); FX.sfx("tick"); }
      art.classList.toggle("content", love>.4);
      if(love>.6 && !purred){ purred = true; purr.classList.add("show"); FX.sfx("purr"); FX.buzz([8,40,8,40,8]); }
      api.progress(Math.min(1,love), love>.6 ? "Tooth purrs! Keep going" : love>.4 ? "Eyes closing..." : "Gentle strokes");
      if(love>=1){ done = true; FX.burstAt(art,{type:"heart",count:22,speed:5,size:10}); api.win(); }
    }
    last = p;
  });
  const end = () => { down = false; last = null; };
  wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
  api.progress(0, "Gentle strokes");
  return () => {};
}

/* ======================= brushing: sweep away loose fluff ======================= */
function brushGame(stage, api){
  stage.classList.add("g-pet","g-brush");
  const wrap = h("div","pet-wrap"); stage.appendChild(wrap);
  const art = api.bunnyArt(); art.setAttribute("class","bunny m2"); wrap.appendChild(art);
  const tufts = [];
  for(let i=0;i<14;i++){
    let x, y;
    if(i<10){ const a = rand(0,6.28), k = Math.sqrt(Math.random()); x = 116 + Math.cos(a)*50*k; y = 116 + Math.sin(a)*32*k; }
    else { const a = rand(0,6.28), k = Math.sqrt(Math.random()); x = 74 + Math.cos(a)*26*k; y = 88 + Math.sin(a)*24*k; }
    const t = h("i","fluff"); t.style.left = (x/200*100)+"%"; t.style.top = (y/175*100)+"%"; t.style.rotate = rand(0,360)+"deg";
    wrap.appendChild(t); tufts.push(t);
  }
  const N = tufts.length; let got = 0, down = false;
  wrap.addEventListener("pointerdown", e => { down = true; try{ wrap.setPointerCapture(e.pointerId); }catch(_){} sweep(e); });
  wrap.addEventListener("pointermove", e => { if(down) sweep(e); });
  const end = () => { down = false; };
  wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
  function sweep(e){
    const reach = Math.max(24, wrap.getBoundingClientRect().width*.07);
    for(const t of tufts){
      if(t.classList.contains("gone")) continue;
      const r = t.getBoundingClientRect();
      if(Math.hypot(e.clientX-(r.left+r.width/2), e.clientY-(r.top+r.height/2)) < reach){
        t.classList.add("gone"); got++;
        FX.burst(r.left+r.width/2, r.top+r.height/2, {type:"fluff",count:7,speed:2.2,gravity:-.01,drag:.96,life:60,size:8});
        FX.sfx("tick");
        api.progress(got/N, got+" of "+N+" fluff tufts");
        if(got===N){ art.classList.add("content"); FX.burstAt(art,{type:"sparkle",count:18,speed:4}); FX.sfx("purr"); api.win(); }
      }
    }
  }
  api.progress(0, "0 of "+N+" fluff tufts");
  return () => {};
}

/* ======================= nails: press and hold each paw ======================= */
function nailsGame(stage, api){
  stage.classList.add("g-nails");
  const grid = h("div","paw-grid"); stage.appendChild(grid);
  const names = ["Front left","Front right","Back left","Back right"];
  const HOLD = 1.1; let got = 0;
  const stops = [];
  names.forEach((n,i) => {
    const b = h("button","paw", '<svg class="paw-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="ring-bg"/><circle cx="50" cy="50" r="44" class="ring-fg" pathLength="100"/></svg>' + PAW + '<span></span>');
    b.type = "button"; b.querySelector("span").textContent = n; b.setAttribute("aria-label", n+" paw: press and hold");
    b.style.animationDelay = (i*70)+"ms";
    grid.appendChild(b);
    const fg = b.querySelector(".ring-fg");
    let p = 0, holding = false, done = false;
    const set = () => fg.style.strokeDashoffset = (100 - p*100);
    stops.push(loop(dt => {
      if(done || !holding) return;
      p += dt/HOLD; set();
      if(p>=1){
        done = true; holding = false; b.classList.add("done"); b.classList.remove("holding"); got++;
        FX.sfx("chime"); FX.buzz(10); FX.burstAt(b,{type:"sparkle",count:12,speed:3});
        api.say(n+" paw: all trimmed.", "ok");
        api.progress(got/4, got+" of 4 paws");
        if(got===4) setTimeout(()=>api.win(), 500);
      }
    }));
    const start = () => { if(done) return; holding = true; b.classList.add("holding"); FX.sfx("tick"); };
    const stop = () => {
      if(done || !holding) return;
      holding = false; b.classList.remove("holding");
      if(p>0.05){ api.say("Gentle and steady. Hold until the ring fills.", "warn"); FX.sfx("wrong"); }
      p = 0; set();
    };
    b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); start(); });
    b.addEventListener("pointerup", stop); b.addEventListener("pointercancel", stop); b.addEventListener("lostpointercapture", stop);
    b.addEventListener("keydown", e => { if((e.key===" "||e.key==="Enter") && !e.repeat){ e.preventDefault(); start(); } });
    b.addEventListener("keyup", e => { if(e.key===" "||e.key==="Enter"){ e.preventDefault(); stop(); } });
    b.addEventListener("contextmenu", e => e.preventDefault());
    set();
  });
  api.progress(0, "0 of 4 paws");
  return () => stops.forEach(s=>s());
}

/* ======================= free play helpers ======================= */
function onBunnyBody(art, e){
  const r = art.getBoundingClientRect();
  const x = (e.clientX-r.left)/r.width*200, y = (e.clientY-r.top)/r.height*175;
  return ((x-116)/62)**2 + ((y-118)/46)**2 <= 1 || (x-72)**2 + (y-92)**2 <= 40*40 || (x>48 && x<96 && y>0 && y<70);
}
const SNACK_ICON = {
  carrot:    svg('<path d="M14 54 L42 20 C46 15 53 21 49 26 Z" fill="#f08a3c"/><path d="M24 42 l4 3 M31 34 l4 3 M38 26 l3 3" stroke="#d06a22" stroke-width="2" stroke-linecap="round"/><path d="M45 21 C44 11 50 5 55 5 C53 10 53 15 47 22Z" fill="#6fbf73"/><path d="M47 23 C53 18 60 19 61 22 C57 25 52 25 47 23Z" fill="#4f9a57"/>'),
  apple:     svg('<path d="M6 42 A26 26 0 0 1 58 42 Z" fill="#fff3d6"/><path d="M6 42 A26 26 0 0 1 58 42" fill="none" stroke="#e0464f" stroke-width="5"/><ellipse cx="26" cy="33" rx="2" ry="3.6" fill="#5a3320"/><ellipse cx="38" cy="33" rx="2" ry="3.6" fill="#5a3320"/>'),
  strawberry:svg('<path d="M32 58 C16 46 12 30 18 22 C24 16 40 16 46 22 C52 30 48 46 32 58Z" fill="#e0464f"/><g fill="#ffe28a"><circle cx="26" cy="30" r="1.5"/><circle cx="36" cy="28" r="1.5"/><circle cx="30" cy="38" r="1.5"/><circle cx="40" cy="38" r="1.5"/><circle cx="24" cy="40" r="1.5"/><circle cx="33" cy="47" r="1.5"/></g><path d="M18 20 L26 16 L32 8 L38 16 L46 20 L36 22 L32 26 L28 22Z" fill="#5cae5f"/>'),
  blueberry: svg('<circle cx="22" cy="38" r="12" fill="#4a5fb5"/><circle cx="42" cy="38" r="12" fill="#3d4f9e"/><circle cx="32" cy="22" r="12" fill="#5a70c8"/><path d="M29 15 l3 3 l3 -3" stroke="#2c3a73" stroke-width="2" fill="none"/>'),
  banana:    svg('<circle cx="32" cy="32" r="22" fill="#fff1b8" stroke="#f1d27d" stroke-width="5"/><circle cx="32" cy="32" r="6" fill="none" stroke="#e8cf8a" stroke-width="2"/><circle cx="32" cy="24" r="1.6" fill="#8d6a3a"/><circle cx="39" cy="35" r="1.6" fill="#8d6a3a"/><circle cx="25" cy="35" r="1.6" fill="#8d6a3a"/>'),
  raspberry: svg('<g fill="#d8436b"><circle cx="24" cy="30" r="7"/><circle cx="40" cy="30" r="7"/><circle cx="32" cy="24" r="7"/><circle cx="28" cy="40" r="7"/><circle cx="38" cy="40" r="7"/><circle cx="32" cy="50" r="6"/></g><g fill="#f07a98"><circle cx="22" cy="28" r="2"/><circle cx="38" cy="28" r="2"/><circle cx="30" cy="38" r="2"/></g><path d="M26 16 L32 20 L38 16" stroke="#5cae5f" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  pear:      svg('<path d="M32 10 C38 10 38 20 42 26 C52 36 48 58 32 58 C16 58 12 36 22 26 C26 20 26 10 32 10Z" fill="#cfdc6f"/><path d="M32 18 C36 18 36 26 39 30 C46 38 43 52 32 52 C21 52 18 38 25 30 C28 26 28 18 32 18Z" fill="#fbf6dc"/><path d="M32 10 V4" stroke="#7a5233" stroke-width="3" stroke-linecap="round"/>'),
  pepper:    svg('<path d="M14 26 C14 14 50 14 50 26 C52 40 44 56 32 56 C20 56 12 40 14 26Z" fill="#e0464f"/><path d="M22 26 C22 20 42 20 42 26 C43 36 38 48 32 48 C26 48 21 36 22 26Z" fill="#ffd9d0"/><path d="M32 16 C32 10 36 8 38 8" stroke="#4f9a57" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  peapod:    svg('<path d="M8 40 C16 22 46 16 58 22 C50 38 22 48 8 40Z" fill="#6fbf73"/><circle cx="22" cy="34" r="5" fill="#a8e08f"/><circle cx="33" cy="30" r="5" fill="#a8e08f"/><circle cx="44" cy="26" r="5" fill="#a8e08f"/><path d="M56 22 C58 16 62 16 62 16" stroke="#4f9a57" stroke-width="3" fill="none" stroke-linecap="round"/>')
};
const SNACKS = [
  {name:"Carrot slice",    icon:SNACK_ICON.carrot,     colors:["#f08a3c","#f7b06e"]},
  {name:"Apple slice",     icon:SNACK_ICON.apple,      colors:["#fff3d6","#e0464f"]},
  {name:"Strawberry",      icon:SNACK_ICON.strawberry, colors:["#e0464f","#ff8a8f"]},
  {name:"Blueberries",     icon:SNACK_ICON.blueberry,  colors:["#4a5fb5","#8ea0e8"]},
  {name:"Banana slice",    icon:SNACK_ICON.banana,     colors:["#fff1b8","#f1d27d"]},
  {name:"Raspberry",       icon:SNACK_ICON.raspberry,  colors:["#d8436b","#f07a98"]},
  {name:"Pear slice",      icon:SNACK_ICON.pear,       colors:["#cfdc6f","#fbf6dc"]},
  {name:"Bell pepper",     icon:SNACK_ICON.pepper,     colors:["#e0464f","#ffd9d0"]},
  {name:"Pea pod",         icon:SNACK_ICON.peapod,     colors:["#6fbf73","#a8e08f"]},
  {name:"Romaine",         icon:ICON.romaine,          colors:["#6fbf73","#8fd18a"]},
  {name:"Cilantro",        icon:ICON.cilantro,         colors:["#4f9a57","#6fbf73"]},
  {name:"Parsley",         icon:ICON.parsley,          colors:["#3f8a4a","#4f9a57"]},
  {name:"Basil",           icon:ICON.basil,            colors:["#5cae5f","#6fbf73"]},
  {name:"Mint",            icon:ICON.mint,             colors:["#7cc48c","#8fd18a"]},
  {name:"Dandelion",       icon:ICON.dandelion,        colors:["#5cae5f","#f6c94c"]},
  {name:"Bok choy",        icon:ICON.bokchoy,          colors:["#4f9a57","#eef6e4"]},
  {name:"Hay cube",        icon:ICON.haycube,          colors:["#e3b64f","#f1d27d"]}
];

/* ======================= free play: endless snack bar ======================= */
function snackGame(stage, api){
  stage.classList.add("g-snack");
  const wrap = h("div","snack-wrap"); stage.appendChild(wrap);
  const art = api.bunnyArt(); art.setAttribute("class","bunny m3"); wrap.appendChild(art);
  const crave = h("div","snack-crave"); wrap.appendChild(crave);
  const tray = h("div","snack-tray"); stage.appendChild(tray);
  let fav = null, eaten = 0, sinceCheer = 0;
  const timers = [];
  function newFav(){
    fav = SNACKS[Math.floor(Math.random()*SNACKS.length)];
    crave.innerHTML = '<span>Craving</span>' + fav.icon;
    crave.setAttribute("aria-label", "Craving: "+fav.name);
    crave.classList.remove("pop"); void crave.offsetWidth; crave.classList.add("pop");
  }
  function pickSnack(){
    const onTray = [...tray.children].map(c=>c._s);
    if(fav && !onTray.includes(fav) && Math.random()<.3) return fav;
    const pool = SNACKS.filter(s=>!onTray.includes(s));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  function mouth(){ const r = art.getBoundingClientRect(); return {x:r.left + r.width*(40/200), y:r.top + r.height*(104/175), w:r.width}; }
  function makeCard(){
    const s = pickSnack();
    const c = h("button","snack-card", s.icon + '<span></span>'); c.type = "button"; c._s = s;
    c.querySelector("span").textContent = s.name; c.setAttribute("aria-label", "Feed "+s.name);
    let sx=0, sy=0, moved=false, down=false;
    c.addEventListener("pointerdown", e => { if(c._busy) return; down=true; moved=false; sx=e.clientX; sy=e.clientY; try{ c.setPointerCapture(e.pointerId); }catch(_){} c.classList.add("held"); });
    c.addEventListener("pointermove", e => {
      if(!down) return;
      if(!moved && Math.hypot(e.clientX-sx, e.clientY-sy) > 8) moved = true;
      if(moved) c.style.translate = (e.clientX-sx)+"px "+(e.clientY-sy)+"px";
    });
    const up = e => {
      if(!down) return; down=false; c.classList.remove("held");
      if(e.type==="pointercancel"){ c.style.translate = ""; return; }
      if(!moved){ feed(c); return; }
      const m = mouth();
      if(Math.hypot(e.clientX-m.x, e.clientY-m.y) < m.w*.28) feed(c, true);
      else c.style.translate = "";
    };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){ e.preventDefault(); feed(c); } });
    return c;
  }
  function feed(c, dropped){
    if(c._busy) return; c._busy = true;
    const s = c._s, sr = stage.getBoundingClientRect(), cr = c.getBoundingClientRect(), m = mouth();
    const fly = h("div","snack-fly", s.icon);
    fly.style.left = (cr.left-sr.left+cr.width/2-24)+"px"; fly.style.top = (cr.top-sr.top+cr.height/2-24)+"px";
    if(dropped) fly.style.transition = "transform .18s ease-in, opacity .18s";
    stage.appendChild(fly);
    c.classList.add("gone");
    FX.sfx("pop");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      fly.style.transform = "translate("+(m.x-cr.left-cr.width/2)+"px,"+(m.y-cr.top-cr.height/2)+"px) scale(.45) rotate("+rand(-30,30)+"deg)";
      fly.style.opacity = ".6";
    }));
    timers.push(setTimeout(()=>{ fly.remove(); munch(s); }, dropped ? 180 : 380));
    timers.push(setTimeout(()=>{ const n = makeCard(); n.classList.add("enter"); c.replaceWith(n); }, 520));
  }
  function munch(s){
    const m = mouth();
    art.classList.remove("munch"); void art.getBoundingClientRect(); art.classList.add("munch");
    [0,130,260,390].forEach(d => timers.push(setTimeout(()=>FX.sfx("crunch"), d)));
    [0,220,440].forEach(d => timers.push(setTimeout(()=>FX.burst(m.x-6, m.y+4, {type:"dust", colors:s.colors, count:5, speed:2.2, up:true, spread:2.4, gravity:.22, life:32, size:7}), d)));
    FX.buzz(8);
    eaten++; sinceCheer++;
    api.stat("snacks");
    api.progress(null, eaten === 1 ? "1 snack this visit" : eaten+" snacks this visit");
    if(s===fav){
      timers.push(setTimeout(()=>{
        wrap.classList.remove("binky"); void wrap.offsetWidth; wrap.classList.add("binky");
        FX.burst(m.x+20, m.y-30, {type:"heart", count:16, speed:4.5, up:true, size:10});
        FX.sfx("chime");
        api.say(api.fill("Favorite snack! {Bunny} did a Tooth purr!"), "ok");
        sinceCheer = 0;
      }, 450));
      timers.push(setTimeout(newFav, 1600));
    } else if(sinceCheer >= 4 && Math.random() < .55){
      sinceCheer = 0;
      timers.push(setTimeout(()=>{ FX.burst(m.x+20, m.y-20, {type:"heart", count:6, speed:2.6, up:true, size:8}); api.say(api.cheer("snack"), "ok"); }, 450));
    }
  }
  newFav();
  for(let i=0;i<5;i++){ const c = makeCard(); c.style.animationDelay = (i*60)+"ms"; tray.appendChild(c); }
  api.progress(null, "Tap or drag a snack to feed");
  return () => timers.forEach(clearTimeout);
}

/* ======================= free play: pet with a hand ======================= */
const HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#f6d3b8" stroke="#c98f6e" stroke-width="2.2" stroke-linejoin="round"><rect x="14" y="28" width="9" height="27" rx="4.5"/><rect x="23" y="30" width="9" height="30" rx="4.5"/><rect x="32" y="30" width="9" height="29" rx="4.5"/><rect x="41" y="28" width="8.5" height="24" rx="4.25"/><path d="M12 12 C12 6 50 6 50 12 L50 36 C50 41 12 41 12 36 Z"/><path d="M50 18 C59 18 63 27 59 33 L51 39 Z"/></g><path d="M27 20 c-2 -3 -7 -1 -5 3 l5 5 l5 -5 c2 -4 -3 -6 -5 -3z" fill="#f29fb2"/></svg>';
function petFreeGame(stage, api){
  stage.classList.add("g-pet","g-petfree");
  const wrap = h("div","pet-wrap"); stage.appendChild(wrap);
  const art = api.bunnyArt(); art.setAttribute("class","bunny m2"); wrap.appendChild(art);
  const purr = h("span","purr-text","tooth purr..."); wrap.appendChild(purr);
  const hand = h("div","pet-hand", HAND); stage.appendChild(hand);
  let down = false, last = null, dist = 0, stroke = 0, hearts = 0, idleT = null, sinceCheer = 0, purrT = 0;
  function place(e){
    const r = stage.getBoundingClientRect();
    hand.style.left = (e.clientX-r.left)+"px"; hand.style.top = (e.clientY-r.top)+"px";
  }
  function settle(){
    clearTimeout(idleT);
    idleT = setTimeout(()=>{ art.classList.remove("content"); purr.classList.remove("show"); stroke = 0; }, 2600);
  }
  stage.addEventListener("pointerdown", e => {
    down = true; last = {x:e.clientX, y:e.clientY};
    try{ stage.setPointerCapture(e.pointerId); }catch(_){}
    place(e); hand.classList.add("on"); clearTimeout(idleT);
  });
  stage.addEventListener("pointermove", e => {
    if(!down) return;
    place(e);
    const p = {x:e.clientX, y:e.clientY}, d = last ? Math.hypot(p.x-last.x, p.y-last.y) : 0;
    last = p;
    if(!onBunnyBody(art, e)){ hand.classList.remove("petting"); return; }
    hand.classList.add("petting");
    const w = wrap.getBoundingClientRect().width;
    stroke += d; dist += d;
    if(stroke > w*.7) art.classList.add("content");
    if(dist > w*.95){
      dist = 0; hearts++; sinceCheer++;
      FX.burst(p.x, p.y-36, {type:"heart", count: 2 + Math.floor(Math.random()*2), speed:2, up:true, gravity:-.03, life:60, size:9});
      FX.sfx("tick"); FX.buzz(6);
      api.stat("hearts");
      api.progress(null, hearts === 1 ? "1 heart" : hearts+" hearts");
      const now = performance.now();
      if(art.classList.contains("content") && now - purrT > 6000 && Math.random() < .5){
        purrT = now; purr.classList.remove("show"); void purr.offsetWidth; purr.classList.add("show"); FX.sfx("purr");
      }
      if(sinceCheer >= 10 && Math.random() < .5){
        sinceCheer = 0;
        FX.burstAt(art, {type:"heart", count:14, speed:4, size:10});
        api.say(api.cheer("pet"), "ok");
      }
    }
  });
  const end = () => { down = false; last = null; hand.classList.remove("on","petting"); settle(); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  api.progress(null, "Hold and drag to pet");
  return () => clearTimeout(idleT);
}

window.BUNNY_GAMES = {
  snack:  {title:"Snack bar",           how:"Tap a snack, or drag it to the bunny's mouth. Feed as many as you like! (In real life, fruit is a tiny treat.)", start:snackGame, endless:true},
  petfree:{title:"Pet the bunny",       how:"Hold and drag over the bunny to pet it. No goals, just cuddles.", start:petFreeGame, endless:true},
  hay:    {title:"Fill the hay rack",   how:"Drag each tuft of hay into the rack.", start:hayGame},
  water:  {title:"Fresh water",         how:"Hold to pour. Let go when the water reaches the fill line.", start:waterGame},
  greens: {title:"Salad bar",           how:"Tap the greens that are safe for bunnies. Skip the rest!", start:pickGame({need:5, items:GREENS, particle:"leaf"})},
  pellets:{title:"Catch the pellets",   how:"Slide the bowl to catch 12 pellets. Hay cubes count double.", start:catchGame},
  litter: {title:"Spot clean",          how:"Scrub the mess away with your finger.", start:scrubGame({cls:"litter", label:"Scrub here", paint:paintLitter, goal:.9, brush:.075, dust:"dust"})},
  play:   {title:"Peek-a-boo",          how:"Boop the bunny each time it pops out of a tunnel.", start:boopGame},
  check:  {title:"Health check",        how:"Tap each glowing spot to check it.", start:checkGame},
  love:   {title:"Cuddle time",         how:"Stroke the bunny gently, head to tail, until the tooth purrs start.", start:petGame},
  brush:  {title:"Brushing",            how:"Sweep over the loose fluff to brush it away.", start:brushGame},
  deep:   {title:"Deep clean",          how:"Scrub the whole floor until it sparkles.", start:scrubGame({cls:"deep", label:"Scrub everywhere", paint:paintGrime, goal:.86, brush:.09, dust:"dust"})},
  toys:   {title:"Toy box",             how:"Pick 3 chew toys that are safe for bunnies.", start:pickGame({need:3, items:TOYS, particle:"sparkle"})},
  nails:  {title:"Nail trim",           how:"Press and hold each paw until the ring fills. Gentle and steady!", start:nailsGame}
};
})();
