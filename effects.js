const crowns = [
  "0 2 4 6 8 10 10 10 10 8 6 4 6 8",
  "0 12 12 12 10 10 10 10 12 10 6 8 10 10",
  "0 0 0 4 8 10 10 10 10 8 6 6 8 8",
  "0 0 4 8 12 14 14 14 12 12 8 6 6 10",
  "0 4 8 10 12 14 14 14 12 10 4 4 6 8",
  "0 0 16 16 16 16 16 16 16 14 12 12 12 14",
  "0 0 2 6 10 12 12 12 12 10 6 4 4 6",
  "0 2 8 2 6 10 10 10 10 8 4 4 6 10",
  "0 6 8 12 14 14 14 14 12 10 8 8 6 8",
  "0 0 12 10 8 10 10 10 10 12 8 6 6 10",
  "0 2 14 12 14 12 12 12 14 12 8 4 6 10",
  "0 8 12 14 10 12 12 12 12 10 4 6 10 12",
  "0 10 14 16 16 16 16 16 16 14 10 12 14 14",
  "0 4 16 16 14 16 16 16 16 12 10 6 8 12",
];
function crest(k, rect, face, edge, shade, gem) {
  if ([8, 12, 16, 17, 20].includes(k))
    for (let x of [6, 12]) rect(x, 1, 2, k === 20 ? 4 : 3, edge);
  if ([7, 10, 13].includes(k))
    for (let d of [-1, 1])
      for (let n = 0; n < 4; n++) {
        let x = 9 + d * (5 + n),
          y = (k === 13 ? 5 : 3) + n;
        rect(x, y, 2, 5, edge);
        rect(x, y + 1, 2, 2, gem);
      }
  if ([11, 18].includes(k)) {
    rect(6, 2, 8, 2, edge);
    rect(9, 1, 2, 3, gem);
  }
  if ([9, 15, 19].includes(k))
    for (let d of [-1, 1]) {
      let x = 9 + d * (k === 19 ? 8 : 6);
      rect(x, 6, 3, 7, edge);
      rect(x + 1, 7, 1, 4, shade);
    }
  if (k === 14) {
    rect(6, 2, 8, 1, gem);
    rect(9, 0, 2, 5, gem);
  }
  if (k === 20) {
    rect(8, 0, 4, 3, gem);
    rect(2, 11, 16, 2, shade);
  }
}
function shake(strength = 3) {
  if (!S.shake || S.motion || !$("#board")) return;
  $("#board").animate(
    [0, 1, -1, 0.6, -0.4, 0].map((n, i) => ({
      transform:
        "translate(" +
        n * strength +
        "px," +
        Math.sin((i * Math.PI) / 2) * n * strength +
        "px)",
    })),
    230,
  );
}
function fusionScene(a, b, j) {
  const dest = $("#c" + j),
    newPiece = fuse(a, b);
  if (!dest || !newPiece || S.motion || !S.animation) return;
  const board = $("#board"),
    fx = document.createElement("div");
  fx.className = "fusionFX";
  fx.setAttribute("aria-hidden", "true");
  fx.innerHTML =
    pic(a) +
    pic(b) +
    pic(newPiece) +
    "<strong>" +
    names[abs(newPiece)] +
    "</strong>";
  board.append(fx);
  let ms = Math.min(1250, Math.max(600, S.animation * 5));
  for (let i = 0; i < 2; i++)
    fx.children[i].animate(
      [
        { transform: "translateX(" + (i ? 140 : -140) + "%)" },
        { transform: "translateX(0) scale(.6)", opacity: 1 },
        { opacity: 0 },
      ],
      { duration: ms * 0.5, fill: "forwards" },
    );
  fx.children[2].animate(
    [
      { opacity: 0, transform: "scale(.2)" },
      { opacity: 1, transform: "scale(1.35)", filter: "brightness(3)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { delay: ms * 0.4, duration: ms * 0.35, fill: "both" },
  );
  fx.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.14 },
      { opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ],
    ms,
  ).onfinish = () => fx.remove();
  setTimeout(() => {
    if (fx.isConnected) {
      tone(990);
      shake();
    }
  }, ms * 0.44);
}
function finale(w, why) {
  let result = w === 0 ? 0 : w === side ? 1 : -1;
  if (type === 1 || type === 2 || type === 3) result = w ? 1 : 0;
  fanfare(result);
  if (why !== "Checkmate" || S.motion || !S.animation) return;
  let board = $("#board"),
    king = $("#c" + g.b.indexOf(-6 * w) + " img");
  king?.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(-12deg)" },
      { transform: "rotate(80deg)", opacity: 0.4 },
    ],
    { duration: 850, fill: "forwards" },
  );
  shake(5);
  let fx = document.createElement("div");
  fx.className = "fusionFX";
  fx.innerHTML =
    pic(w * 6) + "<strong>CHECKMATE · " + color(w) + " wins</strong>";
  board.append(fx);
  fx.animate(
    [
      { opacity: 0, transform: "scale(.75)" },
      { opacity: 1, transform: "scale(1.04)", offset: 0.32 },
      { opacity: 1, transform: "scale(1)", offset: 0.82 },
      { opacity: 0 },
    ],
    1900,
  ).onfinish = () => fx.remove();
}
const tunes = [
  [196, 0, 7, 12, 10, 3, 7, 14, 12],
  [220, 0, 4, 7, 11, 12, 7, 4, 2],
  [165, 0, 7, 3, 10, 5, 12, 7, 15],
  [247, 0, 7, 12, 14, 16, 14, 12, 7],
  [185, 0, 3, 10, 7, 12, 15, 14, 5],
  [196, 0, 12, 7, 0, 3, 10, 5, 7],
  [147, 0, 0, 7, 3, 5, 7, 10, 7],
  [196, 0, 7, 12, 11, 3, 7, 10, 2],
];
let refrain = 0,
  beatAt = 0;
