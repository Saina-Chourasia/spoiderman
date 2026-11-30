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

let rvs = d.querySelectorAll(".rv");
rvs.forEach(function (el) {
  let delay = parseInt(el.dataset.d || "0");
  el.style.setProperty("--bd", "-" + delay * 1.3 + "s");
  el.style.transitionDelay = delay * 0.12 + "s";
});

let io = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("sh");
        io.unobserve(en.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
);

rvs.forEach(function (el) {
  io.observe(el);
});

if (rm) {
  rvs.forEach(function (el) {
    el.classList.add("sh");
  });
}

let sps = [
  {
    nm: "MILES MORALES",
    er: "EARTH-1610",
    rl: "THE SPARK THAT STARTS THE FIRE",
    pws: [85, 70, 95],
    qt: "Everyone keeps telling me it gets better. I think I gotta make it better.",
    cls: "t-miles",
    acc: "#e63946",
    img: "https://picsum.photos/seed/miles-morales-portrait/500/700",
  },
  {
    nm: "GWEN STACY",
    er: "EARTH-65",
    rl: "THE BEAT BEHIND THE MASK",
    pws: [80, 90, 75],
    qt: "Sometimes the people closest to you are the ones you gotta protect the most.",
    cls: "t-gwen",
    acc: "#ff70a6",
    img: "https://picsum.photos/seed/gwen-stacy-drums/500/700",
  },
  {
    nm: "MIGUEL O'HARA",
    er: "EARTH-928",
    rl: "THE WEIGHT OF EVERY UNIVERSE",
    pws: [95, 85, 80],
    qt: "The canon is not a suggestion. It is the architecture of reality itself.",
    cls: "t-miguel",
    acc: "#00f5d4",
    img: "https://picsum.photos/seed/miguel-ohara-2099/500/700",
  },
  {
    nm: "HOBIE BROWN",
    er: "EARTH-138",
    rl: "THE ANARCHIST WITH A WEB",
    pws: [70, 95, 85],
    qt: "I don't do what I'm told. I do what needs doing.",
    cls: "t-hobie",
    acc: "#ffd60a",
    img: "https://picsum.photos/seed/hobie-brown-punk/500/700",
  },
  {
    nm: "PETER B. PARKER",
    er: "EARTH-616",
    rl: "THE ONE WHO CAME BACK",
    pws: [75, 60, 70],
    qt: "You don't need the suit to be Spider-Man. You just need to keep showing up.",
    cls: "t-peterb",
    acc: "#c1854e",
    img: "https://picsum.photos/seed/peter-b-parker/500/700",
  },
];

let tabs = d.querySelectorAll(".t");
let crd = d.getElementById("crd");
let ci = d.getElementById("ci");
let duo = d.getElementById("duo");
let etg = d.getElementById("etg");
let snm = d.getElementById("snm");
let rl = d.getElementById("rl");
let qt = d.getElementById("qt");
let fls = d.querySelectorAll(".fl");
let cur = 0;

function setCard(i) {
  let sp = sps[i];
  crd.className = "crd " + sp.cls;
  d.documentElement.style.setProperty("--accent", sp.acc);
  ci.src = sp.img;
  ci.alt = sp.nm.toLowerCase().replace(/ /g, " ") + " portrait";
  etg.textContent = sp.er;
  snm.textContent = sp.nm;
  rl.textContent = sp.rl;
  qt.innerHTML = "<span>" + sp.qt + "</span>";
  fls.forEach(function (f, j) {
    f.style.width = "0%";
    setTimeout(function () {
      f.style.width = sp.pws[j] + "%";
    }, 80);
  });
  tabs.forEach(function (t, j) {
    t.classList.toggle("act", j === i);
    t.setAttribute("aria-selected", j === i ? "true" : "false");
  });
  cur = i;
}

tabs.forEach(function (t) {
  t.addEventListener("click", function () {
    let i = parseInt(t.dataset.i);
    if (i !== cur) {
      setCard(i);
      thwip();
    }
  });
});

setCard(0);

let evs = d.querySelectorAll(".ev");
let cnum = d.getElementById("cnum");

let cio = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("sh");
        let n = en.target.dataset.c;
        if (n) cnum.textContent = n.padStart(2, "0");
      }
    });
  },
  { threshold: 0.4, rootMargin: "0px 0px -20% 0px" },
);

evs.forEach(function (el) {
  cio.observe(el);
});

let lns = d.querySelectorAll(".rv2");
let lio = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("sh2");
        lio.unobserve(en.target);
      }
    });
  },
  { threshold: 0.2 },
);

lns.forEach(function (el, i) {
  el.style.transitionDelay = i * 0.15 + "s";
  lio.observe(el);
});

if (rm) {
  evs.forEach(function (el) {
    el.classList.add("sh");
  });
  lns.forEach(function (el) {
    el.classList.add("sh2");
  });
}
