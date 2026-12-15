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
