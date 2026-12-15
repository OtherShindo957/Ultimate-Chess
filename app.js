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
  shake: true,
  animation: 180,
  volume: 65,
  music: true,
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
const save = () => localStorage.setItem(slot, JSON.stringify(D)),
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
  timeline = [];
  phase = "home";
  document.body.classList.toggle("light", S.light);
  $("header").innerHTML =
    btn("UC  /  v0.2", "leave()") +
    row(
      btn("How to play", "guide()") +
        btn("Settings", "settings()") +
        btn(esc(S.name) + " · " + rating().r, "profile()"),
    );
  main.innerHTML =
    "<div class=hero>" +
    (identity ? banner() : "") +
    "<div class=tag>◆ &nbsp; THE CITADEL &nbsp; / &nbsp; v0.2</div><h1>ULTIMATE<br><span>CHESS</span></h1><div class=stack>" +
    btn("Play Fusion <small>VS COMPUTER</small>", "quick()", "primary") +
    btn("Learn to play <small>STEP BY STEP</small>", "intro()", "learn") +
    "<div class=grid>" +
    btn("Classic chess", "start(1,0)") +
    btn("Play a friend", "friends()") +
    "</div>" +
    btn("More games <small>ALL MODES</small>", "games()") +
    "</div></div><footer>" +
    row(
      btn(identity ? "Account" : "Sign in", "accounts()") +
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
      btn("Play Fusion online", "setup(4);network()", "primary") +
      btn("Other online modes", "setup(4)") +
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
      field("shake", "Screen shake") +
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
    banner() +
      (phase === "home"
        ? row(btn("Account", "accounts()") + btn("Edit banner", "tailor()"))
        : "") +
      (!identity ? field("name", "Guest name") : "") +
      missions() +
      "<h3>Stats</h3>" +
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
    d.settings = { ...defaults, ...d.settings };
    if (identity) d.settings.name = identity;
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
      localStorage.setItem(slot, JSON.stringify(d));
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
    "Ultimate Chess v0.2",
    "PeerJS · WebRTC room introductions<br>Stockfish.js 17.1 lite single · Chess.com and Stockfish contributors · GPLv3<br>Pixelify Sans · SIL OFL<br>" +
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
  timeline = [];
  declinedReview = false;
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
    let source = g.b[sel];
    if (
      sel >= 0 &&
      sel !== i &&
      prepLog.length < 120 &&
      prepMove(g.b, sel, i, side, swap, prepLog)
    ) {
      sel = -1;
      coach = "";
      tone(880);
      render();
      if (!swap) fusionScene(source, p, i);
      return;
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
  undo.push(
    structuredClone({ g, historyLog, captured, rep, last, clocks, timeline }),
  );
  redo = [];
}
function travel(dir) {
  let a = dir ? redo : undo,
    b = dir ? undo : redo;
  if (!a.length) return;
  bot?.terminate();
  bot = null;
  b.push(
    structuredClone({ g, historyLog, captured, rep, last, clocks, timeline }),
  );
  ({ g, historyLog, captured, rep, last, clocks, timeline } = a.pop());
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
  if (mode !== 3 && !g.rt && !training) timeline.push({ position: g, move: m });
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
  if (z === -1) {
    fusionScene(p, q, j);
    return;
  }
  if (cap && !over) shake(abs(cap) >= 4 ? 5 : 2);
  let a = $("#c" + i),
    b = $("#c" + j),
    im = b?.querySelector("img");
  if (!S.motion && !over && im && a) {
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
    const xp = awardMatch(result);
    if (xp) over += " · +" + xp + " XP";
    save();
  }
  render();
  finale(w, why);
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
              "replaceArmy(side>0?[[57,58,false]]:[[1,2,false]]);fusionScene(side*2,side*3,side>0?58:2)",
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
      (type === 4 && channel?.readyState !== "open"
        ? btn("Reconnect", "network(true)", "primary")
        : ""),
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
  if (type === 4 && phase === "play" && channel?.readyState === "open")
    panel +=
      row(
        ["Good luck!", "Nice move!", "Good game!"]
          .map((v, i) => btn(v, "send({chat:" + i + "})"))
          .join(""),
      ) + "<small id=message></small>";
  if (mode === 4) panel += "Seed " + rule.seed;
  if (type === 0 && mode !== 3) panel += "<br>Opponent ≈ " + target + " Elo";
  if (over && !training)
    panel += btn(
      "Play again",
      type === 4 ? "rematch()" : "start(mode,type)",
      "primary",
    );
  if (over && timeline.length && mode !== 3 && !training && !declinedReview)
    panel +=
      "<div id=askReview><h3>Check your moves?</h3>" +
      row(
        btn("Review game", "review()", "learn") +
          btn(
            "No thanks",
            "declinedReview=true;document.getElementById('askReview').remove()",
          ),
      ) +
      "</div>";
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
