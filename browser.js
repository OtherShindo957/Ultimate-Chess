const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    let p = await b.newPage(),
      q = await b.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      }),
      errors = [];
    for (let page of [p, q]) {
      page.on("console", (m) => console.log(m.text().slice(0, 130)));
      page.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e.message);
      });
      await page.goto(
        process.env.URL || "file://" + __dirname + "/ultimate-chess.html",
      );
      page.setDefaultTimeout(6500);
    }
    let run = (s) => p.evaluate(s),
      click = (s) => p.locator(s).click();
    if (process.env.URL) {
      await p.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await p.context().setOffline(true);
      await p.reload();
      await p.waitForSelector(".hero");
      await p.context().setOffline(false);
      console.log("Offline cache OK");
    }
    await p.screenshot({ path: "/tmp/uc.png" });
    await click(".hero .primary");
    await p.screenshot({ path: "/tmp/arena.png" });
    await click("#c57");
    await click("#c58");
    assert.equal(await run("g.b[58]"), 7);
    await run("ready();battle()");
    await click("#c52");
    await click("#c36");
    await p.waitForFunction("historyLog.length===2");
    await run("start(1,0)");
    await click("#c52");
    await click("#c36");
    await p.waitForFunction("historyLog.length===2");
    assert(await run("sfUsed"));
    console.log("Stockfish OK");
    await run("start(3,1);brush=17;tap(34);travel(false);travel(true)");
    assert.equal(await run("g.b[34]"), 17);
    await run("start(5,1);tap(52);tap(36)");
    assert(await run("g.cool[36]>Date.now()"));
    await run("beginTD(0);deploy(8);wave();for(let i=0;i<1000;i++)tdStep(.04)");
    console.log(await run("[td.hp,td.score,td.live]"));
    assert(await run("td.score>0&&!td.live"));
    for (let l = 0; l < 8; l++) {
      assert(
        await run(
          "beginTD(" +
            l +
            ");td.wave=3;wave();td.left=1;tdStep(.01);td.enemies[0].boss===level%4",
        ),
      );
    }
    await run("home();start(2,0);tap(57);tap(58)");
    assert(await run("g.b[58]===7&&g.f[0]===2"));
    await run(
      "resign();home();start(0,0);tap(57);tap(58);D.presets.push(prepLog);S.mute=true;save()",
    );
    await p.reload();
    assert(await run("S.mute&&D.presets.length>0&&D.history.length>0"));
    await run("start(0,0);loadPreset(0)");
    assert.equal(await run("g.b[58]"), 7);
    await run("puzzle(0);tap(22);tap(14)");
    assert(await run('over.includes("Checkmate")'));
    console.log("Boss, save, Dynamic and lesson checks passed");
    assert(
      await run(
        "beginTD(0);td.buy=2;deploy(8);td.buy=3;deploy(9);unite(8);td.units[9].p===7",
      ),
    );
    let campaignResults = await run(`lands.slice(0,8).map((_,i)=>{
      beginTD(i);td.buy=4;deploy(9);trade(false);
      for(let w=1;w<=8&&!td.end;w++){
        while(td.coins>=55){
          let j=Object.keys(td.units).find(k=>td.units[k].l<5)
          if(j){td.sel=+j;trade(false)}else{let spot=Array.from({length:64},(_,x)=>x).find(x=>!td.path.includes(x)&&!td.units[x]);if(spot===undefined)break;deploy(spot)}
        }
        wave();for(let frame=0;td.live&&!td.end&&frame<2000;frame++)tdStep(.04)
      }
      return [td.wave,td.hp,td.end]
    })`);
    console.log("Campaign", campaignResults);
    assert(campaignResults.every((x) => x[2] === "Victory"));
    await q.locator(".hero .learn").tap();
    let before = await q.evaluate("D.history.length");
    await q.locator("#c52").tap();
    assert.equal(await q.evaluate("sel"), -1);
    for (let square of [57, 58]) {
      assert.equal(await q.evaluate("aim()"), square);
      await q.locator("#c" + square).tap();
    }
    await q.getByText("Make your first move", { exact: true }).tap();
    for (let square of [52, 36]) {
      assert.equal(await q.evaluate("aim()"), square);
      await q.locator("#c" + square).tap();
    }
    await q.waitForFunction("historyLog.length===2");
    await q.evaluate("resign()");
    assert.equal(await q.evaluate("D.history.length"), before);
    await q.evaluate("home()");
    await q.getByText("More games", { exact: false }).tap();
    await q.locator("dialog button").filter({ hasText: "Overdrive" }).tap();
    assert(await q.evaluate("mode===5&&phase==='menu'"));
    await q.evaluate("home()");
    console.log("Guided mobile match and mode picker passed");
    await q.locator(".hero .primary").tap();
    await q.locator("#c57").tap();
    await q.locator("#c58").tap();
    assert.equal(await q.evaluate("g.b[58]"), 7);
    assert(await q.evaluate("document.body.scrollWidth<=innerWidth"));
    for (let page of [p, q])
      await page.evaluate('home();S.stun="";setup(4,0);network()');
    if (process.env.RTC) {
      await run("connect(true)");
      let offer = await run('$("#exchange").value');
      await q.evaluate((x) => connect(false, false, x), offer);
      let answer = await q.evaluate('$("#exchange").value');
      await p.evaluate((x) => applyAnswer(x), answer);
    } else {
      for (let [page, other] of [
        [p, q],
        [q, p],
      ]) {
        await page.exposeFunction("deliver", (data) =>
          other.evaluate((x) => channel.onmessage({ data: x }), data),
        );
        await page.evaluate(() => {
          dialog.close();
          wire({ readyState: "open", send: (m) => deliver(m), close() {} });
        });
      }
      await run("host=true;newMatch()");
    }
    for (let page of [p, q]) await page.waitForFunction('phase==="prep"');
    await run("tap(57);tap(58);ready()");
    await q.evaluate("ready()");
    for (let page of [p, q]) {
      await page.waitForFunction('phase==="reveal"');
      await page.evaluate("netBegin()");
    }
    await p.waitForFunction('phase==="play"');
    await run("tap(52);tap(36)");
    await q.waitForFunction("seq===1");
    await q.evaluate("tap(12);tap(28)");
    await p.waitForFunction("seq===2");
    assert.equal(await run("hash()"), await q.evaluate("hash()"));
    if (!process.env.RTC) {
      await run("receive({request:[1,99,2],seq:2})");
      assert.equal(await run("seq"), 2);
      await q.evaluate("receive({move:[52,36,0],n:1})");
      assert.equal(await q.evaluate("seq"), 2);
      await run("receive({resume:2,hash:hash()})");
      assert.equal(await run("advice"), "Reconnected");
    }
    console.log(
      process.env.RTC ? "WebRTC OK" : "Two-page protocol harness passed",
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
