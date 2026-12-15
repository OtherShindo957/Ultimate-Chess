function validRules(input) {
  if (!input || typeof input !== "object") return false;
  const limits = {
    minutes: [0, 180],
    limit: [1, 12],
    prep: [5, 300],
    speed: [25, 300],
    seed: [0, 99999999]
  };
  return Object.keys(limits).every((key) => {
    const v = input[key];
    return Number.isInteger(v) && v >= limits[key][0] && v <= limits[key][1];
  });
}
function bounded(v) {
  return typeof v === "number" && Number.isInteger(v) && v >= 100 && v <= 5e3 ? v : 100;
}
function validClocks(a) {
  return Array.isArray(a) && a.length === 2 && a.every((n) => Number.isFinite(n) && Math.abs(n) < 2e4);
}
const names =
  "Empty,Pawn,Knight,Bishop,Rook,Queen,King,Archbishop,Chancellor,Royal Guard,Pegasus,Oracle,Fortress,Scout,Cleric,Sentinel,Regent,Empress,High Oracle,Juggernaut,Sovereign".split(
    ",",
  );
const desc = [
  "",
  "Forward, capture diagonally",
  "2 × 1 jump",
  "Diagonal",
  "Straight",
  "Straight or diagonal",
  "One step",
  "Bishop + knight",
  "Rook + knight",
  "One step",
  "Knight + 3 × 1 jump",
  "Bishop + straight 2",
  "Rook + diagonal 2",
  "Pawn + forward knight",
  "Pawn + diagonal 2",
  "Pawn + straight 1",
  "Queen 2 + forward leap 3",
  "Queen + knight",
  "Queen + diagonal leap 2",
  "Queen + straight leap 2",
  "Queen + 3 × 1 jump",
];
const recipes = {
  23: 7,
  24: 8,
  34: 5,
  11: 9,
  22: 10,
  33: 11,
  44: 12,
  12: 13,
  13: 14,
  14: 15,
  15: 16,
  25: 17,
  35: 18,
  45: 19,
  55: 20,
};
const val = [
    0, 1, 3, 3.2, 5, 9, 1000, 7, 8, 2, 5, 5, 7, 2, 2, 3, 4, 11, 10, 10, 12,
  ],
  abs = Math.abs,
  sg = Math.sign,
  X = (i) => i % 8,
  Y = (i) => i >> 3,
  sq = (i) => "abcdefgh"[X(i)] + (8 - Y(i)),
  color = (t) => (t > 0 ? "White" : "Black");
function base(limit = 3) {
  let a = [4, 2, 3, 5, 6, 3, 2, 4];
  return {
    b: [
      ...a.map((x) => -x),
      ...Array(8).fill(-1),
      ...Array(32).fill(0),
      ...Array(8).fill(1),
      ...a,
    ],
    t: 1,
    r: [0, 7, 56, 63],
    e: -1,
    h: 0,
    f: [limit, limit],
    cool: {},
  };
}
function fuse(a, b) {
  return a * b > 0
    ? sg(a) * (recipes[[abs(a), abs(b)].sort().join("")] || 0)
    : 0;
}
function randomArmy(seed) {
  let g = base(),
    n = seed | 0,
    rand = (m) => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 8) % m;
  for (let k = 0; k < 24; k++) {
    let i = 56 + rand(8),
      j = 56 + rand(8);
    if (i != 60 && j != 60) [g.b[i], g.b[j]] = [g.b[j], g.b[i]];
  }
  for (let k = 0; k < 3; k++) {
    let i = 48 + rand(16),
      j = 48 + rand(16),
      p = fuse(g.b[i], g.b[j]);
    if (p && i != j) {
      g.b[i] = 0;
      g.b[j] = p;
    }
  }
  for (let i = 48; i < 64; i++) g.b[i ^ 56] = -g.b[i];
  g.r = [];
  return check(g, 1) || check(g, -1) ? randomArmy(seed + 1) : g;
}
function targets(g, i, attack = false) {
  let { b } = g,
    p = abs(b[i]),
    t = sg(b[i]),
    x = X(i),
    y = Y(i),
    out = new Set();
  function ray(dx, dy, len = 1) {
    for (let k = 1; k <= len; k++) {
      let a = x + k * dx,
        c = y + k * dy,
        j = a + 8 * c;
      if (a < 0 || a > 7 || c < 0 || c > 7) break;
      if (attack || b[j] * t <= 0) out.add(j);
      if (b[j]) break;
    }
  }
  if ([1, 13, 14, 15].includes(p)) {
    let j = i - t * 8;
    if (!attack && b[j] === 0) {
      out.add(j);
      if (y === (t > 0 ? 6 : 1) && !b[j - t * 8]) out.add(j - t * 8);
    }
    for (let dx of [-1, 1])
      if (attack || b[j + dx] || j + dx === g.e) ray(dx, -t);
  }
  if (p === 16) ray(0, -3 * t);
  for (let a of [-1, 1])
    for (let d of [-1, 1]) {
      let diag = [3, 5, 7, 11, 17, 18, 19, 20].includes(p)
        ? 7
        : [12, 14, 16].includes(p)
          ? 2
          : [6, 9].includes(p)
            ? 1
            : 0;
      let line = [4, 5, 8, 12, 17, 18, 19, 20].includes(p)
        ? 7
        : [11, 16].includes(p)
          ? 2
          : [6, 9, 15].includes(p)
            ? 1
            : 0;
      ray(a, d, diag);
      if (a === 1) {
        ray(d, 0, line);
        ray(0, d, line);
      }
      if (p === 18) ray(2 * a, 2 * d);
      if (p === 19) ray(a === 1 ? 2 * d : 0, a === 1 ? 0 : 2 * d);
      if ([2, 7, 8, 10, 17].includes(p) || (p === 13 && d === -t)) {
        ray(a * 2, d);
        ray(a, d * 2);
      }
      if ([10, 20].includes(p)) {
        ray(a * 3, d);
        ray(a, d * 3);
      }
    }
  return [...out];
}
function check(g, t, j = g.b.indexOf(t * 6)) {
  return g.b.some((p, i) => p * t < 0 && targets(g, i, true).includes(j));
}
function apply(g, m) {
  let [i, j, z] = m,
    b = g.b.slice(),
    p = b[i],
    t = sg(p),
    f = g.f.slice(),
    capture = b[j];
  if (z === -1) {
    b[j] = fuse(p, b[j]);
    f[+(t < 0)]--;
  } else {
    if (
      j === g.e &&
      !capture &&
      [1, 13, 14, 15].includes(abs(p)) &&
      X(j) != X(i)
    )
      b[j + t * 8] = 0;
    if (abs(p) === 6 && abs(j - i) === 2) {
      let a = i + (j > i ? 3 : -4);
      b[a] = 0;
      b[(i + j) / 2] = 4 * t;
    }
    b[j] = z ? t * z : p;
  }
  b[i] = 0;
  return {
    ...g,
    b,
    f,
    t: -t,
    h: capture || abs(p) === 1 ? 0 : g.h + 1,
    e: abs(p) === 1 && abs(j - i) === 16 ? (i + j) / 2 : -1,
    r: g.r.filter(
      (k) => k !== i && k !== j && !(abs(p) === 6 && sg(k - 30) === t),
    ),
  };
}
function moves(g, t = g.t) {
  let out = [];
  g.b.forEach((p, i) => {
    if (p * t <= 0) return;
    function add(j, z = 0) {
      let m = [i, j, z];
      if (g.free || g.rt || (g.b[j] !== -6 * t && !check(apply(g, m), t)))
        out.push(m);
    }
    for (let j of targets(g, i))
      if (abs(p) === 1 && [0, 7].includes(Y(j)))
        for (let z of [5, 4, 3, 2]) add(j, z);
      else add(j);
    if (g.dynamic && g.f[+(t < 0)] > 0)
      g.b.forEach((q, j) => {
        if (
          i !== j &&
          abs(X(i) - X(j)) <= 1 &&
          abs(Y(i) - Y(j)) <= 1 &&
          fuse(p, q)
        )
          add(j, -1);
      });
    if (abs(p) === 6 && !g.rt && i === (t > 0 ? 60 : 4) && !check(g, t))
      for (let d of [-1, 1]) {
        let k = i + (d > 0 ? 3 : -4);
        if (
          g.r.includes(k) &&
          g.b[k] === 4 * t &&
          !g.b[i + d] &&
          !g.b[i + 2 * d] &&
          (d > 0 || !g.b[i - 3]) &&
          !check(apply(g, [i, i + d]), t)
        )
          add(i + 2 * d);
      }
  });
  return out;
}
function key(g) {
  return JSON.stringify([
    g.b,
    g.t,
    g.r,
    g.e >= 0 && moves(g).some(([i, j]) => j === g.e && abs(g.b[i]) === 1)
      ? g.e
      : -1,
    g.dynamic ? g.f : 0,
  ]);
}
function dead(g) {
  let a = g.b.map(abs).filter((p) => p && p !== 6);
  return (
    !a.length ||
    (a.length === 1 && [2, 3].includes(a[0])) ||
    (!g.dynamic &&
      a.every((p) => p === 3) &&
      new Set(g.b.flatMap((p, i) => (abs(p) === 3 ? [(X(i) + Y(i)) % 2] : [])))
        .size === 1)
  );
}
function elo(r, o, s, n) {
  return Math.max(
    100,
    Math.round(r + (n < 10 ? 64 : 32) * (s - 1 / (1 + 10 ** ((o - r) / 400)))),
  );
}
function score(g) {
  return g.b.reduce(
    (s, p, i) =>
      s + sg(p) * (val[abs(p)] - 0.025 * (abs(X(i) - 3.5) + abs(Y(i) - 3.5))),
    0,
  );
}
function search(g, ms, options) {
  let until = Date.now() + ms,
    cache = new Map(),
    best = options[0];
  function solve(b, d, a, beta) {
    if (Date.now() > until) throw 0;
    if (!d || b.rt) return score(b) * b.t;
    let a0 = a,
      k = key(b) + d;
    if (cache.has(k)) return cache.get(k);
    let list = b === g ? options : moves(b),
      v = -1e6;
    if (!list.length) return check(b, b.t) ? -50000 - d : 0;
    for (let m of list.sort(
      (x, y) => val[abs(b.b[y[1]])] - val[abs(b.b[x[1]])],
    )) {
      let q = -solve(apply(b, m), d - 1, -beta, -a);
      if (q > v) {
        v = q;
        if (b === g) candidate = m;
      }
      a = Math.max(v, a);
      if (a >= beta) return v;
    }
    if (v > a0) cache.set(k, v);
    return v;
  }
  let candidate;
  try {
    for (let d = 1; d <= 6; d++) {
      solve(g, d, -1e6, 1e6);
      best = candidate;
      if (g.rt) break;
    }
  } catch (e) {
    if (e) throw e;
  }
  return best;
}
;
let sprites = {};
function sprite(p) {
  let id = [p, S.skin, S.contrast].join();
  if (sprites[id]) return sprites[id];
  let c = document.createElement("canvas");
  c.width = c.height = 20;
  let a = c.getContext("2d"),
    k = abs(p),
    edge = p > 0 ? "#24192e" : "#170f28",
    face = p > 0 ? "#fff3ce" : "#493e73",
    shade = p > 0 ? "#d69962" : "#292043",
    gem = p > 0 ? "#e65747" : "#68fbd5";
  if (S.skin === "Jade") {
    face = p > 0 ? "#abffdb" : "#185866";
    shade = p > 0 ? "#5ac8ad" : "#112e46";
  }
  if (S.contrast) {
    face = p > 0 ? "white" : "#111";
    edge = p > 0 ? "black" : "white";
  }
  let rows =
    [
      "",
      "0 0 0 0 0 0 4 6 6 4 6 4 4 6",
      "0 0 0 4 6 8 10 12 12 6 4 6 8 8",
      "0 0 2 0 2 4 6 8 8 6 8 4 4 6",
      "0 0 0 10 10 10 10 8 6 6 6 6 6 8",
      "0 0 2 0 12 12 10 10 8 8 10 6 6 8",
      "0 2 6 2 2 10 12 10 8 8 10 6 6 8",
    ][k] || "0 0 2 6 10 12 12 12 12 10 8 6 8 10";
  let rect = (x, y, w, h, f) => {
    a.fillStyle = f;
    a.fillRect(x, y, w, h);
  };
  let body = (rows + " 10 12 12").split(" ").map(Number);
  for (let d of [1, 0])
    body.forEach((w, y) => {
      if (!w) return;
      let x = 10 - w / 2 - (k === 2 && y < 10 ? 2 : 0);
      rect(x - d, y - d, w + d * 2, 1 + d * 2, d ? edge : face);
      if (!d && w >= 4) rect(x + w - 2, y, 2, 1, shade);
    });
  rect(4, 16, 12, 1, shade);
  rect(6, 10, 8, 1, edge);
  rect(9, 10, 2, 1, gem);
  if (k === 2) {
    rect(6, 6, 2, 2, edge);
    rect(2, 9, 4, 1, edge);
  }
  if (k === 4 || k === 5)
    for (let i of [7, 11]) rect(i, 3, 2, k === 4 ? 2 : 3, edge);
  if (k === 3) {
    rect(10, 6, 2, 2, edge);
    rect(9, 8, 1, 1, edge);
  }
  if (k > 6) {
    rect(5, 5, 10, 5, edge);
    rect(9, 2, 2, 2, gem);
    let masks = [
      0, 0, 0, 0, 0, 0, 0, 0x5f5, 0xf99, 0x69f, 0xafa, 0x696, 0xf6f, 0x24a,
      0x4e4, 0x66f, 0x9f6, 0xa5a, 0x6f6, 0xeae, 0xf9f,
    ];
    for (let i = 0; i < 12; i++)
      if ((masks[k] >> i) & 1) rect(6 + (i % 4) * 2, 6 + (i >> 2), 2, 1, gem);
  }
  return (sprites[id] = c.toDataURL());
}
function landscape(time = 0) {
  let a = sky.getContext("2d"),
    n = 4321,
    r = (m) => (n = (n * 16807) % 2147483647) % m,
    box = (x, y, w, h, f) => {
      a.fillStyle = f;
      a.fillRect(x | 0, y | 0, w, h);
    };
  for (let [i, f] of [
    "#242048",
    "#353067",
    "#514075",
    "#885180",
    "#c96377",
    "#f08b72",
    "#ffbf83",
  ].entries())
    box(0, 26 * i, 480, 28, f);
  for (let i = 0; i < 110; i++)
    box(r(480), r(104), 1, 1, Math.sin(i + time) > 0 ? "#fff8bb" : "#aa85af");
  for (let y = -32; y <= 32; y++) {
    let w = Math.sqrt(1024 - y * y) | 0;
    box(367 - w, 88 + y, w * 2, 1, "#ffe3a0");
  }
  for (let i = 0; i < 26; i++) {
    let x = ((r(550) + time * 2) % 550) - 65,
      y = 40 + r(100);
    box(x, y, r(55) + 13, 2, "#ffa99888");
    box(x + 12, y - 2, r(25), 2, "#ffa99888");
  }
  for (let l = 0; l < 3; l++)
    for (let x = 0; x < 480; x += 2)
      box(
        x,
        148 +
          l * 30 +
          Math.sin(x * 0.036 + l) * 17 +
          Math.cos(x * 0.12) * 4 +
          r(4),
        2,
        170,
        ["#865076", "#533962", "#30274c"][l],
      );
  function tower(x, y, w) {
    box(x, y, w, 164, "#281f42");
    box(x, y, 4, 160, "#513156");
    box(x - 2, y, w + 4, 4, "#171932");
    for (let i = 0; i < w; i++)
      box(x - 3 + i / 2, y - i, w + 6 - i, 1, "#211b39");
    box(x + w / 2, y - w - 12, 1, 16, "#211b39");
    box(x + w / 2, y - w - 12, 13, 5, "#ec605e");
    for (let k = 0; k < 3; k++)
      for (let i = 3; i < w - 1; i += 6)
        box(x + i, y + 9 + k * 12, 2, 5, r(3) ? "#ffae58" : "#151832");
  }
  tower(320, 106, 20);
  tower(287, 145, 20);
  tower(356, 135, 17);
  tower(338, 152, 18);
  tower(304, 141, 33);
  for (let x = 0; x < 480; x++) {
    let y = 213 + 16 * Math.sin(x * 0.027) + r(4);
    box(x, y, 1, 99, "#17172e");
    if (r(12) === 0)
      for (let i = 0; i < 26; i++)
        box(x - i / 4, y - 28 + i, i / 2 + 1, 6, "#17172e");
  }
  for (let i = 0; i < 45; i++)
    box(r(480), 224 + r(38) + Math.sin(time + i) * 5, 2, 1, "#ffbf72");
}
let audio,
  beat = 0;
