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
