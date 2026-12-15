const fs = require("fs"),
  read = (f) => fs.readFileSync(f, "utf8"),
  b64 = (f) => fs.readFileSync(f).toString("base64"),
  write = fs.writeFileSync;
fs.mkdirSync("dist", { recursive: true });
const sf = "node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232.",
  font = "node_modules/@fontsource/pixelify-sans/";
let notices =
  "Stockfish.js 17.1 lite single, Chess.com and Stockfish authors. Unmodified worker and WASM. Source and build files https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f\n" +
  read("node_modules/stockfish/AUTHORS") +
  read("node_modules/stockfish/Copying.txt") +
  "\nPixelify Sans\n" +
  read(font + "LICENSE") +
  "\nOptional signaling server uses ws\n" +
  read("node_modules/ws/LICENSE");
for (const dep of [
  "peerjs",
  "@msgpack/msgpack",
  "peerjs-js-binarypack",
  "sdp",
  "webrtc-adapter",
  "eventemitter3",
]) {
  let f = "node_modules/" + dep + "/LICENSE";
  notices += "\n" + dep + "\n" + read(fs.existsSync(f) ? f : f + ".md");
}
write("THIRD-PARTY.txt", notices);
let data =
  'const fishJS="' +
  b64(sf + "js") +
  '",fishWasm="' +
  b64(sf + "wasm") +
  '",notices=' +
  JSON.stringify(notices) +
  ',engine="' +
  Buffer.from(
    read("rules.js") + "\nonmessage=e=>postMessage(search(...e.data))",
  ).toString("base64") +
  '";\n';
let code =
  read("node_modules/peerjs/dist/peerjs.min.js").split(
    "//# sourceMappingURL",
  )[0] +
  "\n;" +
  require("esbuild").transformSync(read("protocol.ts"), {
    loader: "ts",
    target: "es2020",
  }).code +
  [
    "rules",
    "art",
    "app",
    "profiles",
    "effects",
    "review",
    "multiplayer",
    "rooms",
    "td",
  ]
    .map((f) => read(f + ".js"))
    .join(";\n");
let html = read("index.html").replace(
  "FONT",
  "data:font/woff2;base64," +
    b64(font + "files/pixelify-sans-latin-700-normal.woff2"),
);
write(
  "ultimate-chess.html",
  html.replace("CODE", () => "const standaloneGame=true;" + data + code),
);
write("dist/engine.js", data);
write("dist/game.js", code);
write(
  "dist/index.html",
  html.replace(
    "<script>CODE",
    '<link rel=manifest href="./manifest.webmanifest"><script src="./engine.js"></script><script src="./game.js"></script><script>navigator.serviceWorker?.register("./sw.js")',
  ),
);
let version = require("crypto")
  .createHash("sha256")
  .update(html + code + data)
  .digest("hex")
  .slice(0, 12);
write(
  "dist/sw.js",
  `const v="uc-${version}";self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(['./','./index.html','./engine.js','./game.js','./manifest.webmanifest','./192.png','./512.png'])));self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('uc-')&&k!==v).map(k=>caches.delete(k)))));self.onfetch=e=>e.respondWith(caches.open(v).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))`,
);
write(
  "dist/manifest.webmanifest",
  JSON.stringify({
    name: "Ultimate Chess",
    short_name: "Chess",
    start_url: "./",
    display: "standalone",
    background_color: "#201d39",
    theme_color: "#201d39",
    icons: [192, 512].map((n) => ({
      src: "./" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
    })),
  }),
);
for (let n of [192, 512]) fs.copyFileSync(n + ".png", "dist/" + n + ".png");

fs.copyFileSync("stockfish-source.tar.gz", "dist/stockfish-source.tar.gz");
