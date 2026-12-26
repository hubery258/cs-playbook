import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".work", { recursive: true });
const url = process.argv[2] || "http://localhost:4317/cs-playbook/";
const b = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
try {
  const ctx = await b.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  const A = (a) => p.locator('[data-a="' + a + '"]').first();
  const go = async (a) => {
    await A(a).click();
  };
  const shot = async (name) => {
    await p.waitForTimeout(150);
    await p.screenshot({ path: ".work/" + name + ".png" });
  };
  await p.goto(url);
  await p.waitForSelector(".cache.ok", { timeout: 45000 });
  await shot("mobile");
  await go("map:M01");
  await go("count:3");
  await go("side:T");
  await go("quick");
  await p.fill("#code", "11");
  assert.equal(await p.locator("#quicklist .tcard").count(), 1);
  await p.press("#code", "Enter");
  await go("role:2");
  assert.equal(await p.locator("#sheet details").count(), 2);
  await shot("personal");
  const link = p.url();
  assert(link.endsWith("M01P3NO11/2"));
  await go("photo:stand");
  await go("zoom");
  await p.locator("#zoom .figure").click();
  await go("unzoom");
  await go("photo:effect");
  await go("photo:aim");
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector(".personal");
  await p.waitForSelector(".cache.ok");
  assert(
    await p
      .locator(".personal img")
      .first()
      .evaluate((e) => e.naturalWidth > 0),
  );
  console.log("offline OK", link);
  await p.goto(url + "#home");
  await p.waitForSelector(".picked");
  await go("star:M01U001");
  await go("mode:收藏");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await go("open:M01U001");
  await p.locator("#sheet .gallery").waitFor();
  await go("close");
  await p.waitForSelector("#sheet", { state: "hidden" });
  await go("reset");
  await go("mode:推荐");
  await ctx.setOffline(false);
  await p.fill("#search", "311");
  await p.locator('[data-a="open:M01P3NO11"]').waitFor();
  await p.fill("#search", "03");
  assert.equal(await p.locator("main .tcard").count(), 2);
  await p.fill("#search", "窗口烟");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await p.fill("#search", "");
  await p.goto(url + "#utility");
  await go("kind:烟");
  await go("advanced");
  await p.selectOption("[data-k=from]", "匪家");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await go("clear");
  await p.goto(url + "#tactics");
  await p.selectOption("[data-k=count]", "4");
  assert.equal(await p.locator("main .tcard").count(), 9);
  await go("exact");
  assert.equal(await p.locator("main .tcard").count(), 2);
  await p.selectOption("[data-k=map]", "M02");
  await p.fill("#search", "m01p3no11");
  assert.equal(await p.locator("main .tcard").count(), 1);
  await p.goto(url + "#home");
  await go("reset");
  for (const width of [320, 390, 768, 960, 1440]) {
    await p.setViewportSize({ width, height: width > 900 ? 950 : 844 });
    for (const id of [
      "home",
      "maps",
      "spots",
      "guide",
      "review",
      "utility",
      "tactics",
      "more",
      "saved",
    ]) {
      await p.goto(url + "#" + id);
      await p.waitForFunction(
        (id) =>
          !!document.querySelector('a.active[href="#' + id + '"]') ||
          (id === "more" && !!document.querySelector(".menu")),
        id,
      );
      if (width === 390 || width === 1440) await shot(id + width);
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      if (overflow > 0)
        errors.push(id + " " + width + " overflow by " + overflow);
    }
  }
  console.log("tested routes and viewports");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