function tone(f, v = S.effects, d = 0.12) {
  if (!audio || S.mute) return;
  let o = audio.createOscillator(),
    a = audio.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  a.gain.value = S.volume * v * 0.000014;
  a.gain.exponentialRampToValueAtTime(0.00001, audio.currentTime + d);
  o.connect(a).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + d);
}
document.addEventListener(
  "click",
  () => {
    audio ??= new AudioContext();
    audio.resume();
    tone(540, S.ui, 0.06);
  },
  true,
);
setInterval(() => {
  if (!document.hidden && S.music)
    tone(
      [
        196, 294, 392, 370, 247, 330, 294, 220, 165, 247, 330, 392, 440, 370,
        294, 247,
      ][beat++ % 16],
      S.tune,
      1,
    );
}, 415);
setInterval(() => {
  if (!document.hidden && S.background && !S.motion)
    landscape(Date.now() / 1300);
}, 110);
;
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog"),
  modes = [
    "Fusion",
    "Classic",
    "Dynamic Fusion",
    "Sandbox",
    "Randomized",
    "Overdrive",
    "King’s Last Stand",
  ],
  types = [
    "Vs computer",
    "Same device",
    "Practice",
    "Watch bots",
    "Online friend",
  ];
const defaults = {
  name: "Knight",
  theme: "Dusk",
  skin: "Ivory",
  motion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  background: true,
  contrast: false,
  particles: true,
  animation: 180,
  volume: 65,
  music: false,
  tune: 25,
  effects: 65,
  ui: 20,
  mute: false,
  light: false,
  flip: false,
  rotate: false,
  coords: true,
  marks: true,
  confirm: false,
  promote: "Ask",
  evaluation: false,
  hints: true,
  minutes: 0,
  prep: 60,
  limit: 3,
  adaptive: true,
  strength: 600,
  seed: 1234,
  speed: 100,
  stun: "stun:stun.l.google.com:19302",
  signal: "",
  turn: "",
  user: "",
  quality: "High",
};
let D = {
    xp: 0,
    history: [],
    ratings: {},
    presets: [],
    stars: {},
    best: 0,
    scenes: [],
    ...JSON.parse(localStorage.getItem("uc01") || "{}"),
  },
  S = (D.settings = { ...defaults, ...D.settings });
const save = () => localStorage.setItem("uc01", JSON.stringify(D)),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  btn = (s, f, c = "") =>
    '<button class="' + c + '" onclick="' + esc(f) + '">' + s + "</button>",
  row = (s) => "<div class=row>" + s + "</div>",
  pic = (p) =>
    '<img draggable=false alt="' + names[abs(p)] + '" src="' + sprite(p) + '">',
  join = (a) => a.join(""),
  field = (k, l, opts, min = 0, max = 100) =>
    "<label>" +
    l +
    (opts
      ? "<select onchange=\"setting(this,'" +
        k +
        "')\">" +
        join(
          opts.map(
            (v) =>
              "<option " +
              (v === S[k] ? "selected" : "") +
              ">" +
              v +
              "</option>",
          ),
        ) +
        "</select>"
      : '<input aria-label="' +
        l +
        '" onchange="setting(this,\'' +
        k +
        "')\" " +
        (typeof S[k] === "boolean"
          ? "type=checkbox " + (S[k] ? "checked" : "")
          : typeof S[k] === "number"
            ? "type=number min=" + min + " max=" + max + " value=" + S[k]
            : 'maxlength=180 value="' + esc(S[k]) + '"') +
        ">") +
    "</label>";
function setting(el, k) {
  S[k] =
    el.type === "checkbox"
      ? el.checked
      : el.type === "number"
        ? Math.round(Math.max(+el.min, Math.min(+el.max, +el.value)))
        : el.value;
  if (el.type === "number") el.value = S[k];
  if (k === "quality") {
    S.particles = S.background = S.quality !== "Low";
    S.animation = S.quality === "Low" ? 0 : 150;
    settings();
  }
  save();
  document.body.classList.toggle("light", S.light);
}
function modal(title, s) {
  dialog.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    s +
    "<p>" +
    btn("Close", "dialog.close()") +
    "</p>";
  dialog.showModal();
}
const rating = (m = 0, o = false) =>
  D.ratings[(o ? "P" : "S") + m] || { r: 100, n: 0 };
let mode = 0,
  type = 0,
  g,
  phase = "home",
  sel = -1,
  legal = [],
  undo = [],
  redo = [],
  historyLog = [],
  captured = [],
  rep = [],
  last = [],
  flipped = false,
  side = 1,
  rule = {},
  editing = false,
  brush = 1,
  swap = false,
  remaining,
  clocks,
  tick,
  bot,
  over = "",
  prepLog = [],
  target,
  coach = "",
  advice = "",
  td,
  peerRating = 100;
