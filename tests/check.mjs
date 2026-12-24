import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { mail } from "../src/dates.js";
await mkdir("qa", { recursive: true });
const launch = () =>
  chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const browser = await launch();
const errors = new Set();
const url = process.env.BASE || "http://localhost:4173";
async function open(width = 1440, height = 900, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    ...opts,
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(7500);
  p.on("pageerror", (err) => errors.add(String(err)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.add(m.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.add(r.url());
  });
  return p;
}
async function scan(p) {
  const results = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of results.violations)
    errors.add(
      v.id +
        " " +
        v.nodes
          .slice(0, 4)
          .map((n) => n.target + " " + n.failureSummary)
          .join(" "),
    );
}
async function overflow(p) {
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
  );
  assert.equal(
    await p
      .locator("a,button,summary")
      .evaluateAll(
        (nodes) => nodes.filter((n) => !n.querySelector("img,svg")).length,
      ),
    0,
  );
  assert.equal(
    await p.locator('svg[class*="arrow"],svg[class*="chevron"]').count(),
    0,
  );
}
try {
  const p = await open();
  await p.goto(url);
  await p.locator(".actions a").click();
  await p.waitForSelector(".control .round");
  await p.waitForTimeout(500);
  await overflow(p);
  const stage = p.locator(".track");
  for (let i = 0; i < 3; i++) {
    await p.locator(".zones button").nth(i).click();
    await p.waitForTimeout(460);
    assert.equal(
      await p.locator(".zones button").nth(i).getAttribute("aria-pressed"),
      "true",
    );
    const before = await stage.screenshot();
    if (i === 0) {
      await p.locator("#telpa").screenshot({ path: "qa/tour.jpg" });
      const b = await stage.boundingBox();
      await p.mouse.move(b.x + 100, b.y + 80);
      await p.mouse.down();
      await p.mouse.move(b.x + 190, b.y + 80, { steps: 10 });
      await p.mouse.up();
    } else await p.locator(".control button").nth(2).click();
    await p.waitForTimeout(420);
    assert.equal(before.equals(await stage.screenshot()), false);
  }
  console.log("PASS Three WebGL views and drag or zoom");
  await p.locator("summary").first().click();
  assert.equal(await p.locator("details[open]").count(), 1);
  await scan(p);
  await p.locator(".plans button").last().click();
  assert.match(await p.locator(".summary").innerText(), /200/);
  await scan(p);
  await p.keyboard.press("Escape");
  await p.locator(".plans button").first().click();
  assert.match(await p.locator(".summary").innerText(), /170/);
  await p.locator(".calendar button").last().click();
  await p.locator(".days input:enabled").nth(4).check();
  await p.locator(".guest button").last().click();
  await p.locator("dialog .primary").click();
  const href = decodeURIComponent(
    await p.locator("dialog .primary").getAttribute("href"),
  );
  assert.ok(href.startsWith("mailto:" + mail));
  assert.ok(href.includes("Viesu skaits – 11"));
  await p.locator(".edit").click();
  await p.locator(".close").click();
  console.log("PASS FAQ, calendar, prices, guest count and mailto draft");
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    const page = await open(width, 844, { reducedMotion: "reduce" });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    for (const lang of ["lv", "ru", "en"]) {
      await page.locator(".languages>button").click();
      await page.locator('.languages button[lang="' + lang + '"]').click();
      await overflow(page);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      if (width < 1011) {
        await page.locator(".menu").click();
        await page.locator("nav a").first().click();
        assert.equal(await page.locator("nav").isVisible(), false);
      }
      await page.locator(".actions button").click();
      assert.equal(
        await page
          .locator("dialog")
          .evaluate((el) => el.clientWidth >= el.scrollWidth),
        true,
      );
      if (width === 390 && lang === "lv")
        await page.screenshot({ path: "qa/calendar.jpg" });
      await page.locator(".close").click();
    }
    await page.locator("#telpa").scrollIntoViewIfNeeded();
    assert.equal(await page.locator("canvas").count(), 0);
    await page.close();
  }
  console.log("PASS 3 languages at 6 widths, icons, menus, reduced motion");
  const fallback = await open(390, 844);
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(url);
  await fallback.locator(".actions a").click();
  await fallback.locator(".zones button").last().click();
  await fallback.waitForFunction(
    () => document.querySelector(".track img")?.naturalWidth > 100,
  );
  assert.equal(await fallback.locator("canvas").count(), 0);
  console.log("PASS no WebGL fallback");
  console.log("Console, network and accessibility issues:", [...errors]);
  assert.equal(errors.size, 0);
} finally {
  await browser.close();
}
