// Bunny Day effects: particles on a full-screen canvas, little synthesized sounds, shakes and haptics.
(function(){
const FX = {};
const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- particles ---------- */
let canvas = null, ctx = null, parts = [], raf = 0, dpr = 1;
function ensure(){
  if(canvas) return;
  canvas = document.createElement("canvas");
  canvas.className = "fx-layer";
  canvas.setAttribute("aria-hidden","true");
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  size(); window.addEventListener("resize", size);
}
function size(){
  dpr = Math.min(window.devicePixelRatio||1, 2);
  canvas.width = innerWidth*dpr; canvas.height = innerHeight*dpr;
  canvas.style.width = innerWidth+"px"; canvas.style.height = innerHeight+"px";
}
const PALETTE = {
  heart:   ["#f29fb2","#f7c2cd","#e9798f"],
  confetti:["#f29fb2","#e3b64f","#7cc48c","#8ec5ff","#fff6e0"],
  sparkle: ["#fff6c8","#ffe28a","#ffffff"],
  leaf:    ["#6fbf73","#9bd67e","#4f9a57"],
  drop:    ["#8ec5ff","#bfe0ff","#5aa8f0"],
  straw:   ["#e3b64f","#f1d27d","#c99a33"],
  fluff:   ["#ffffff","#f6f1ea","#e9e2d9"],
  dust:    ["#cdbb9c","#ddd0b8","#bfae8f"],
  pellet:  ["#a77b4f","#8d6640","#bf9465"]
};
FX.burst = function(x, y, o){
  o = o || {};
  ensure();
  const type = o.type || "confetti", cols = o.colors || PALETTE[type] || PALETTE.confetti;
  const n = reduce ? Math.min(5, o.count||14) : (o.count||14);
  for(let i=0;i<n;i++){
    const a = o.up ? (-Math.PI/2 + (Math.random()-.5)*(o.spread||1.6)) : Math.random()*Math.PI*2;
    const sp = (o.speed||4.5)*(.45+Math.random()*.9);
    parts.push({
      x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-(o.lift||0),
      g: o.gravity==null ? .16 : o.gravity, drag: o.drag||.985,
      life:0, max:(o.life||55)*(.7+Math.random()*.6),
      s:(o.size||7)*(.6+Math.random()*.8), r:Math.random()*6.28, vr:(Math.random()-.5)*.3,
      type, c:cols[i%cols.length]
    });
  }
  if(!raf) raf = requestAnimationFrame(tick);
};
FX.burstAt = function(el, o){
  const r = el.getBoundingClientRect();
  FX.burst(r.left+r.width/2, r.top+r.height/2, o);
};
function heart(s){
  ctx.beginPath();
  ctx.moveTo(0, s*.35);
  ctx.bezierCurveTo(-s*1.1,-s*.35,-s*.45,-s*1.05,0,-s*.45);
  ctx.bezierCurveTo(s*.45,-s*1.05,s*1.1,-s*.35,0,s*.35);
  ctx.fill();
}
function star(s){
  ctx.beginPath();
  for(let i=0;i<8;i++){ const rr = i%2 ? s*.35 : s; const a = i*Math.PI/4; ctx.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); }
  ctx.closePath(); ctx.fill();
}
function tick(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for(let i=parts.length-1;i>=0;i--){
    const p = parts[i];
    p.life++; p.vx*=p.drag; p.vy = p.vy*p.drag + p.g; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
    if(p.life>p.max){ parts.splice(i,1); continue; }
    const k = 1 - p.life/p.max;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.type==="heart"?p.vx*.05:p.r);
    ctx.globalAlpha = Math.min(1, k*1.6); ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
    switch(p.type){
      case "heart": heart(p.s); break;
      case "sparkle": star(p.s*(.6+k*.6)); break;
      case "leaf": ctx.beginPath(); ctx.ellipse(0,0,p.s,p.s*.45,0,0,6.28); ctx.fill(); break;
      case "drop": ctx.beginPath(); ctx.arc(0,0,p.s*.45,0,6.28); ctx.fill(); break;
      case "straw": ctx.lineWidth=2; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(-p.s,0); ctx.lineTo(p.s,0); ctx.stroke(); break;
      case "fluff": ctx.globalAlpha*=.85; ctx.beginPath(); ctx.arc(0,0,p.s*.6,0,6.28); ctx.fill(); break;
      case "dust": case "pellet": ctx.beginPath(); ctx.arc(0,0,p.s*.35,0,6.28); ctx.fill(); break;
      default: ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);
    }
    ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(tick) : 0;
  if(!raf) ctx.clearRect(0,0,innerWidth,innerHeight);
}