function stop() {
  bot?.terminate();
  bot = null;
  clearTimeout(botTimer);
  td = null;
  dialog.close();
  phase = "menu";
}
function home() {
  stop();
  disconnect();
  phase = "home";
  document.body.classList.toggle("light", S.light);
  $("header").innerHTML =
    btn("UC  /  v0.1", "leave()") +
    row(
      btn("How to play", "guide()") +
        btn("Settings", "settings()") +
        btn(esc(S.name) + " · " + rating().r, "profile()"),
    );
  main.innerHTML =
    "<div class=hero><div class=tag>◆ &nbsp; THE CITADEL &nbsp; / &nbsp; v0.1</div><h1>ULTIMATE<br><span>CHESS</span></h1><div class=stack>" +
    btn("Play Fusion <small>VS COMPUTER</small>", "quick()", "primary") +
    btn("Learn to play <small>STEP BY STEP</small>", "intro()", "learn") +
    "<div class=grid>" +
    btn("Classic chess", "start(1,0)") +
    btn("Play a friend", "friends()") +
    "</div>" +
    btn("More games <small>ALL MODES</small>", "games()") +
    "</div></div><footer>" +
    row(
      btn("Profile", "profile()") +
        btn("Collection", "collection()") +
        btn("Achievements", "awards()") +
        btn("Credits", "credits()"),
    ) +
    "<small>" +
    esc(D.history[0]?.label || "No recent matches") +
    " · " +
    D.presets.length +
    " presets</small></footer>";
  scrollTo(0, 0);
}
let training = false,
  untimed = false;
