// Only signaling is local. Each page uses the bundled PeerJS and real WebRTC.
const { chromium } = require("playwright"),
  { PeerServer } = require("peer"),
  assert = require("node:assert/strict");
async function test() {
  let server = await new Promise((resolve) =>
    PeerServer({ host: "127.0.0.1", port: 9117, path: "/" }, resolve),
  );
  let b = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--no-sandbox"],
  });
  let pages = [await b.newPage(), await b.newPage()];
  try {
    for (let p of pages) {
      p.setDefaultTimeout(15500);
      p.on("pageerror", (e) => console.error(e.message));
      await p.goto("http://127.0.0.1:8000/dist/");
      await p.evaluate(() => {
        const Client = window.Peer;
        window.Peer = class extends Client {
          constructor(id, o) {
            super(id, {
              ...o,
              host: "127.0.0.1",
              port: 9117,
              secure: false,
              path: "/",
            });
          }
        };
        S.stun = "";
        setup(4);
        network();
      });
    }
    let [a, c] = pages;
    async function connect(re = false) {
      if (re) for (let p of pages) await p.evaluate("network(true)");
      await a.getByText("Create room", { exact: true }).click();
      await a.waitForFunction("!$('#invite').hidden");
      let code = await a.evaluate("room");
      assert.equal(code.length, 6);
      await c.fill("#room", code);
      await c.getByText("Join room", { exact: true }).click();
      for (let p of pages)
        await p.waitForFunction('channel?.readyState==="open"');
    }
    await connect();
    for (let p of pages) await p.waitForFunction('phase==="prep"');
    await a.evaluate("tap(57);tap(58);ready()");
    await c.evaluate("ready()");
    for (let p of pages) {
      await p.waitForFunction('phase==="reveal"');
      await p.evaluate("netBegin()");
    }
    await a.waitForFunction('phase==="play"');
    await a.evaluate("tap(52);tap(36)");
    await c.waitForFunction("seq===1");
    await c.evaluate("tap(12);tap(28)");
    await a.waitForFunction("seq===2");
    assert.equal(await a.evaluate("hash()"), await c.evaluate("hash()"));
    console.log("PeerJS room code + WebRTC Fusion match passed");
    await c.evaluate("channel.close()");
    for (let p of pages)
      await p.waitForFunction('channel.readyState==="closed"');
    await connect(true);
    await a.waitForFunction('advice==="Reconnected"');
    await a.evaluate("tap(62);tap(45)");
    await c.waitForFunction("seq===3");
    assert.equal(await a.evaluate("hash()"), await c.evaluate("hash()"));
    console.log("WebRTC reconnect and resumed move passed");
  } catch (e) {
    for (let p of pages)
      console.error(
        await p.evaluate(
          '[phase,document.querySelector("#net")?.textContent,channel?.readyState,broker?.open]',
        ),
      );
    throw e;
  } finally {
    await b.close();
    server.close();
  }
}
test().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
