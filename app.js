let p = document.getElementById("p");
let bt = document.getElementById("bt");
let w = window;
let d = document;
let rm = w.matchMedia("(prefers-reduced-motion: reduce)").matches;

let au = {
  ctx: null,
  on: false,
  timer: null,
  next: 0,
  pos: 0,
  noise: null,
  bpm: 92,
};

function getCtx() {
  if (!au.ctx) {
    let AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return null;
    au.ctx = new AC();
    let len = au.ctx.sampleRate * 1;
    let buf = au.ctx.createBuffer(1, len, au.ctx.sampleRate);
    let data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    au.noise = buf;
  }
  return au.ctx;
}

function kick(t) {
  let c = au.ctx;
  let o = c.createOscillator();
  let g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
  g.gain.setValueAtTime(0.8, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + 0.3);
}

function snare(t) {
  let c = au.ctx;
  let n = c.createBufferSource();
  n.buffer = au.noise;
  let f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 1800;
  f.Q.value = 0.8;
  let g = c.createGain();
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  n.connect(f);
  f.connect(g);
  g.connect(c.destination);
  n.start(t);
  n.stop(t + 0.15);
  let o = c.createOscillator();
  let og = c.createGain();
  o.type = "triangle";
  o.frequency.value = 180;
  og.gain.setValueAtTime(0.2, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  o.connect(og);
  og.connect(c.destination);
  o.start(t);
  o.stop(t + 0.08);
}

function hat(t) {
  let c = au.ctx;
  let n = c.createBufferSource();
  n.buffer = au.noise;
  let f = c.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 8000;
  let g = c.createGain();
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  n.connect(f);
  f.connect(g);
  g.connect(c.destination);
  n.start(t);
  n.stop(t + 0.05);
}

function sched() {
  let c = au.ctx;
  let spb = 60 / au.bpm;
  let step = spb / 4;
  while (au.next < c.currentTime + 0.12) {
    let b = au.pos % 16;
    if (b === 0 || b === 7 || b === 8) kick(au.next);
    if (b === 4 || b === 12) snare(au.next);
    if (b % 2 === 0) hat(au.next);
    au.next += step;
    au.pos++;
  }
}

function startBeat() {
  let c = getCtx();
  if (!c) return;
  if (c.state === "suspended") c.resume();
  au.next = c.currentTime + 0.06;
  au.pos = 0;
  au.timer = setInterval(sched, 30);
}

function stopBeat() {
  if (au.timer) {
    clearInterval(au.timer);
    au.timer = null;
  }
}

function toggleBeat() {
  au.on = !au.on;
  bt.setAttribute("aria-pressed", au.on ? "true" : "false");
  if (au.on) startBeat();
  else stopBeat();
}

function blip() {
  let c = getCtx();
  if (!c) return;
  if (c.state === "suspended") c.resume();
  let o = c.createOscillator();
  let g = c.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(880, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.1);
  g.gain.setValueAtTime(0.08, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
  o.connect(g);
  g.connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.15);
}

function calc() {
  let sh = d.documentElement.scrollHeight - w.innerHeight;
  let st = w.scrollY;
  let pct = sh > 0 ? (st / sh) * 100 : 0;
  p.style.setProperty("--sw", pct + "%");
}

bt.addEventListener("click", function () {
  toggleBeat();
  blip();
});

w.addEventListener("scroll", calc, { passive: true });
w.addEventListener("resize", calc);
calc();

let keys = {
  b: function () {
    bt.click();
  },
  q: function () {
    d.getElementById("qz").scrollIntoView();
  },
  m: function () {
    d.getElementById("mf").scrollIntoView();
  },
};

d.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  let k = e.key.toLowerCase();
  if (keys[k]) keys[k]();
});

let links = d.querySelectorAll(".nv a");
links.forEach(function (a) {
  a.addEventListener("click", blip);
});

let stks = d.querySelectorAll(".st");
stks.forEach(function (s) {
  let r = (Math.random() * 24 - 12).toFixed(1);
  s.style.setProperty("--r", r + "deg");
});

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

let io = null;
if ("IntersectionObserver" in w && !rm) {
  io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("sh");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
  );
  rvs.forEach(function (el) {
    io.observe(el);
  });
} else {
  rvs.forEach(function (el) {
    el.classList.add("sh");
  });
}