function quick() {
  start(0, 0);
  untimed = true;
  rule.minutes = 0;
  render();
}
function intro() {
  quick();
  training = true;
  flipped = false;
  target = 100;
  render();
}
function friends() {
  modal(
    "Play a friend",
    "<div class=stack>" +
      btn("Take turns on this device", "setup(1)") +
      btn("Connect online", "setup(4)") +
      "</div>",
  );
}
function games() {
  modal(
    "Choose a game",
    "<div class=stack>" +
      [
        "Combine two pieces before playing",
        "Play regular chess",
        "Combine pieces during the game",
        "Build your own board",
        "Try a shuffled army",
        "Move without waiting for turns",
        "Protect your king from waves",
      ]
        .map((line, i) =>
          btn(
            (i === 6 ? "Chess TD" : modes[i]) +
              "<span class=sub>" +
              line +
              "</span>",
            i === 6
              ? "campaign()"
              : i === 3
                ? "start(3,1)"
                : "setup(0," + i + ")",
          ),
        )
        .join("") +
      "</div>",
  );
}
function aim() {
  if (!training || over) return -1;
  if (phase === "prep" && !prepLog.length) return sel === 57 ? 58 : 57;
  if (phase === "play" && !historyLog.length) return sel === 52 ? 36 : 52;
  return -1;
}
function trainingPanel() {
  let step = aim(),
    lines = {
      57: "Tap the highlighted horse. In chess, it’s called a <b>knight</b>.",
      58: "Now tap the <b>bishop</b> next to it to combine them.",
      52: "You play White. Tap the highlighted <b>pawn</b> in front of your king.",
      36: "Tap the highlighted square to move two spaces. Pawns can do this on their first move.",
    };
  let info =
    step >= 0
      ? lines[step]
      : phase === "prep"
        ? "You made an <b>Archbishop</b>! It can move diagonally like a bishop or jump in an L like a knight."
        : g.t < 0
          ? "Watch Black’s move. Then it’s your turn."
          : historyLog.length === 2
            ? "Your turn again! Tap a white piece. Dots show where it can move. A ring marks a capture."
            : check(g, 1)
              ? "Your king is in check. Pick a move that keeps it safe."
              : "Trap the black king so it can’t escape an attack. That’s checkmate.";
  return (
    "<h2>Learn Fusion</h2><small>Practice · No timer or rating</small><div id=status></div><p aria-live=polite>" +
    info +
    "</p>" +
    (advice ? "<b>" + advice + "</b>" : "") +
    row(
      (phase === "prep" && prepLog.length
        ? btn("Make your first move", "ready();battle()", "primary")
        : historyLog.length >= 2 && g.t === 1
          ? btn("Show a move", "think(true)", "primary")
          : "") + btn("Exit lesson", "home()"),
    )
  );
}
function leave() {
  if (
    ["play", "prep", "td"].includes(phase) &&
    !confirm(
      training || phase !== "play" || mode === 3 || type === 2
        ? "Leave this game?"
        : "Leave this match? A rated match counts as a loss.",
    )
  )
    return;
  if (phase === "play" && !editing) resign();
  home();
}
function setup(t, m = 0) {
  stop();
  type = t;
  mode = m;
  main.innerHTML =
    "<section><h2>" +
    types[t] +
    "</h2><div class=grid>" +
    join(
      modes
        .slice(0, 6)
        .map((s, i) =>
          i === 3 && t === 4
            ? ""
            : btn(s, "setup(" + t + "," + i + ")", i === m ? "active" : ""),
        ),
    ) +
    "</div><p>" +
    help[m] +
    "</p>" +
    row(
      types
        .map((s, i) =>
          btn(
            s,
            "setup(" + i + "," + (m === 3 && i === 4 ? 0 : m) + ")",
            i === t ? "active" : "",
          ),
        )
        .join(""),
    ) +
    "<details><summary>Game settings</summary>" +
    (m === 5
      ? field("speed", "Cooldown %", null, 25, 300)
      : field("minutes", "Clock minutes · 0 unlimited", null, 0, 180)) +
    (m === 0
      ? field("prep", "Preparation seconds", null, 5, 300)
      : m === 2
        ? field("limit", "Fusions per side", null, 1, 12)
        : m === 4
          ? field("seed", "Army seed", null, 0, 99999999)
          : "") +
    ([0, 3].includes(t) ? difficulty() : "") +
    "</details>" +
    row(
      btn(
        t === 4 ? "Connect to friend" : "Start game",
        t === 4 ? "network()" : "start(mode,type)",
        "primary",
      ) + btn("Back", "home()"),
    ) +
    "</section>";
}
function difficulty() {
  return (
    field("adaptive", "Match my local Elo") +
    field("strength", "Fixed target · 100 beginner", null, 100, 2800) +
    "<small>Estimated strength only. Adaptive overrides fixed.</small>"
  );
}
function settings() {
  modal(
    "Settings",
    "<details open><summary>Display</summary>" +
      field("quality", "Graphics", ["Low", "Medium", "High", "Custom"]) +
      field("light", "Light theme") +
      field("motion", "Reduce motion") +
      field("contrast", "High contrast") +
      field("background", "Moving sky") +
      field("particles", "Capture sparks") +
      field("animation", "Move duration (ms)", null, 0, 700) +
      btn(
        "Fullscreen",
        "document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()",
      ) +
      "</details><details><summary>Sound</summary>" +
      join(
        ["mute", "volume", "effects", "ui", "music", "tune"].map((k, i) =>
          field(
            k,
            [
              "Mute",
              "Master",
              "Effects",
              "Interface",
              "Music on",
              "Music level",
            ][i],
          ),
        ),
      ) +
      "</details><details><summary>Game</summary>" +
      difficulty() +
      field("minutes", "Minutes", null, 0, 180) +
      field("prep", "Preparation seconds", null, 5, 300) +
      field("flip", "Black at bottom") +
      field("rotate", "Rotate in local play") +
      field("marks", "Legal moves") +
      field("coords", "Coordinates") +
      field("confirm", "Confirm moves") +
      field("promote", "Promotion", [
        "Ask",
        "Queen",
        "Knight",
        "Bishop",
        "Rook",
      ]) +
      field("evaluation", "Material bar") +
      field("hints", "Tutorial tips") +
      "</details><details><summary>Networking</summary>" +
      networkFields() +
      "</details>",
  );
}
function profile() {
  let h = D.history;
  modal(
    "Profile",
    field("name", "Player") +
      rank(rating().r) +
      " · Level " +
      (1 + Math.floor(D.xp / 100)) +
      " · " +
      D.xp +
      " XP<br>" +
      ["Win", "Loss", "Draw"]
        .map((x) => x + " " + h.filter((a) => a.result === x).length)
        .join(" / ") +
      "<h3>Solo · Peer (local)</h3>" +
      [0, 1, 2, 5]
        .map(
          (m) =>
            modes[m] +
            " &nbsp; " +
            [false, true]
              .map((o) => {
                let { r, n } = rating(m, o);
                return r + (n < 10 ? "*" : "");
              })
              .join(" / "),
        )
        .join("<br>") +
      "<p>* Provisional · unofficial</p>" +
      row(btn("Export save", "share(D)") + btn("Import save", "restore()")) +
      "<h3>Recent matches</h3>" +
      h
        .slice(0, 20)
        .map((x) => esc(x.label))
        .join("<br>"),
  );
}
function share(data) {
  modal(
    "Copy code",
    '<textarea rows=6 readonly onclick="this.select()">' +
      btoa(unescape(encodeURIComponent(JSON.stringify(data)))) +
      "</textarea>" +
      btn(
        "Copy",
        'navigator.clipboard.writeText(dialog.querySelector("textarea").value)',
      ),
  );
}
function readCode() {
  return JSON.parse(decodeURIComponent(escape(atob(prompt("Paste code")))));
}
function restore() {
  try {
    let d = readCode();
    if (
      !Array.isArray(d.history) ||
      !Array.isArray(d.presets) ||
      !Number.isFinite(d.xp) ||
      !d.settings
    )
      throw 0;
    for (let [k, v] of Object.entries(defaults))
      if (typeof d.settings[k] !== typeof v) throw 0;
    if (
      !Array.isArray(d.scenes) ||
      !d.stars ||
      !d.ratings ||
      Object.values(d.ratings).some(
        (a) => !Number.isInteger(a.r) || !Number.isInteger(a.n),
      ) ||
      !d.history.every((a) => typeof a.label === "string") ||
      !Number.isFinite(d.best)
    )
      throw 0;
    if (confirm("Replace local progress?")) {
      localStorage.setItem("uc01", JSON.stringify(d));
      location.reload();
    }
  } catch {
    alert("Invalid save");
  }
}
function awards() {
  modal(
    "Achievements",
    [
      "Finish a match",
      "Win a match",
      "Reach 300 Elo",
      "Save a fusion",
      "Clear a campaign map",
      "Survive 10 waves",
    ]
      .map(
        (s, i) =>
          ([
            D.history.length,
            D.history.some((x) => x.result === "Win"),
            Object.values(D.ratings).some((x) => x.r >= 300),
            D.presets.length,
            Object.keys(D.stars).length,
            D.best >= 10,
          ][i]
            ? "◆ "
            : "◇ ") + s,
      )
      .join("<br>"),
  );
}
function collection() {
  modal(
    "Collection",
    field("theme", "Board", [
      "Dusk",
      "Ocean",
      ...(D.xp >= 50 ? ["Rose"] : []),
      ...(D.xp >= 150 ? ["Forest"] : []),
    ]) +
      field("skin", "Pieces", D.xp >= 100 ? ["Ivory", "Jade"] : ["Ivory"]) +
      "Rose at 50 XP · Jade at 100 · Forest at 150<h3>Armies</h3>" +
      D.presets
        .map((a, i) =>
          btn("Preset " + (i + 1), "start(0,0);loadPreset(" + i + ")"),
        )
        .join("") +
      book(),
  );
}
function book() {
  return (
    "<h3>Fusion recipes</h3>" +
    Object.entries(recipes)
      .map(
        ([pair, p]) =>
          '<div class=row><div style="width:48px"><img width=48 src="' +
          sprite(p) +
          '"></div><div><b>' +
          names[p] +
          "</b> · " +
          names[pair[0]] +
          " + " +
          names[pair[1]] +
          "<br>" +
          desc[p] +
          "</div></div>",
      )
      .join("")
  );
}
function getEngineSource() {
  const link = document.createElement("a");
  link.href =
    typeof standaloneGame === "undefined"
      ? "./stockfish-source.tar.gz"
      : "https://github.com/OtherShindo957/Ultimate-Chess/raw/refs/heads/main/stockfish-source.tar.gz";
  link.download = "stockfish-source.tar.gz";
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
}
function credits() {
  modal(
    "Ultimate Chess v0.1",
    "Stockfish.js 17.1 lite single · Chess.com and Stockfish contributors · GPLv3<br>Pixelify Sans · SIL OFL<br>" +
      btn("Stockfish source", "getEngineSource()") +
      btn(
        "Third-party notices",
        'modal("Notices","<pre style=white-space:pre-wrap>"+esc(notices)+"</pre>")',
      ),
  );
}
const help = [
  "Select two allies to combine them on the second square. You can also swap within a rank. Three fusions per army.",
  "Trap the opposing king. Tap a piece to see its moves. Castling crosses two safe squares. Capture en passant immediately after a double pawn advance.",
  "Select adjacent allies to fuse instead of moving. A fusion must leave your king safe.",
  "Choose a brush, then tap squares. Switch to play to test your position.",
  "Mirrored armies from a shared seed. Castling is disabled.",
  "Both sides move continuously. Red bars indicate cooldown. Capture the king.",
  "Select a defender, then a square beside the path. Stop the invaders before they reach your king.",
];
function guide() {
  if (["play", "prep", "td", "waiting", "reveal"].includes(phase))
    return modal("Field guide", help[td ? 6 : mode] + book());
  modal(
    "How to play",
    row(
      btn("Mate in one", "puzzle(0)") +
        btn("Castling", "puzzle(1)") +
        btn("En passant", "puzzle(2)") +
        btn("Promotion", "puzzle(3)") +
        btn("Archbishop", "puzzle(4)"),
    ) +
      help
        .map(
          (s, i) =>
            "<h3>" +
            modes[i] +
            "</h3>" +
            s +
            "<br>" +
            btn("Try lesson", "lesson(" + i + ")"),
        )
        .join("") +
      "<h3>Multiplayer</h3>Host creates an offer. Guest pastes it and sends the answer back. Host applies the answer.<br>" +
      btn("Open connection tools", "dialog.close();setup(4);network()") +
      book(),
  );
}
function lesson(i) {
  if (!i) return intro();
  coach = "";
  if (i === 6) {
    dialog.close();
    beginTD(0);
    return;
  }
  start(i, 2);
  coach = [
    "Select b1 then c1 to make an Archbishop.",
    "Select e2, then move to e4. Look for the pawn’s two-square opening.",
    "Tap b1 then c1 to fuse in one turn.",
    "Place a queen on e4, then press Play.",
    "Inspect a back rank piece.",
    "Advance e2 to e4 and watch the red cooldown.",
  ][i];
  render();
}
function start(m, t, r = S) {
  training = untimed = false;
  stop();
  mode = m;
  type = t;
  rule = Object.fromEntries(
    ["limit", "minutes", "speed", "prep", "seed"].map((k) => [k, r[k]]),
  );
  side = t === 4 && !host ? -1 : 1;
  flipped = t === 4 ? side < 0 : S.flip;
  prepLog = [];
  coach = advice = over = "";
  undo = [];
  redo = [];
  last = [];
  historyLog = [];
  captured = [];
  rep = [];
  sel = -1;
  swap = false;
  g = m === 4 ? randomArmy(rule.seed) : base(rule.limit);
  g.rt = m === 5;
  g.dynamic = m === 2;
  editing = m === 3 && t !== 3;
  target = t === 4 ? peerRating : S.adaptive ? rating(m).r : S.strength;
  if (!m && t === 3) {
    g.b[1] = g.b[57] = 0;
    g.b[2] = -7;
    g.b[58] = 7;
  }
  if (!m && t !== 3) {
    phase = "prep";
    remaining = rule.prep;
    tick = Date.now();
    render();
  } else battle();
  scrollTo(0, 0);
}
function prepMove(b, i, j, s, change, log) {
  if (
    i === j ||
    !Number.isInteger(i) ||
    !Number.isInteger(j) ||
    i < 0 ||
    i > 63 ||
    j < 0 ||
    j > 63 ||
    b[i] * s <= 0 ||
    abs(b[i]) === 6 ||
    abs(b[j]) === 6
  )
    return false;
  if (change) {
    if (Y(i) !== Y(j)) return false;
    [b[i], b[j]] = [b[j], b[i]];
  } else {
    let p = fuse(b[i], b[j]);
    if (!p || log.filter((x) => !x[2]).length >= 3) return false;
    b[i] = 0;
    b[j] = p;
  }
  log.push([i, j, !!change]);
  return true;
}
function army(log, s) {
  if (!Array.isArray(log) || log.length > 120) throw Error("Army");
  let b = base().b,
    a = [];
  for (let m of log)
    if (!Array.isArray(m) || !prepMove(b, m[0], m[1], s, m[2], a))
      throw Error("Move");
  return b;
}
function replaceArmy(log) {
  let b = army(log, side);
  g.b = g.b.map((p, i) => ((i ^ (side > 0 ? 0 : 56)) >= 48 ? b[i] : p));
  prepLog = log.slice();
  sel = -1;
  render();
}
function mirror(log) {
  return log.map(([i, j, s]) => [i ^ 56, j ^ 56, s]);
}
function loadPreset(i) {
  try {
    replaceArmy(side > 0 ? D.presets[i] : mirror(D.presets[i]));
    dialog.close();
  } catch {
    alert("Invalid army");
  }
}
function ready() {
  if (phase !== "prep") return;
  if (type === 4) return netReady();
  if (type === 1 && side === 1) {
    phase = "pass";
    side = -1;
    flipped = true;
    prepLog = [];
    main.innerHTML =
      "<section>" +
      btn(
        "Pass to Black · Prepare",
        'phase="prep";remaining=rule.prep;tick=Date.now();sel=-1;render()',
      ) +
      "</section>";
    return;
  }
  if (type === 0) {
    let a = army([[1, 2, false]], -1);
    g.b.splice(0, 16, ...a.slice(0, 16));
  }
  reveal();
}
function reveal() {
  if (check(g, 1) || check(g, -1)) {
    g.b = base().b;
    advice = "A king would start in check. Both armies reset to standard.";
  }
  phase = "reveal";
  side = type === 4 ? side : 1;
  flipped = type === 4 ? side < 0 : S.flip;
  sel = -1;
  g.r = g.r.filter((i) => abs(g.b[i]) === 4);
  render();
}
function battle() {
  phase = "play";
  sel = -1;
  tick = Date.now();
  clocks = [rule.minutes * 60, rule.minutes * 60];
  rep = [key(g)];
  refresh();
}
function available(t) {
  return moves(g, t).filter(([i]) => !g.rt || !(g.cool[i] > nowGame()));
}
function own(t) {
  return type === 1 || type === 2 || (type !== 3 && side === t);
}
function refresh() {
  legal = editing ? [] : available(g.t);
  sel = -1;
  advice = "";
  if (!editing && !over) {
    if (
      (g.rt || g.free) &&
      (!g.b.includes(6) || !g.b.includes(-6)) &&
      mode !== 3
    )
      return finish(g.b.includes(6) ? 1 : -1, "King captured");
    if (
      !g.rt &&
      !g.free &&
      (mode !== 3 || (g.b.includes(6) && g.b.includes(-6)))
    ) {
      if (!legal.length)
        return check(g, g.t)
          ? finish(-g.t, "Checkmate")
          : finish(0, "Stalemate");
      if (
        mode !== 3 &&
        (dead(g) || g.h >= 100 || rep.filter((x) => x === key(g)).length >= 3)
      )
        return finish(
          0,
          dead(g)
            ? "Insufficient material"
            : g.h >= 100
              ? "Fifty moves"
              : "Repetition",
        );
    }
    if (type === 1 && S.rotate && !g.rt) flipped = g.t < 0;
  }
  render();
  think();
}
function tap(i) {
  if (
    !td &&
    training &&
    ((aim() >= 0 && i !== aim()) ||
      (phase === "prep" && prepLog.length) ||
      (phase === "play" && g.t === -1))
  )
    return;
  if (td) return deploy(i);
  if (editing) {
    remember();
    g.b[i] = brush;
    g.e = -1;
    g.r = [];
    coach = "";
    render();
    return;
  }
  if (over || !["play", "prep"].includes(phase)) return;
  let p = g.b[i];
  advice = "";
  if (phase === "prep") {
    if (
      sel >= 0 &&
      sel !== i &&
      prepLog.length < 120 &&
      prepMove(g.b, sel, i, side, swap, prepLog)
    ) {
      sel = -1;
      coach = "";
      tone(880);
    } else sel = i === sel || p * side <= 0 ? -1 : i;
    return render();
  }
  let choices = legal.filter((m) => m[0] === sel && m[1] === i);
  if (sel >= 0 && own(sg(g.b[sel])) && choices.length) {
    let m = choices[0];
    if (choices.length > 1) {
      let z =
        S.promote === "Ask"
          ? prompt("Promote to Q, R, B or N", "Q")?.toUpperCase()
          : ["", "", "N", "B", "R", "Q"][names.indexOf(S.promote)];
      m = choices.find((a) => "  NBRQ"[a[2]] === z);
      if (!m) return;
    }
    if (!training && S.confirm && !confirm(sq(sel) + " → " + sq(i) + "?"))
      return;
    return submit(m);
  }
  sel = sel === i || !p ? -1 : i;
  if (sel >= 0) legal = available(sg(p));
  if (coach && mode === 4) coach = "";
  render();
}
function submit(m) {
  if (type === 4) return netMove(m);
  let t = sg(g.b[m[0]]);
  if ((g.rt || g.t === t) && available(t).some((x) => String(x) === String(m)))
    commit(m, nowGame());
}
function remember() {
  undo.push(structuredClone({ g, historyLog, captured, rep, last, clocks }));
  redo = [];
}
function travel(dir) {
  let a = dir ? redo : undo,
    b = dir ? undo : redo;
  if (!a.length) return;
  bot?.terminate();
  bot = null;
  b.push(structuredClone({ g, historyLog, captured, rep, last, clocks }));
  ({ g, historyLog, captured, rep, last, clocks } = a.pop());
  over = "";
  phase = "play";
  tick = Date.now();
  refresh();
}
function nowGame() {
  return Date.now() + (type === 4 ? offset : 0);
}
function commit(m, time) {
  let [i, j, z] = m,
    p = g.b[i],
    q = g.b[j],
    cap = q || (!z && j === g.e && abs(p) === 1 ? -sg(p) : 0);
  if (mode === 3 || type === 2) remember();
  if (cap && z !== -1) captured.push(cap);
  historyLog.push(
    sq(i) +
      (z === -1 ? "+" : cap ? "×" : "–") +
      sq(j) +
      (z > 0 ? "=" + names[z] : ""),
  );
  last = m.slice(0, 2);
  g = apply(g, m);
  rep.push(key(g));
  coach = "";
  if (g.rt) {
    delete g.cool[i];
    g.cool[j] =
      time +
      ([0, 1000, 2000, 2500, 3000, 4000, 2000][abs(p)] * rule.speed) / 100;
    g.e = -1;
  }
  tone(cap ? 160 : 340);
  refresh();
  let a = $("#c" + i),
    b = $("#c" + j),
    im = b?.querySelector("img");
  if (!S.motion && im && a) {
    im.animate(
      [
        {
          transform:
            "translate(" +
            (a.offsetLeft - b.offsetLeft) +
            "px," +
            (a.offsetTop - b.offsetTop) +
            "px)",
        },
        { transform: "none" },
      ],
      S.animation,
    );
    if (cap && S.particles)
      for (let k = 0; k < 9; k++) {
        let e = document.createElement("span");
        e.style =
          "position:absolute;width:6px;height:6px;background:#ffce5c;pointer-events:none;z-index:3";
        b.append(e);
        e.animate(
          [
            {},
            {
              transform:
                "translate(" +
                Math.cos(k * 7) * 45 +
                "px," +
                Math.sin(k * 7) * 45 +
                "px)",
              opacity: 0,
            },
          ],
          350,
        ).onfinish = () => e.remove();
      }
  }
}
function finish(w, why) {
  if (over) return;
  stop();
  phase = "done";
  over = why + " · " + (w ? color(w) + " wins" : "Draw");
  if (!training && mode !== 3 && [0, 1, 4].includes(type)) {
    let s = w ? +(w === side) : 0.5,
      result = ["Loss", "Draw", "Win"][s * 2],
      label = modes[mode] + " · " + result;
    if (type !== 1 && mode !== 4) {
      let a = rating(mode, type === 4),
        r = elo(a.r, target, s, a.n);
      D.ratings[(type === 4 ? "P" : "S") + mode] = { r, n: a.n + 1 };
      label += " · " + r + " (" + (r >= a.r ? "+" : "") + (r - a.r) + ")";
      over += " · " + label;
    }
    D.history.unshift({ result, label });
    D.xp += s === 1 ? 40 : 15;
    save();
  }
  render();
}
function resign() {
  if (type === 4) send({ resign: true });
  finish(type === 1 ? -g.t : -side, "Resignation");
}
function draw() {
  if (type === 4) {
    send({ draw: true });
    advice = "Draw offered";
    render();
  } else if (type === 1 ? confirm("Accept draw?") : abs(score(g)) < 0.6)
    finish(0, "Agreement");
  else {
    advice = "Draw declined";
    render();
  }
}
function sandbox() {
  return (
    "<h3>Workshop</h3>" +
    row(
      btn(editing ? "Play" : "Edit", "editing=!editing;refresh()") +
        btn("Undo", "travel(false)") +
        btn("Redo", "travel(true)"),
    ) +
    (editing
      ? '<label>Brush<select onchange="brush=+this.value">' +
        join(
          names.map((n, i) =>
            [1, -1]
              .map(
                (t) =>
                  '<option value="' +
                  t * i +
                  '" ' +
                  (brush === t * i ? "selected" : "") +
                  ">" +
                  color(t) +
                  " " +
                  n +
                  "</option>",
              )
              .join(""),
          ),
        ) +
        "</select></label>" +
        row(
          btn("Clear", "remember();g.b.fill(0);g.r=[];render()") +
            btn(color(g.t) + " moves", "g.t*=-1;render()") +
            btn(g.free ? "Free" : "Check rules", "g.free=!g.free;render()") +
            btn(
              g.dynamic ? "Fusion on" : "Fusion off",
              "g.dynamic=!g.dynamic;render()",
            ) +
            btn(type === 0 ? "Bot on" : "Bot off", "type=type?0:1;render()") +
            btn("Save", "D.scenes.push(scene());save();render()") +
            btn("Share", "share(scene())") +
            btn("Import", "scenario()") +
            D.scenes
              .map((_, i) => btn("Load " + (i + 1), "scenario(" + i + ")"))
              .join(""),
        )
      : "")
  );
}
function scene() {
  return { b: g.b, t: g.t, free: g.free, dynamic: g.dynamic };
}
function scenario(i) {
  try {
    let a = i === undefined ? readCode() : D.scenes[i];
    if (
      !Array.isArray(a.b) ||
      a.b.length !== 64 ||
      a.b.some((p) => !Number.isInteger(p) || abs(p) > 20) ||
      abs(a.t) !== 1
    )
      throw 0;
    remember();
    g = {
      ...base(),
      b: a.b.slice(),
      t: +a.t,
      free: !!a.free,
      dynamic: !!a.dynamic,
      r: [],
    };
    render();
  } catch {
    alert("Invalid board");
  }
}
function render() {
  let prep = phase === "prep",
    rev = phase === "reveal",
    p = g.b[sel],
    tiles = {
      Dusk: ["#f5d39b", "#a56b63"],
      Ocean: ["#c3e6d6", "#548ca3"],
      Forest: ["#ecd996", "#73956c"],
      Rose: ["#ffe1db", "#bb7894"],
    }[S.theme] || ["white", "gray"];
  let html = "";
  for (let n = 0; n < 64; n++) {
    let i = flipped ? 63 - n : n,
      q = g.b[i];
    if (prep && q * side < 0) q = 0;
    let dot =
      sel >= 0 &&
      (training || S.marks) &&
      (prep
        ? swap
          ? Y(sel) === Y(i) && abs(q) !== 6
          : fuse(p, q)
        : legal.some((m) => m[0] === sel && m[1] === i));
    html +=
      '<button aria-label="' +
      sq(i) +
      " " +
      (q ? color(q) + " " + names[abs(q)] : "empty") +
      '" id=c' +
      i +
      " data-i=" +
      i +
      ' class="cell ' +
      (i === aim() ? "aim " : sel === i ? "sel " : dot ? "dot " : "") +
      (last.includes(i) ? "last" : "") +
      '" style="--tile:' +
      tiles[(X(i) + Y(i)) % 2] +
      '">' +
      (q ? pic(q) : "") +
      (S.coords
        ? "<i>" +
          (n % 8 === 0 ? 8 - Y(i) : "") +
          (n >= 56 ? sq(i)[0] : "") +
          "</i>"
        : "") +
      (g.rt ? "<em></em>" : "") +
      "</button>";
  }
  let panel =
    "<h2>" +
    modes[mode] +
    "</h2><div id=status></div>" +
    (type === 4 ? "<small id=ping></small>" : "") +
    (coach ? "<p>" + coach + "</p>" : "") +
    (advice ? "<p>" + advice + "</p>" : "");
  if (p) panel += "<p><b>" + names[abs(p)] + "</b> · " + desc[abs(p)] + "</p>";
  if (prep)
    panel +=
      "<p>" +
      (swap
        ? "Tap two pieces in the same row to swap them."
        : sel >= 0
          ? "Tap a marked teammate to combine them. Tap the same piece to cancel."
          : prepLog.length
            ? "Your army is ready. Start playing or combine another pair."
            : "Combine two of your pieces into one stronger piece, or play as you are.") +
      "</p>" +
      row(
        (!prepLog.length
          ? btn(
              "Try knight + bishop",
              "replaceArmy(side>0?[[57,58,false]]:[[1,2,false]])",
              "learn",
            )
          : btn("Undo", "replaceArmy(prepLog.slice(0,-1))")) +
          btn(
            prepLog.length ? "Ready to play" : "Play without fusion",
            "ready()",
            "primary",
          ),
      ) +
      "<details><summary>Customize army</summary>" +
      row(
        btn(
          swap ? "Back to fusion" : "Swap positions",
          "swap=!swap;sel=-1;render()",
        ) +
          btn(
            "Save army",
            "D.presets.push(structuredClone(side>0?prepLog:mirror(prepLog)));save();render()",
          ) +
          D.presets
            .map((a, i) => btn("Load " + (i + 1), "loadPreset(" + i + ")"))
            .join("") +
          btn("Reset army", "replaceArmy([])"),
      ) +
      "</details>";
  else if (rev)
    panel += btn(
      "Start game",
      type === 4 ? "netBegin()" : "battle()",
      "primary",
    );
  else {
    if (mode === 3) panel += sandbox();
    if (mode === 2 && sel >= 0) {
      let combos = legal.filter((m) => m[0] === sel && m[2] === -1);
      if (combos.length)
        panel +=
          "<p>" +
          combos
            .map(
              (m) => sq(m[1]) + " → " + names[abs(fuse(g.b[sel], g.b[m[1]]))],
            )
            .join(" · ") +
          "</p>";
    }
    if (over && type !== 4)
      panel += btn(
        "Analyze position",
        'type=2;mode=3;phase="play";over="";g.rt=false;editing=true;render()',
      );
    if (S.evaluation)
      panel +=
        '<meter min=-12 max=12 value="' +
        score(g) +
        '"></meter> White material ' +
        score(g).toFixed(1);
    panel +=
      (type !== 4 && !g.rt && !editing && !over
        ? btn("Show a move", "think(true)", "primary")
        : "") +
      "<details><summary>Match options</summary><div id=log>" +
      historyLog.join("  ") +
      "</div><small>Taken · " +
      captured.map((x) => names[abs(x)]).join(", ") +
      "</small><p></p>" +
      row(
        btn("Flip", "flipped=!flipped;render()") +
          (over
            ? btn(
                "Rematch",
                type === 4 ? "rematch()" : "start(mode,type)",
                "primary",
              )
            : editing
              ? ""
              : "" +
                (type === 2 && mode !== 3
                  ? btn("Undo", "travel(false)") + btn("Redo", "travel(true)")
                  : "") +
                btn("Draw", "draw()") +
                btn("Resign", "resign()")),
      );
  }
  if (!prep && !rev) panel += "</details>";
  panel += row(
    ([0, 2, 3, 4].includes(mode)
      ? btn("Combinations", 'modal("Field guide",book())')
      : "") +
      btn("Menu", "leave()") +
      (type === 4 ? btn("Reconnect", "network(true)") : ""),
  );
  if (S.hints && !over && !prep && !rev)
    panel +=
      "<p>" +
      (mode <= 1
        ? type === 0 && g.t === -1
          ? "The computer is thinking…"
          : sel < 0
            ? "Tap a piece to see where it can move."
            : "Tap a dot to move or a ring to capture."
        : help[mode]) +
      "</p>";
  if (mode === 4) panel += "Seed " + rule.seed;
  if (type === 0 && mode !== 3) panel += "<br>Opponent ≈ " + target + " Elo";
  if (over && !training)
    panel += btn(
      "Play again",
      type === 4 ? "rematch()" : "start(mode,type)",
      "primary",
    );
  if (training)
    panel = over
      ? "<h2>" +
        over +
        "</h2><div id=status></div>" +
        btn("Play Fusion", "quick()", "primary") +
        btn("Menu", "home()")
      : trainingPanel();
  main.innerHTML =
    "<div class=arena><div id=board>" +
    html +
    "</div><aside>" +
    panel +
    "</aside></div>";
  bindBoard();
  statusText();
  if ($("#log")) $("#log").scrollTop = 99999;
}
function bindBoard() {
  let board = $("#board"),
    down;
  board.onpointerdown = (e) => {
    down = e.target.closest("button")?.dataset.i;
  };
  board.onkeydown = (e) => {
    let i = +e.target.dataset.i,
      dx = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (dx) {
      e.preventDefault();
      $("#c" + (i + (flipped ? -dx : dx)))?.focus();
    }
  };
  board.onpointerup = (e) => {
    let j = document.elementFromPoint(e.clientX, e.clientY)?.closest(".cell")
      ?.dataset.i;
    if (j != null && down != null && j !== down && !td && !editing) {
      if (sel !== +down) tap(+down);
      tap(+j);
      down = null;
    }
  };
  board.onclick = (e) => {
    let i = e.target.closest("button")?.dataset.i;
    if (i != null && (e.detail === 0 || down != null)) {
      tap(+i);
      if (e.detail === 0) $("#c" + i)?.focus();
    }
    down = null;
  };
}
function statusText() {
  if (!$("#status") || td) return;
  let time = (n) =>
    Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
  $("#status").textContent =
    over ||
    (phase === "prep"
      ? color(side) +
        " · " +
        (untimed ? "" : Math.ceil(remaining) + "s · ") +
        (3 - prepLog.filter((x) => !x[2]).length) +
        " fusions left"
      : phase === "reveal"
        ? "Armies revealed"
        : editing
          ? "Editing"
          : g.rt
            ? "Capture the king"
            : color(g.t) +
              (check(g, g.t) ? " in check" : " to move") +
              (g.dynamic ? " · " + g.f[+(g.t < 0)] + " fusions" : "") +
              (rule.minutes ? " · " + clocks.map(time).join(" / ") : ""));
  if (g.rt)
    for (let e of document.querySelectorAll(".cell em"))
      e.style.width =
        Math.min(
          100,
          Math.max(0, (g.cool[e.parentNode.dataset.i] - nowGame()) / 20 || 0),
        ) + "%";
}
setInterval(() => {
  if (
    !["prep", "play"].includes(phase) ||
    editing ||
    (type === 4 && channel?.readyState !== "open")
  )
    return;
  let n = Date.now(),
    dt = (n - tick) / 1000;
  tick = n;
  if (phase === "prep") {
    if (untimed) return;
    remaining -= dt;
    if (remaining <= 0) return ready();
  } else if (g.rt) {
    if (sel >= 0) {
      let a = available(sg(g.b[sel]));
      if (a.length !== legal.length) {
        legal = a;
        render();
      }
    }
    if (!bot) think();
  } else if (rule.minutes) {
    let k = +(g.t < 0);
    clocks[k] -= dt;
    if (clocks[k] <= 0 && (type !== 4 || host)) {
      if (type === 4) send({ timeout: g.t });
      return finish(-g.t, "Time");
    }
  }
  statusText();
}, 120);
let botTimer,
  sfUsed = false;
