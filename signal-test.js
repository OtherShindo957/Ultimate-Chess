const { spawn } = require("node:child_process");
const WebSocket = require("ws");
const assert = require("node:assert/strict");
const port = 20000 + Math.floor(Math.random() * 20000);
const server = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: String(port) },
});
const timeout = setTimeout(() => {
  server.kill();
  process.exit(1);
}, 5000);
setTimeout(() => {
  let connected = 0,
    clients = [0, 1].map(() => new WebSocket("ws://127.0.0.1:" + port));
  for (let [i, client] of clients.entries()) {
    client.on("open", () =>
      client.send(JSON.stringify({ room: "testRoom87" })),
    );
    client.on("message", (bytes) => {
      let s = String(bytes);
      if (s === "ready") {
        if (++connected === 2) clients[0].send("b2ZmZXI=");
      } else if (i === 1) {
        assert.equal(s, "b2ZmZXI=");
        client.send("YW5zd2Vy");
      } else {
        assert.equal(s, "YW5zd2Vy");
        clients.forEach((c) => c.close());
        server.kill();
        clearTimeout(timeout);
        console.log("Signaling relay passed");
      }
    });
  }
}, 500);