/* ---------- shake & haptics ---------- */
FX.shake = function(el){
  if(!el || reduce) return;
  el.classList.remove("fx-shake"); void el.offsetWidth; el.classList.add("fx-shake");
  setTimeout(()=>el.classList.remove("fx-shake"), 450);
};
FX.buzz = function(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms||12); }catch(e){} };

/* ---------- sound ---------- */
let ac = null, muted = false;
try{ muted = localStorage.getItem("bunny-day:muted")==="1"; }catch(e){}
function audio(){
  if(muted) return null;
  if(!ac){ const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return null; ac = new AC(); }
  if(ac.state==="suspended") ac.resume();
  return ac;
}
function tone(f, dur, o){
  o = o || {}; const a = audio(); if(!a) return;
  const t = a.currentTime + (o.delay||0);
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = o.type||"sine";
  osc.frequency.setValueAtTime(f, t);
  if(o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f*o.slide), t+dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol||.12, t+.012);
  g.gain.exponentialRampToValueAtTime(.0001, t+dur);
  osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t+dur+.05);
}
let noiseBuf = null;
function noiseBuffer(a){
  if(noiseBuf) return noiseBuf;
  noiseBuf = a.createBuffer(1, a.sampleRate*1.5, a.sampleRate);
  const d = noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  return noiseBuf;
}
function noise(dur, o){
  o = o || {}; const a = audio(); if(!a) return;
  const t = a.currentTime + (o.delay||0);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = noiseBuffer(a);
  f.type = o.filter||"bandpass"; f.frequency.value = o.freq||1200; f.Q.value = o.q||1;
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(o.vol||.1, t+.01); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t, Math.random()); src.stop(t+dur+.05);
}
const SOUNDS = {
  pop:   ()=>tone(520,.12,{slide:1.8,vol:.11}),
  tick:  ()=>tone(980,.05,{type:"triangle",vol:.05}),
  boop:  ()=>{ tone(640,.14,{slide:1.6,vol:.13}); tone(1280,.08,{vol:.04,delay:.05}); },
  crunch:()=>{ noise(.07,{freq:2600,q:.7,vol:.09}); noise(.06,{freq:1800,q:.9,vol:.07,delay:.05}); },
  splash:()=>{ noise(.4,{freq:800,q:.5,vol:.13}); tone(300,.25,{slide:.5,vol:.05}); },
  scrub: ()=>noise(.07,{freq:3400,q:1.4,vol:.045}),
  catch: ()=>{ tone(880,.07,{type:"triangle",vol:.07}); tone(1320,.06,{type:"triangle",vol:.04,delay:.04}); },
  wrong: ()=>tone(290,.16,{type:"triangle",vol:.08,slide:.78}),
  chime: ()=>{ tone(784,.18,{vol:.09}); tone(1046,.26,{vol:.09,delay:.09}); },
  purr:  ()=>{ for(let i=0;i<5;i++) noise(.05,{freq:220,q:4,vol:.12,filter:"lowpass",delay:i*.07}); },
  win:   ()=>{ [523,659,784,1046].forEach((f,i)=>tone(f,.3,{vol:.1,type:"triangle",delay:i*.085})); tone(1568,.6,{vol:.045,delay:.36}); }
};
FX.sfx = function(name){ try{ if(SOUNDS[name]) SOUNDS[name](); }catch(e){} };

// a running water sound while pouring
let pourNode = null;
FX.pourStart = function(){
  const a = audio(); if(!a || pourNode) return;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
  src.buffer = noiseBuffer(a); src.loop = true;
  f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = .8;
  lfo.frequency.value = 7; lg.gain.value = 350; lfo.connect(lg).connect(f.frequency);
  g.gain.setValueAtTime(.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(.08, a.currentTime+.08);
  src.connect(f).connect(g).connect(a.destination); src.start(); lfo.start();
  pourNode = {src, lfo, g};
};
FX.pourStop = function(){
  if(!pourNode || !ac) { pourNode = null; return; }
  const {src, lfo, g} = pourNode; pourNode = null;
  g.gain.cancelScheduledValues(ac.currentTime);
  g.gain.setValueAtTime(Math.max(.0001, g.gain.value), ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime+.12);
  src.stop(ac.currentTime+.15); lfo.stop(ac.currentTime+.15);
};

FX.isMuted = ()=>muted;
FX.setMuted = function(v){
  muted = !!v;
  try{ localStorage.setItem("bunny-day:muted", muted?"1":"0"); }catch(e){}
  if(muted) FX.pourStop();
};
FX.reduce = reduce;
window.FX = FX;
})();