function fen() {
  let a = "";
  g.b.forEach((p, i) => {
    if (i && i % 8 === 0) a += "/";
    a += p ? (p > 0 ? " PNBRQK" : " pnbrqk")[abs(p)] : "1";
  });
  return (
    a.replace(/1+/g, (s) => s.length) +
    " " +
    (g.t > 0 ? "w" : "b") +
    " " +
    ([63, 56, 7, 0]
      .map((k, i) => (g.r.includes(k) ? "KQkq"[i] : ""))
      .join("") || "-") +
    " " +
    (g.e < 0 ? "-" : sq(g.e)) +
    " " +
    g.h +
    " " +
    (1 + (historyLog.length >> 1))
  );
}
function workerURL(src, type = "text/javascript") {
  return URL.createObjectURL(new Blob([src], { type }));
}
let fishURL, variantURL;
function think(hint = false) {
  if (bot || phase !== "play" || editing) return;
  let t = g.rt ? (type === 3 ? (historyLog.length % 2 ? -1 : 1) : -1) : g.t;
  if (!hint && own(t)) return;
  let options = available(t);
  if (!options.length) return;
  let id = historyLog.length,
    level = hint ? 2400 : target,
    ms = Math.round(50 + level / 7);
  if (mode === 1 && !fishURL)
    fishURL =
      workerURL(
        "self.fetch=async()=>new Response(Uint8Array.from(atob('" +
          fishWasm +
          "'),c=>c.charCodeAt(0)),{headers:{'Content-Type':'application/wasm'}});\n" +
          atob(fishJS),
      ) + "#stockfish.wasm";
  variantURL ??= workerURL(atob(engine));
  let w = (bot = new Worker(mode === 1 ? fishURL : variantURL));
  function done(m) {
    if (bot !== w) return;
    clearTimeout(botTimer);
    w.terminate();
    if (
      !hint &&
      Math.random() < 0.96 * Math.pow(Math.max(0, 1 - level / 1900), 2)
    )
      m = options[Math.floor(Math.random() * options.length)];
    botTimer = setTimeout(
      () => {
        if (bot !== w) return;
        bot = null;
        if (phase !== "play" || editing) return;
        if (id !== historyLog.length) return think();
        if (hint) {
          advice = "Try " + sq(m[0]) + " → " + sq(m[1]);
          sel = m[0];
          legal = options;
          render();
        } else submit(m);
      },
      hint ? 0 : g.rt ? Math.max(110, 810 - level * 0.3) : 370,
    );
  }
  botTimer = setTimeout(() => done(options[0]), 4000);
  w.onerror = (e) => {
    console.error(e.message);
    done(options[0]);
  };
  if (mode === 1) {
    w.onmessage = (e) => {
      if (String(e.data).startsWith("bestmove ")) {
        let u = e.data.split(" ")[1];
        sfUsed = true;
        done(
          options.find(
            ([i, j, z]) => sq(i) + sq(j) + (z ? "  nbrq"[z] : "") === u,
          ) || options[0],
        );
      }
    };
    for (let msg of [
      "uci",
      "setoption name Skill Level value " +
        Math.min(20, Math.floor(level / 120)),
      "position fen " + fen(),
      "go movetime " + ms,
    ])
      w.postMessage(msg);
  } else {
    w.onmessage = (e) => done(e.data);
    w.postMessage([{ ...g, t }, ms, options]);
  }
}
function rank(r) {
  return [
    "Beginner",
    "Apprentice",
    "Challenger",
    "Strategist",
    "Expert",
    "Master",
    "Grandmaster",
    "Ultimate",
  ][[300, 600, 1000, 1400, 1800, 2200, 2500, Infinity].findIndex((n) => r < n)];
}