setTimeout(function () {
  rvs.forEach(function (el) {
    if (!el.classList.contains("sh")) el.classList.add("sh");
  });
}, 1500);

let sps = [
  {
    nm: "MILES MORALES",
    er: "EARTH-1610",
    rl: "THE SPARK THAT STARTS THE FIRE",
    pws: [85, 70, 95],
    qt: "Everyone keeps telling me it gets better. I think I gotta make it better.",
    cls: "t-miles",
    acc: "#e63946",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4NxivdpAPYte5V__bb9qkH5uaNhr4Y5smOHOGhC4i5Q&s=10",
    pal: ["#e63946", "#1a1a1a", "#ffd60a"],
  },
  {
    nm: "GWEN STACY",
    er: "EARTH-65",
    rl: "THE BEAT BEHIND THE MASK",
    pws: [80, 90, 75],
    qt: "Sometimes the people closest to you are the ones you gotta protect the most.",
    cls: "t-gwen",
    acc: "#ff70a6",
    img: "https://i.pinimg.com/1200x/55/e4/17/55e417bb223030e9a812f1267e6e976c.jpg",
    pal: ["#ff70a6", "#a2d2ff", "#e0aaff"],
  },
  {
    nm: "MIGUEL O'HARA",
    er: "EARTH-928",
    rl: "THE WEIGHT OF EVERY UNIVERSE",
    pws: [95, 85, 80],
    qt: "The canon is not a suggestion. It is the architecture of reality itself.",
    cls: "t-miguel",
    acc: "#00f5d4",
    img: "https://i.pinimg.com/736x/94/a2/78/94a278dfeb6ad2aa7eecf1fa39dabdde.jpg",
    pal: ["#00f5d4", "#0a0e14", "#1a2634"],
  },
  {
    nm: "HOBIE BROWN",
    er: "EARTH-138",
    rl: "THE ANARCHIST WITH A WEB",
    pws: [70, 95, 85],
    qt: "I don't do what I'm told. I do what needs doing.",
    cls: "t-hobie",
    acc: "#ffd60a",
    img: "https://i.pinimg.com/1200x/44/fe/1e/44fe1e72fc1ec8ad3a96361fb6e4e316.jpg",
    pal: ["#ffd60a", "#e63946", "#457b9d"],
  },
  {
    nm: "PETER B. PARKER",
    er: "EARTH-616",
    rl: "THE ONE WHO CAME BACK",
    pws: [75, 60, 70],
    qt: "You don't need the suit to be Spider-Man. You just need to keep showing up.",
    cls: "t-peterb",
    acc: "#c1854e",
    img: "https://i.pinimg.com/1200x/e9/f2/ff/e9f2ffc0083c00377976f42198093803.jpg",
    pal: ["#c1854e", "#f5e6d3", "#8b5e3c"],
  },
];

let tabs = d.querySelectorAll(".t");
let crd = d.getElementById("crd");
let ci = d.getElementById("ci");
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
      blip();
    }
  });
});

setCard(0);

let evs = d.querySelectorAll(".ev");
let cnum = d.getElementById("cnum");

if ("IntersectionObserver" in w && !rm) {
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
    { threshold: 0.35, rootMargin: "0px 0px -15% 0px" },
  );
  evs.forEach(function (el) {
    cio.observe(el);
  });
} else {
  evs.forEach(function (el) {
    el.classList.add("sh");
  });
}

let lns = d.querySelectorAll(".rv2");

if ("IntersectionObserver" in w && !rm) {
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
} else {
  lns.forEach(function (el) {
    el.classList.add("sh2");
  });
}

