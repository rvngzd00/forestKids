import { webkit, firefox } from "playwright";
import assert from "node:assert/strict";
for (const engine of [webkit, firefox]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (err) => errors.push(String(err)));
    p.setDefaultTimeout(7500);
    await p.goto(process.env.BASE || "http://localhost:4173");
    await p.locator(".actions button").tap();
    await p.locator(".calendar button").last().tap();
    await p.locator("dialog .primary").tap();
    assert.match(
      await p.locator("dialog .primary").getAttribute("href"),
      /^mailto:/,
    );
    await p.locator(".close").tap();
    await p.locator(".actions a").tap();
    await p.locator(".zones button").last().tap();
    await p.waitForTimeout(1700);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    await p
      .locator("#telpa")
      .screenshot({ path: "qa/" + engine.name() + ".jpg" });
    console.log(engine.name(), await p.locator(".control").innerText(), errors);
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
}
