let p = document.getElementById("p");
let bt = document.getElementById("bt");
let hd = document.getElementById("hd");
let w = window;
let d = document;
let on = false;
let ctx = null;
let nodes = [];
let tmr = null;

function calc() {
  let sh = d.documentElement.scrollHeight - w.innerHeight;
  let st = w.scrollY;
  let pct = sh > 0 ? (st / sh) * 100 : 0;
  p.style.setProperty("--sw", pct + "%");
}

function toggleBeat() {
  on = !on;
  bt.setAttribute("aria-pressed", on ? "true" : "false");
  if (on) {
    startBeat();
  } else {
    stopBeat();
  }
}

function startBeat() {
  if (!ctx) {
    let AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  let bpm = 92;
  let spb = 60 / bpm;
  let step = spb / 4;
  let next = ctx.currentTime + 0.05;
  let pos = 0;
  let kick = function (t) {
    let o = ctx.createOscillator();
    let g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    g.gain.setValueAtTime(0.8, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.3);
  };
  let snare = function (t) {
    let n = ctx.createBufferSource();
    let b = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    let data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    n.buffer = b;
    let f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1400;
    f.Q.value = 0.7;
    let g = ctx.createGain();
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    n.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    n.start(t);
    n.stop(t + 0.2);
  };
  let hat = function (t) {
    let n = ctx.createBufferSource();
    let b = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    let data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    n.buffer = b;
    let f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 7000;
    let g = ctx.createGain();
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    n.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    n.start(t);
    n.stop(t + 0.05);
  };
  let tick = function () {
    if (!on) return;
    while (next < ctx.currentTime + 0.1) {
      let beat = pos % 16;
      if (beat === 0 || beat === 8) kick(next);
      if (beat === 4 || beat === 12) snare(next);
      if (beat % 2 === 0) hat(next);
      next += step;
      pos++;
    }
    tmr = requestAnimationFrame(tick);
  };
  tick();
}

function stopBeat() {
  if (tmr) {
    cancelAnimationFrame(tmr);
    tmr = null;
  }
}

function thwip() {
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  let o = ctx.createOscillator();
  let g = ctx.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(880, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.1);
  g.gain.setValueAtTime(0.1, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  o.connect(g);
  g.connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.15);
}

bt.addEventListener("click", function () {
  toggleBeat();
  thwip();
});

w.addEventListener("scroll", calc, { passive: true });
w.addEventListener("resize", calc);
calc();

let keys = { b: "bt" };
d.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  let k = e.key.toLowerCase();
  if (keys[k]) {
    let el = d.getElementById(keys[k]);
    if (el) el.click();
  }
});

let links = d.querySelectorAll(".nv a");
links.forEach(function (a) {
  a.addEventListener("click", thwip);
});

let stks = d.querySelectorAll(".st");
stks.forEach(function (s) {
  let r = (Math.random() * 24 - 12).toFixed(1);
  s.style.setProperty("--r", r + "deg");
});

let rm = w.matchMedia("(prefers-reduced-motion: reduce)").matches;
let gl = d.querySelector(".gl");
if (gl && !rm) {
  let jit = function () {
    let x1 = (Math.random() * 6 - 3).toFixed(1);
    let y1 = (Math.random() * 4 - 2).toFixed(1);
    let x2 = (Math.random() * 6 - 3).toFixed(1);
    let y2 = (Math.random() * 4 - 2).toFixed(1);
    gl.style.textShadow =
      x1 +
      "px " +
      y1 +
      "px 0 var(--red), " +
      x2 +
      "px " +
      y2 +
      "px 0 var(--cyan)";
    setTimeout(jit, 80 + Math.random() * 150);
  };
  jit();
}