let qs = [
  {
    q: "A villain has a hostage. What's your first move?",
    a: [
      { t: "Web-swing in fast, figure it out mid-air", w: [3, 0, 0, 1, 0] },
      { t: "Assess the perimeter, plan the entry", w: [0, 1, 3, 0, 0] },
      { t: "Talk them down. Words first, webs later", w: [0, 0, 0, 1, 3] },
    ],
  },
  {
    q: "Your Earth is falling apart. What do you do?",
    a: [
      { t: "Break the canon if it means saving people", w: [3, 1, 0, 2, 0] },
      { t: "Find the one responsible and make them pay", w: [0, 0, 3, 1, 0] },
      { t: "Rally everyone. No one fights alone", w: [1, 2, 0, 0, 3] },
    ],
  },
  {
    q: "Pick a hiding spot when the heat is on.",
    a: [
      { t: "Rooftop above the city, watching everything", w: [3, 0, 1, 0, 0] },
      { t: "Underground, off the grid, no signal", w: [0, 1, 2, 3, 0] },
      { t: "In plain sight, hoodie up, walking fast", w: [0, 0, 0, 0, 3] },
    ],
  },
  {
    q: "What keeps you going when it all falls apart?",
    a: [
      { t: "The people I can't let down", w: [3, 1, 0, 0, 1] },
      { t: "The rhythm. I just keep playing", w: [0, 3, 0, 1, 0] },
      { t: "Spite. Pure unfiltered spite", w: [0, 0, 2, 3, 0] },
    ],
  },
  {
    q: "The Society says jump. You say...",
    a: [
      { t: "Why are we jumping?", w: [2, 0, 0, 3, 0] },
      { t: "Which direction?", w: [0, 1, 3, 0, 0] },
      { t: "Already airborne", w: [1, 0, 0, 0, 3] },
    ],
  },
];

let qi = 0;
let scores = [0, 0, 0, 0, 0];
let qbody = d.getElementById("qbody");
let res = d.getElementById("res");
let qst = d.getElementById("qst");
let ans = d.getElementById("ans");
let prg = d.getElementById("prg");
let rname = d.getElementById("rname");
let rerth = d.getElementById("rerth");
let rblr = d.getElementById("rblr");
let pch = d.getElementById("pch");
let rqt = d.getElementById("rqt");
let rmt = d.getElementById("rmt");

function showQ() {
  let q = qs[qi];
  prg.textContent = qi + 1 + " / " + qs.length;
  qst.textContent = q.q;
  ans.innerHTML = "";
  let keys2 = ["A", "B", "C"];
  q.a.forEach(function (opt, i) {
    let b = d.createElement("button");
    b.className = "a";
    b.innerHTML =
      '<span class="kbd" aria-hidden="true">' +
      keys2[i] +
      "</span><span>" +
      opt.t +
      "</span>";
    b.addEventListener("click", function () {
      pick(i);
    });
    ans.appendChild(b);
  });
}

function pick(i) {
  let opt = qs[qi].a[i];
  opt.w.forEach(function (v, j) {
    scores[j] += v;
  });
  blip();
  qi++;
  if (qi < qs.length) {
    showQ();
  } else {
    showRes();
  }
}

function showRes() {
  let max = Math.max.apply(null, scores);
  let idx = scores.indexOf(max);
  let sp = sps[idx];
  qbody.classList.add("hid");
  res.classList.remove("hid");
  d.documentElement.style.setProperty("--accent", sp.acc);
  rname.textContent = sp.nm;
  rerth.textContent = sp.er;
  rblr.textContent = sp.rl;
  pch.innerHTML = "";
  sp.pal.forEach(function (c) {
    let chip = d.createElement("div");
    chip.className = "chip";
    chip.style.background = c;
    pch.appendChild(chip);
  });
  rqt.textContent = '"' + sp.qt + '"';
}

function resetQ() {
  qi = 0;
  scores = [0, 0, 0, 0, 0];
  res.classList.add("hid");
  qbody.classList.remove("hid");
  d.documentElement.style.setProperty("--accent", "#e63946");
  showQ();
}

rmt.addEventListener("click", function () {
  resetQ();
  blip();
});

showQ();

let words = ["THWIP!", "POW!", "KRAK!", "BAM!", "ZIP!", "WHAM!"];
let cols = ["#e63946", "#00f5d4", "#ffd60a", "#ff70a6", "#457b9d"];

d.addEventListener("click", function (e) {
  if (rm) return;
  let tag = e.target.tagName;
  if (tag === "BUTTON" || tag === "A" || tag === "INPUT") return;
  let el = d.createElement("div");
  el.className = "bst";
  el.textContent = words[Math.floor(Math.random() * words.length)];
  el.style.left = e.clientX + "px";
  el.style.top = e.clientY + "px";
  el.style.color = cols[Math.floor(Math.random() * cols.length)];
  el.style.setProperty("--rot", (Math.random() * 30 - 15).toFixed(0) + "deg");
  d.body.appendChild(el);
  setTimeout(function () {
    el.remove();
  }, 700);
});