function puzzle(n) {
  start(1, 2);
  g.b.fill(0);
  g.b[4] = -6;
  g.b[60] = 6;
  if (n === 0) {
    g.b.fill(0);
    g.b[7] = -6;
    g.b[21] = 6;
    g.b[22] = 5;
  }
  if (n === 1) g.b[63] = 4;
  if (n === 2) {
    g.b[27] = -1;
    g.b[28] = 1;
    g.e = 19;
  }
  if (n === 3) g.b[8] = 1;
  if (n === 4) {
    mode = 2;
    g.b[42] = 7;
  }
  coach = [
    "Mate in one. Move the queen from g6 to g7.",
    "Move e1 to g1. Watch the rook move to f1.",
    "Black just played d7–d5. Move e5 to d6 to capture.",
    "Move a7 to a8 and choose a new piece.",
    "Jump c3 to d5 like a knight, or slide to f6 like a bishop.",
  ][n];
  refresh();
}
;
let pc,
  channel,
  host,
  offset = 0,
  socket,
  reconnecting = false,
  remoteArmy,
  locked = false,
  sentBegin = false,
  remoteBegin = false,
  seq = 0,
  packets = [],
  room = "",
  latency = 0;
function networkFields() {
  return (
    field("signal", "Signal WS URL") +
    field("stun", "STUN URL") +
    field("turn", "TURN URL") +
    field("user", "TURN user") +
    "<label>TURN password<input id=secret type=password></label>"
  );
}
function disconnect() {
  if (channel) channel.onclose = null;
  channel?.close();
  pc?.close();
  socket?.close();
  channel = pc = socket = null;
  offset = 0;
}
function network(re = false) {
  reconnecting = re;
  modal(
    re ? "Reconnect" : "Peer duel",
    "<p id=net>Host creates an offer. Guest pastes it, presses Answer and returns the generated code. Host pastes the answer and presses Apply.</p><details><summary>Connection settings</summary>" +
      networkFields() +
      '</details><textarea id=exchange placeholder="Offer or answer" rows=3></textarea>' +
      row(
        (!re || host ? btn("Offer", "connect(true)") : "") +
          (!re || !host ? btn("Answer", "connect(false)") : "") +
          btn("Copy", 'navigator.clipboard.writeText($("#exchange").value)') +
          btn("Apply", "applyAnswer()"),
      ) +
      '<h3>Optional signaling</h3><input id=room placeholder="Room code" value="' +
      esc(room) +
      '">' +
      row(
        btn("Create invite", "signal(true)") +
          btn("Join room", "signal(false)"),
      ),
  );
}
function netNote(s) {
  if ($("#net")) $("#net").textContent = s;
}
async function signal(h) {
  try {
    if (!/^wss?:\/\//.test(S.signal)) throw Error("Set a signaling URL first.");
    room = h ? crypto.randomUUID().replaceAll("-", "") : $("#room").value;
    if (!/^[a-z0-9]{8,64}$/i.test(room)) throw Error("Invalid room");
    $("#room").value = room;
    let ws = new WebSocket(S.signal);
    ws.onopen = () => {
      socket = ws;
      ws.send(JSON.stringify({ room }));
      if (h) {
        $("#exchange").value =
          location.href.split("#")[0] +
          "#join=" +
          room +
          "&server=" +
          encodeURIComponent(S.signal);
        netNote("Send this invite link or room code. Waiting for guest…");
      }
    };
    ws.onmessage = (e) => {
      if (e.data === "ready" && h) connect(true, true);
      else if (e.data !== "ready")
        h ? applyAnswer(e.data) : connect(false, true, e.data);
    };
    ws.onerror = () => netNote("Signal unavailable. Use manual exchange.");
  } catch (e) {
    netNote(e.message);
  }
}
function decodePeer(s, t) {
  if (s.length > 100000) throw Error("Code too long");
  let d = JSON.parse(atob(s));
  if (d.type !== t || typeof d.sdp !== "string") throw Error("Wrong code");
  return d;
}
async function applyAnswer(s = $("#exchange").value) {
  try {
    await pc.setRemoteDescription(decodePeer(s, "answer"));
    netNote("Connecting…");
  } catch (e) {
    netNote(e.message);
  }
}
async function connect(h, auto = false, code = $("#exchange").value) {
  try {
    if (reconnecting && h !== host) throw Error("Reuse the original host");
    if (channel) channel.onclose = null;
    pc?.close();
    host = h;
    netNote("Collecting routes…");
    let iceServers = [];
    if (S.stun) iceServers.push({ urls: S.stun });
    if (S.turn)
      iceServers.push({
        urls: S.turn,
        username: S.user,
        credential: $("#secret").value,
      });
    let c = (pc = new RTCPeerConnection({ iceServers }));
    if (h) wire(c.createDataChannel("chess", { ordered: true }));
    else {
      c.ondatachannel = (e) => wire(e.channel);
      await c.setRemoteDescription(decodePeer(code, "offer"));
    }
    await c.setLocalDescription(
      h ? await c.createOffer() : await c.createAnswer(),
    );
    await new Promise((resolve) => {
      c.onicegatheringstatechange = () => {
        if (c.iceGatheringState === "complete") resolve();
      };
      setTimeout(resolve, 4200);
    });
    if (c !== pc || !$("#exchange") || channel?.readyState === "open") return;
    if (!c.localDescription.sdp.includes("a=candidate:")) {
      netNote(
        "No available ICE routes. Check STUN or add a TURN relay and retry.",
      );
      return;
    }
    let out = btoa(JSON.stringify(c.localDescription));
    if (auto) socket.send(out);
    else $("#exchange").value = out;
    netNote(
      h
        ? "Offer ready. Paste the answer here."
        : "Answer ready. Return it to the host.",
    );
  } catch (e) {
    netNote(e.message);
  }
}
function send(o) {
  if (channel?.readyState === "open") channel.send(JSON.stringify(o));
}
function hash() {
  let h = 17;
  for (let c of JSON.stringify(g)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function syncError() {
  channel?.close();
  advice = "Desynchronized · reconnect to replay";
  if (g) render();
}
function wire(ch) {
  channel = ch;
  ch.onopen = () => {
    dialog.close();
    tick = Date.now();
    if (reconnecting) {
      advice = "Reconnected";
      if (phase === "play") render();
      if (!host) send({ resume: seq, hash: hash() });
      return;
    }
    if (host) newMatch();
  };
  ch.onmessage = (e) => {
    try {
      if (typeof e.data !== "string" || e.data.length > 32768) throw 0;
      receive(JSON.parse(e.data));
    } catch {
      syncError();
    }
  };
  ch.onclose = () => {
    if (type === 4 && g && phase !== "home") {
      advice = "Disconnected · use Reconnect";
      if (phase === "play" || phase === "done") render();
      else if (phase !== "menu") {
        phase = "menu";
        main.innerHTML =
          "<section>Disconnected during setup. " +
          btn("New connection", "setup(4,mode)") +
          "</section>";
      }
    }
  };
}
function resetNet() {
  locked = sentBegin = remoteBegin = false;
  remoteArmy = null;
  seq = 0;
  packets = [];
}
function newMatch() {
  resetNet();
  send({ init: mode, r: ruleFromSettings(), rating: rating(mode, true).r });
  start(mode, 4);
}
function ruleFromSettings() {
  return {
    minutes: S.minutes,
    limit: S.limit,
    prep: S.prep,
    speed: S.speed,
    seed: S.seed,
  };
}
function netReady() {
  if (locked) return;
  locked = true;
  send({ army: prepLog });
  phase = "waiting";
  advice = "Waiting for opponent";
  if (remoteArmy) merge();
  else main.innerHTML = "<section>Army locked · waiting for opponent</section>";
}
function merge() {
  for (let i = 0; i < 64; i++)
    if (remoteArmy[i] * side < 0 || (i ^ (side > 0 ? 0 : 56)) < 16)
      g.b[i] = remoteArmy[i];
  advice = "";
  reveal();
}
function netBegin() {
  if (sentBegin) return;
  sentBegin = true;
  send({ begin: true });
  if (remoteBegin) battle();
  else {
    advice = "Waiting for opponent";
    render();
  }
}
function netMove(m) {
  if (channel?.readyState !== "open") return;
  if (host) authorize(m, 1);
  else send({ request: m, seq });
}
function validMove(m, t) {
  return (
    phase === "play" &&
    Array.isArray(m) &&
    m.length === 3 &&
    m.every(Number.isInteger) &&
    (g.rt || t === g.t) &&
    available(t).some((a) => String(a) === String(m))
  );
}
function authorize(m, t) {
  if (!validMove(m, t)) return;
  let packet = {
    move: m,
    n: ++seq,
    time: Date.now(),
    before: hash(),
    clocks: [...clocks],
  };
  commit(m, packet.time);
  packet.after = hash();
  packets.push(packet);
  send(packet);
}
function rematch() {
  send({ again: true });
  advice = "Rematch offered";
  render();
}
function receive(d) {
  if (!d || typeof d !== "object") throw 0;
  if (d.ping && Number.isFinite(d.ping))
    return send({
      pong: d.ping,
      time: Date.now(),
      clocks: host ? clocks : null,
    });
  if (Number.isFinite(d.pong) && Number.isFinite(d.time)) {
    latency = Date.now() - d.pong;
    if (!host) {
      offset = d.time - Date.now() + latency / 2;
      if (validClocks(d.clocks)) clocks = d.clocks;
    }
    return;
  }
  if (
    !host &&
    [0, 1, 2, 4, 5].includes(d.init) &&
    ["menu", "done"].includes(phase)
  ) {
    let r = d.r;
    if (!validRules(r)) throw 0;
    resetNet();
    peerRating = bounded(d.rating);
    send({ rating: rating(d.init, true).r });
    return start(d.init, 4, r);
  }
  if (type !== 4) return;
  if (d.rating && host) {
    target = bounded(d.rating);
    return;
  }
  if (host && Number.isInteger(d.resume)) {
    if (
      d.resume < 0 ||
      d.resume > seq ||
      d.hash !== (d.resume === seq ? hash() : packets[d.resume].before)
    )
      throw 0;
    for (let p of packets.slice(d.resume)) send(p);
    advice = "Reconnected";
    render();
    return;
  }
  if (d.army && ["prep", "waiting"].includes(phase) && !remoteArmy) {
    remoteArmy = army(d.army, -side);
    if (locked) merge();
    return;
  }
  if (d.begin && phase === "reveal") {
    remoteBegin = true;
    if (sentBegin) battle();
    return;
  }
  if (d.request && host && (g.rt || d.seq === seq))
    return authorize(d.request, -1);
  if (d.move && !host && d.n > seq) {
    if (
      phase !== "play" ||
      !Array.isArray(d.move) ||
      d.move.length !== 3 ||
      d.move.some((x) => !Number.isInteger(x))
    )
      throw 0;
    if (
      d.n !== seq + 1 ||
      d.before !== hash() ||
      !Number.isSafeInteger(d.time) ||
      !validClocks(d.clocks)
    )
      throw 0;
    let m = d.move,
      t = sg(g.b[m[0]]);
    if (
      !Array.isArray(m) ||
      !m.every(Number.isInteger) ||
      (!g.rt && t !== g.t) ||
      g.cool[m[0]] > d.time ||
      !moves(g, t).some((a) => String(a) === String(m))
    )
      throw 0;
    clocks = d.clocks;
    seq++;
    commit(m, d.time);
    if (hash() !== d.after) throw 0;
    return;
  }
  if (d.resign && phase === "play") finish(side, "Resignation");
  if (!host && d.timeout === g.t && rule.minutes) finish(-g.t, "Time");
  if (d.draw && phase === "play" && confirm("Accept draw?")) {
    send({ accepted: true });
    finish(0, "Agreement");
  }
  if (d.accepted && advice === "Draw offered") finish(0, "Agreement");
  if (d.again && over && confirm("Rematch?"))
    host ? newMatch() : send({ yes: true });
  if (d.yes && host && over && advice === "Rematch offered") newMatch();
}
setInterval(() => {
  if (channel?.readyState === "open") {
    send({ ping: Date.now() });
    if ($("#ping"))
      $("#ping").textContent = color(side) + " · " + latency + " ms · #" + seq;
  }
}, 1300);
;
const lands = [
    "Amber Road",
    "Moon Harbor",
    "Pine Watch",
    "Rose Canyon",
    "Frost Gate",
    "Copper Pass",
    "Drowned Keep",
    "Night Spire",
    "Endless",
  ],
  prices = Object.assign([0, 20, 35, 40, 55, 95], { 7: 75, 8: 90, 17: 130 }),
  bosses = ["Iron Rook", "Night Rider", "Glass Bishop", "Red Queen"];
let level = 0,
  diff = 1;
function campaign() {
  stop();
  main.innerHTML =
    "<section><h2>King’s Last Stand</h2>" +
    help[6] +
    '<label>Difficulty<select onchange="diff=+this.value">' +
    [0.7, 1, 1.4]
      .map(
        (n, i) =>
          "<option value=" +
          n +
          " " +
          (n === diff ? "selected" : "") +
          ">" +
          ["Easy", "Normal", "Hard"][i] +
          "</option>",
      )
      .join("") +
    "</select></label><div class=grid>" +
    lands
      .map((s, i) => btn((D.stars[i] ? "◆ " : "") + s, "beginTD(" + i + ")"))
      .join("") +
    "</div><p>Best wave · " +
    D.best +
    "</p>" +
    btn("Back", "home()") +
    "</section>";
}
function beginTD(l) {
  stop();
  phase = "td";
  level = l;
  let path = [],
    x = 0,
    y = 0;
  function walk(a, b) {
    while (x !== a || y !== b) {
      x += sg(a - x);
      y += sg(b - y);
      path.push(x + y * 8);
    }
  }
  path.push(0);
  let a = 7 - (l % 3),
    b = l % 2,
    c = 7 - ((l >> 1) % 3);
  walk(a, 0);
  walk(a, 2);
  walk(b, 2);
  walk(b, 4);
  walk(c, 4);
  walk(c, 6);
  walk(0, 6);
  walk(0, 7);
  td = {
    path,
    coins: 135,
    hp: 15,
    wave: 0,
    units: {},
    enemies: [],
    sel: -1,
    buy: 4,
    speed: 1,
    pause: false,
    live: false,
    left: 0,
    delay: 0,
    score: 0,
    end: "",
    shots: [],
  };
  tdRender();
}
function partners() {
  let u = td.units[td.sel];
  return Object.keys(td.units)
    .map(Number)
    .filter((i) => {
      let v = td.units[i];
      return (
        i !== td.sel &&
        v.l === u.l &&
        [7, 8, 17].includes(fuse(u.p, v.p)) &&
        covers(1, i, td.sel)
      );
    });
}
function unite(i) {
  if (!partners().includes(i)) return;
  let u = td.units[td.sel];
  u.p = fuse(u.p, td.units[i].p);
  delete td.units[i];
  tone(920);
  tdRender();
}
function covers(p, i, j) {
  if (p === 7 || p === 8 || p === 17)
    return covers(2, i, j) || covers(p === 7 ? 3 : p === 8 ? 4 : 5, i, j);
  let a = abs(X(i) - X(j)),
    b = abs(Y(i) - Y(j));
  return p === 1
    ? Math.max(a, b) <= 1
    : p === 2
      ? a * b === 2
      : p === 3
        ? a === b
        : p === 4
          ? !a || !b
          : !a || !b || a === b;
}
function deploy(i) {
  let d = td;
  if (d.end || d.path.includes(i)) return;
  if (d.units[i]) d.sel = i;
  else if (d.coins >= prices[d.buy]) {
    d.coins -= prices[d.buy];
    d.units[i] = { p: d.buy, l: 1, cd: 0 };
    d.sel = i;
    tone(620);
  }
  tdRender();
}
function trade(sell) {
  let d = td,
    u = d.units[d.sel],
    price = prices[u.p];
  if (sell) {
    d.coins += Math.floor(price * u.l * 0.65);
    delete d.units[d.sel];
    d.sel = -1;
  } else if (d.coins >= price && u.l < 5) {
    u.l++;
    d.coins -= price;
  }
  tdRender();
}
function wave() {
  if (td.live || td.end) return;
  td.wave++;
  td.left = 5 + td.wave;
  td.live = true;
  td.delay = 0;
  tdRender();
}
function tdRender() {
  let d = td,
    u = d.units[d.sel],
    tiles = [
      ["#7b6857", "#edbd80"],
      ["#355478", "#91cdd6"],
      ["#386351", "#b7cd83"],
      ["#87435e", "#ee9b85"],
      ["#636192", "#bce7ff"],
    ][level % 5];
  let cells = d.path;
  main.innerHTML =
    "<div class=arena><div id=board>" +
    Array.from(
      { length: 64 },
      (_, i) =>
        '<button class="cell ' +
        (i === d.sel ? "sel" : u && covers(u.p, d.sel, i) ? "last" : "") +
        '" data-i=' +
        i +
        ' aria-label="' +
        sq(i) +
        " " +
        (cells.includes(i) ? "path" : names[d.units[i]?.p || 0]) +
        '" style="--tile:' +
        tiles[+cells.includes(i)] +
        '">' +
        (i === 56
          ? pic(6)
          : d.units[i]
            ? pic(d.units[i].p) + "<i>" + d.units[i].l + "</i>"
            : cells.includes(i)
              ? ["→", "←", "↓", "↑"][
                  [1, -1, 8, -8].indexOf(cells[cells.indexOf(i) + 1] - i)
                ]
              : "") +
        "</button>",
    ).join("") +
    '<canvas width=480 height=480 id=raid style="position:absolute;inset:0;width:100%;pointer-events:none"></canvas></div><aside><h2>' +
    lands[level] +
    "</h2><div id=status></div>" +
    (d.end
      ? "<h3>" + d.end + "</h3>" + btn("Replay", "beginTD(level)")
      : row(
          prices
            .slice(1, 6)
            .map((v, i) =>
              btn(
                names[i + 1] + " " + v,
                "td.buy=" + (i + 1) + ";td.sel=-1;tdRender()",
                d.buy === i + 1 ? "active" : "",
              ),
            )
            .join(""),
        ) +
        (u
          ? "<h3>" +
            names[u.p] +
            " · Lv " +
            u.l +
            "</h3>" +
            row(
              (u.l < 5 ? btn("Upgrade " + prices[u.p], "trade(false)") : "") +
                btn("Sell", "trade(true)") +
                partners()
                  .map((i) =>
                    btn(
                      "Fuse " + sq(i) + " · " + names[fuse(u.p, d.units[i].p)],
                      "unite(" + i + ")",
                    ),
                  )
                  .join(""),
            )
          : "") +
        "<p>" +
        (!d.live
          ? "Next · " +
            (6 + d.wave) +
            " units · " +
            ((d.wave + 1) % 4 === 0 ? bosses[bossID(d.wave + 1)] : "patrol")
          : "Wave in progress") +
        "</p>" +
        row(
          (!d.live ? btn("Start wave", "wave()", "primary") : "") +
            btn(d.pause ? "Resume" : "Pause", "td.pause=!td.pause;tdRender()") +
            btn(d.speed + "×", "td.speed=td.speed%3+1;tdRender()"),
        )) +
    "<p>Build off the road. Rooks fire down lanes, bishops cover diagonals and knights leap. Select a tower to see its range. Fuse adjacent equal-level knights with bishops, rooks or queens.</p>" +
    btn("Campaign", "campaign()") +
    "</aside></div>";
  bindBoard();
  paintTD();
}
function bossID(w) {
  return (level + Math.floor(w / 4) - 1) % 4;
}
function tdStep(dt) {
  let d = td;
  if (!d.live || d.pause || d.end) return;
  d.delay -= dt;
  if (d.left && d.delay <= 0) {
    let boss = d.left === 1 && d.wave % 4 === 0 ? bossID(d.wave) : -1,
      elite = d.left % 5 === 0,
      p = boss >= 0 ? [4, 2, 3, 5][boss] : elite ? 2 : 1;

    let hp =
      (9 + d.wave * 5 + level * 2) *
      diff *
      (boss === 0 ? 7 : boss >= 0 ? 4 : elite ? 1.6 : 1);
    d.enemies.push({
      p,
      hp,
      max: hp,
      pos: 0,
      speed: (boss === 1 ? 2.8 : elite ? 1.9 : 1.2) + d.wave * 0.05,
      boss,
    });
    d.left--;
    d.delay = 0.95;
  }
  for (let e of d.enemies) {
    e.pos +=
      dt * e.speed * (e.boss === 3 && Math.floor(e.pos) % 5 === 0 ? 2.5 : 1);
    if (e.pos >= d.path.length - 1) {
      d.hp -= e.boss >= 0 ? 5 : e.p;
      e.gone = true;
    }
  }
  for (let [i, u] of Object.entries(d.units)) {
    u.cd -= dt;
    if (u.cd > 0) continue;
    let e = d.enemies
      .filter((e) => !e.gone && covers(u.p, +i, d.path[Math.floor(e.pos)]))
      .sort((a, b) => b.pos - a.pos)[0];
    if (!e) continue;
    let damage =
      ([0, 3, 12, 7, 8, 11][u.p] || { 7: 13, 8: 15, 17: 18 }[u.p]) *
      u.l *
      (e.boss === 2 && u.p === 4 ? 0.5 : 1);
    e.hp -= damage;
    u.cd = [0, 0.42, 0.5, 0.65, 0.8, 0.57][u.p] || 0.48;
    d.shots.push({ i: +i, j: d.path[Math.floor(e.pos)], damage, t: 0.24 });
    if (e.hp <= 0) {
      e.gone = true;
      d.coins += e.boss >= 0 ? 45 : 6;
      d.score += 10;
      tone(200, S.effects, 0.04);
    }
  }
  d.enemies = d.enemies.filter((e) => !e.gone);
  d.shots = d.shots.filter((s) => (s.t -= dt) > 0);
  if (d.hp <= 0) d.end = "The keep fell";
  else if (!d.left && !d.enemies.length) {
    d.live = false;
    d.coins += 24;
    D.best = Math.max(D.best, d.wave);
    D.xp += 5;
    if (d.wave === 8 && level !== 8) {
      d.end = "Victory";
      D.stars[level] = true;
      D.xp += 60;
    }
    save();
    tdRender();
  }
  if (d.end) {
    D["record" + level] = Math.max(D["record" + level] || 0, d.score);
    save();
    tdRender();
  }
}
let imageCache = {};
function paintTD() {
  let d = td,
    a = $("#raid").getContext("2d");
  a.clearRect(0, 0, 480, 480);
  a.imageSmoothingEnabled = false;
  $("#status").textContent =
    "King " +
    d.hp +
    " · " +
    d.coins +
    " gold · Wave " +
    d.wave +
    (level === 8 ? "" : "/8") +
    " · " +
    d.score +
    " pts · Best " +
    (D["record" + level] || 0);
  for (let e of d.enemies) {
    let j = Math.floor(e.pos),
      i = d.path[j],
      k = d.path[j + 1] ?? i,
      f = e.pos - j,
      x = (X(i) * (1 - f) + X(k) * f) * 60,
      y = (Y(i) * (1 - f) + Y(k) * f) * 60;
    let im = (imageCache[e.p] ??= new Image());
    if (!im.src) im.src = sprite(-e.p);
    if (im.complete) a.drawImage(im, x, y, 60, 60);
    a.fillStyle = "#321a32";
    a.fillRect(x, y, 60, 6);
    a.fillStyle = e.boss >= 0 ? "gold" : "#ed5344";
    a.fillRect(x, y, (60 * e.hp) / e.max, 6);
  }
  for (let { i, j, damage } of d.shots) {
    a.strokeStyle = "#ffec79";
    a.lineWidth = 3;
    a.beginPath();
    a.moveTo(30 + X(i) * 60, 30 + Y(i) * 60);
    a.lineTo(30 + X(j) * 60, 30 + Y(j) * 60);
    a.stroke();
    a.font = "bold 18px monospace";
    a.fillStyle = "white";
    a.fillText("-" + damage, 60 * X(j), 60 * Y(j) + 20);
  }
}
setInterval(() => {
  if (td && !td.pause && !document.hidden) {
    for (let i = 0; i < td.speed; i++) tdStep(0.04);
    paintTD();
  }
}, 40);
landscape();
home();
let invite = new URLSearchParams(location.hash.slice(1, 6));
if (invite.has("join")) {
  room = invite.get("join");
  setup(4);
  network();
  netNote(
    "Check the signaling address before joining: " + invite.get("server"),
  );
}
