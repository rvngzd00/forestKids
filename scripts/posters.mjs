import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 1440, height: 940 },
  deviceScaleFactor: 1.5,
});
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (["warning", "error"].includes(m.type()))
    console.log(m.text().slice(0, 400));
});
await p.goto("http://localhost:4173/");
await p.locator("#telpa").scrollIntoViewIfNeeded();
await p.waitForSelector(".control .round");
await p.waitForTimeout(1100);
for (let i = 0; i < 3; i++) {
  await p.locator(".zones button").nth(i).click();
  await p.waitForTimeout(1100);

  const img = await p.locator(".track").screenshot();
  await sharp(img)
    .webp({ quality: 90 })
    .toFile("public/room" + i + ".webp");
}
await b.close();
