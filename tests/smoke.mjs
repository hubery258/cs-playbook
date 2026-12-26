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
  await go("map:M02");
  await go("count:3");
  await go("side:T");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await go("star:M02U001");
  await go("mode:收藏");
  await go("open:M02U001");
  const gallery = p.locator("#sheet .gallery");
  await gallery.waitFor();
  const check = async (name) => {
    await p.waitForFunction((name) => {
      const imgs = [
        ...document.querySelectorAll("#sheet .gallery .figure img"),
      ];
      return (
        imgs.length === 2 &&
        imgs.every(
          (i) => i.naturalWidth > 0 && i.src.includes("/" + name + "."),
        )
      );
    }, name);
  };
  await check("release");
  await go("photo:stand");
  await check("contact");
  await go("step:0");
  await check("approach");
  await go("plain");
  assert.equal(await gallery.locator("img.annotation").count(), 0);
  await go("plain");
  await go("photo:aim");
  await go("step:0");
  await check("anchor");
  const cdp = await ctx.newCDPSession(p);
  const pos = await gallery.locator(".figure").boundingBox();
  for (const [action, x] of [
    ["touchStart", 240],
    ["touchMove", 175],
    ["touchMove", 95],
    ["touchEnd", 0],
  ]) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: action,
      touchPoints: x ? [{ x, y: pos.y + 75 }] : [],
    });
  }
  await check("level");
  await go("zoom");
  await p.locator("#zoom .figure").click();
  assert(await p.locator("#zoom.enlarged").count());
  await go("unzoom");
  await go("photo:effect");
  await check("smoke");
  await go("close");
  await p.waitForSelector("#sheet", { state: "hidden" });
  await go("quick");
  await p.fill("#code", "12");
  await p.press("#code", "Enter");
  await go("role:3");
  await check("release");
  await go("photo:stand");
  await check("contact");
  await ctx.setOffline(true);
  await p.reload();
  await check("release");
  await go("photo:stand");
  await check("contact");
  await p.goto(url + "#utility/M02U001");
  await p.reload();
  await check("release");
  await go("photo:effect");
  await check("smoke");
  console.log("offline OK", p.url());
  await p.goto(url + "#utility/M01U011");
  await check("vip-stop");
  assert.match(await gallery.innerText(), /停稳，松开静步/);
  assert.equal(await p.locator(".neighbors").count(), 0);
  await go("photo:stand");
  await check("door-close");
  await go("step:1");
  await check("door-corner");
  await go("photo:aim");
  await go("step:0");
  await check("vip-start");
  await p.goto(url + "#utility/M01U012");
  await check("top-antenna");
  assert.equal(await p.locator(".neighbors button").count(), 3);
  await go("photo:stand");
  await check("bin-close");
  await go("sibling:M01U013");
  await check("con-aim");
  await go("step:1");
  await check("con-detail");
  await go("sibling:M01U014");
  await check("cat-aim");
  assert.match(await gallery.innerText(), /不按 W/);
  assert(p.url().endsWith("#utility/M01U014"));
  await go("step:1");
  await check("cat-detail");
  await go("sibling:M01U012");
  await check("top-antenna");
  await p.goto(url + "#tactics/M01P2NO07/1");
  await check("vip-stop");
  console.log("Offline Mirage gallery and shared lineup navigation OK");
  await ctx.setOffline(false);
  await p.goto(url + "#home");
  await go("reset");
  await p.goto(url + "#tactics/M01P3NO11/2");
  await p.waitForSelector(".pendingGear");
  assert.equal(await p.locator("#sheet .pendingGear").count(), 2);
  await p.goto(url + "#utility");
  await p.waitForSelector(".ucard");
  await go("kind:烟");
  await go("advanced");
  await p.selectOption("[data-k=from]", "A大");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await go("clear");
  await p.fill("#search", "VIP 烟");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await p.fill("#search", "垃圾桶");
  assert.equal(await p.locator("main .ucard").count(), 3);
  await go("open:M01U012");
  await check("top-antenna");
  await go("sibling:M01U014");
  await check("cat-aim");
  await go("close");
  await p.waitForSelector("#sheet", { state: "hidden" });
  assert.equal(await p.locator("main .ucard").count(), 3);
  await p.fill("#search", "蓝箱");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await p.fill("#search", "");
  await p.goto(url + "#tactics");
  await p.selectOption("[data-k=count]", "4");
  assert.equal(await p.locator("main .tcard").count(), 9);
  await go("exact");
  assert.equal(await p.locator("main .tcard").count(), 2);
  await p.goto(url + "#home");
  await go("reset");
  for (const width of [320, 390, 768, 960, 1440]) {
    await p.setViewportSize({ width, height: width > 900 ? 950 : 844 });
    await p.goto(url + "#utility/M01U013");
    await check("con-aim");
    assert(
      await p
        .locator(".neighbors")
        .evaluate((s) => s.scrollWidth <= s.clientWidth),
    );
    await p.goto(url + "#utility/M02U001");
    await check("release");
    assert(
      await p.locator("#sheet").evaluate((s) => s.scrollWidth <= s.clientWidth),
    );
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
