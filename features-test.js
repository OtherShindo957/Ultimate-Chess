const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  let browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("file://" + __dirname + "/ultimate-chess.html");
    const run = (s) => p.evaluate(s);
    await run("accounts()");
    await p.fill("#loginName", "Player_2");
    await p.fill("#loginPassword", "trial-only-input");
    await p.locator("button[value=create]").click();
    await p.waitForFunction('identity==="Player_2"');
    assert(
      await run('!JSON.stringify(localStorage).includes("trial-only-input")'),
    );
    await run('D.xp=160;D.banner="Grove";save();profile()');
    assert(
      await run(
        'document.querySelector("dialog .flag").innerText.includes("Level 2")',
      ),
    );
    await run('switchProfile("");accounts()');
    assert.equal(await run("D.xp"), 0);
    await p.fill("#loginName", "player_2");
    await p.fill("#loginPassword", "wrong-password");
    await run("authenticate(false)");
    assert.equal(await run("identity"), "");
    await p.fill("#loginPassword", "trial-only-input");
    await run("authenticate(false)");
    assert.equal(await run("D.banner"), "Grove");
    await run(
      "start(1,1);tap(53);tap(45);tap(12);tap(28);tap(54);tap(38);tap(3);tap(39)",
    );
    assert(
      await run(
        'over.includes("Checkmate")&&timeline.length===4&&!!$(".fusionFX")',
      ),
    );
    await p.getByText("No thanks", { exact: true }).click();
    assert(await run('!analyst&&!$("#askReview")'));
    await run("review()");
    await p.waitForFunction("reports.length===4");
    assert.equal(await run("reports[3].label"), "Checkmate");
    assert(await run("reports[2].loss>=3.5"));
    await run("stepReview(1)");
    await p.screenshot({ path: "/tmp/review.png" });
    await run("home();quick();tap(57);tap(58)");
    assert(await run('!!$(".fusionFX")&&g.b[58]===7'));
    assert(
      await run(
        "new Set(Array.from({length:14},(_,i)=>sprite(i+7))).size===14",
      ),
    );
    await run("home();S.motion=true;quick();tap(57);tap(58)");
    assert(await run('!$(".fusionFX")'));
    await p.goto("file://" + __dirname + "/ultimate-chess.html#join=ABC123");
    await p.reload();
    assert.equal(await p.inputValue("#room"), "ABC123");
    assert.deepEqual(errors, []);
    console.log(
      "Account, saved banner, checkmate, optional review, animations, reduced motion and invite passed",
    );
  } finally {
    await browser.close();
  }
})();
