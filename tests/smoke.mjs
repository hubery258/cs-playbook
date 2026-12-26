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
  assert.equal(await p.locator("main .ucard").count(), 4);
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
  await p.goto(url + "#utility/M02U004");
  await check("d2-94-81");
  await go("sibling:M02U005");
  await check("d2-105-92");
  await go("photo:stand");
  await check("d2-76-52");
  await ctx.setOffline(true);
  await p.reload();
  await check("d2-105-92");
  await go("photo:stand");
  await check("d2-76-52");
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
  await p.goto(url + "#utility/M01U027");
  await check("extra-115-22");
  await go("step:0");
  await check("extra-83");
  await p.goto(url + "#utility/M01U016");
  await check("round-35-83");
  assert.match(await gallery.innerText(), /别松蹲/);
  await p.goto(url + "#tactics/M01P5NO01/1");
  await p.waitForSelector(".personal .gallery");
  const gear = p.locator(".personal .gallery");
  assert.deepEqual(
    await gear.evaluateAll((els) => els.map((el) => el.dataset.id)),
    ["M01U021", "M01U022", "M01U017", "M01U019"],
  );
  assert.match(await p.locator(".personal").innerText(), /加配 · A1 突破闪 ×2/);
  await p.locator(".personal summary").nth(1).click();
  await gear.nth(1).locator('[data-a="step:1"]').click();
  assert.match(await gear.nth(1).innerText(), /下一条细横线齐平/);
  assert.match(
    await gear.nth(1).locator(".figure img").first().getAttribute("src"),
    /round-275-27.webp/,
  );
  await go("role:0");
  assert.match(await p.locator("#roles").innerText(), /等满 6 秒/);
  await p.locator("#roles details summary").last().click();
  await p.locator("#roles details[open] .expand").click();
  await p.waitForFunction(
    () => document.querySelector("#zoom img.annotation")?.naturalWidth > 0,
  );
  await go("unzoom");
  await p.goto(url + "#utility/M01U017");
  await p.waitForSelector('#sheet [data-a="open:M01P5NO01"]');
  console.log("Offline Mirage gallery and shared lineup navigation OK");
  await p.goto(url + "#maps/M03");
  await p.waitForSelector(".radar.inferno");
  assert.equal(await p.locator(".map-switch a").count(), 6);
  await go("loc:香蕉道");
  assert.match(await p.locator(".mapview h2").innerText(), /Banana/);
  for (const id of ["M04", "M05", "M06"]) {
    await p.click(`.map-switch a[href="#maps/${id}"]`);
    await p.waitForSelector(`.map-switch a[aria-current][href="#maps/${id}"]`);
    await p.locator(".radar img").evaluate((img) => img.decode());
  }
  await go("floor:lower");
  await p.waitForSelector(".radar.lower");
  await p.reload();
  await p.waitForSelector(".radar.lower");
  await go("loc:管道");
  assert.match(await p.locator(".mapview h2").innerText(), /Vents/);
  await go("floor:radar");
  await p.waitForSelector(".radar.nuke:not(.lower)");
  await p.fill("#search", "核子管道");
  await go("point:M06:管道");
  await p.waitForSelector(".radar.lower");
  assert.match(await p.locator(".mapview h2").innerText(), /管道/);
  console.log("Offline callouts, layer switch and search OK");
  await ctx.setOffline(false);
  await p.goto(url + "#home");
  await go("reset");
  await go("quick");
  await p.fill("#code", "501");
  await p.press("#code", "Enter");
  await p.waitForSelector("#roles .roleline");
  assert.equal(await p.locator("#roles .roleline").count(), 5);
  assert(p.url().endsWith("/M01P5NO01"));
  assert.match(await p.locator("#sheet h2").innerText(), /绿龙/);
  await p.goto(url + "#utility");
  await p.waitForSelector(".ucard");
  await go("kind:烟");
  await go("advanced");
  await p.selectOption("[data-k=from]", "A大");
  assert.equal(await p.locator("main .ucard").count(), 1);
  await go("clear");
  await p.fill("#search", "VIP 烟");
  assert.equal(await p.locator("main .ucard").count(), 2);
  assert.equal(await A("open:M01U025").count(), 1);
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
  assert.equal(await p.locator("main .tcard").count(), 0);
  await p.selectOption("[data-k=count]", "5");
  await go("exact");
  assert.equal(await p.locator("main .tcard").count(), 1);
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
