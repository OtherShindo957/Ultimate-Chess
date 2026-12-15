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