function fanfare(result) {
  const line =
    result === 1
      ? [392, 494, 587, 784, 988, 1175, 1568]
      : result < 0
        ? [392, 370, 330, 294, 247, 196, 147]
        : [294, 370, 440, 587];
  const stamp = (refrain = Date.now() + 1800);
  line.forEach((f, i) =>
    setTimeout(() => {
      if (refrain === stamp && !document.hidden) {
        tone(f, S.effects, 0.56);
        tone(f / 2, S.effects * 0.4, 0.75);
      }
    }, i * 148),
  );
}
function musicTick() {
  if (!S.music || document.hidden || Date.now() < Math.max(beatAt, refrain))
    return;
  let track = td ? 6 : ["prep", "reveal", "play"].includes(phase) ? mode : 7;
  let [base, ...melody] = tunes[track],
    step = beat++ % 16;
  beatAt = Date.now() + [270, 345, 225, 400, 295, 155, 200, 340][track];
  let root = base * 2 ** ([0, -5, -2, -7][Math.floor(step / 4)] / 12);
  if (step % 4 === 0) {
    tone(root / 2, S.tune * 0.75, 1.35);
    tone(root * 1.5, S.tune * 0.32, 1.2);
  }
  tone(root * 2 ** (melody[step % 8] / 12), S.tune, 0.55);
  if (step % 2 === 1) tone(root * 2, S.tune * 0.24, 0.22);
}
function weather(box, t, r) {
  const scene = td ? 6 : ["play", "prep", "reveal"].includes(phase) ? mode : 7;
  let tint = [
    "#59145422",
    "#154e8370",
    "#b126223d",
    "#21634c77",
    "#54238555",
    "#19134c99",
    "#78341155",
    "#12132500",
  ][scene];
  box(0, 0, 480, 270, tint);
  if (scene === 1 || scene === 5)
    for (let i = 0; i < 65; i++)
      box(
        (r(480) + t * 10) % 480,
        (r(270) + t * (scene === 5 ? 88 : 16)) % 270,
        1,
        scene === 5 ? 8 : 2,
        "#bcefff99",
      );
  else if (scene === 3 || scene === 4)
    for (let i = 0; i < 30; i++)
      box(
        (r(480) + t * 6) % 480,
        r(220) + Math.sin(i + t) * 10,
        3,
        2,
        "#d0ff96",
      );
  else
    for (let i = 0; i < 48; i++)
      box(
        r(480) + Math.cos(t + i) * 5,
        270 - ((r(130) + t * 14) % 140),
        1,
        2,
        "#ffc77b",
      );
  for (let i = 0; i < 3; i++) {
    let x = (t * 9 + 60 + i * 11) % 490,
      y = 61 + Math.sin(t + i) * 3 + i * 5;
    box(x, y, 2, 1, "#261e46");
    for (let d of [-1, 1])
      box(x + d * 2, y + Math.sin(t * 5 + i) * 2, 2, 1, "#261e46");
  }
}
