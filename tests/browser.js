import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
const base = process.env.SITE || pathToFileURL("Workbench.html").href;
const errors = [];
try {
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6000);
    const click = (s) => page.click(s),
      text = (s) => page.innerText(s);
    async function capture(name) {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
      if (!process.env.SITE && width !== 320)
        await page.screenshot({
          path: `screenshots/${name}-${width}.png`,
          fullPage: true,
        });
      console.log(width, name);
    }
    async function download() {
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        click("#export"),
      ]);
      return readFile(await file.path(), "utf8");
    }
    if (process.env.LIVE) {
      await page.goto(base + "#relay");
      await page.fill("#job", "run-1");
      await click("#put");
      await click("#race");
      await page.waitForSelector("[data-id]");
      assert.match(await text("#status"), /idle/);
      await click("text=Fail");
      await page.waitForTimeout(2200);
      await click("#race");
      await click("text=Ack");
      await page.waitForSelector("#board :text('Complete')");
      assert.match(await text("#board"), /Complete/);
      break;
    }
    await page.goto(base);
    await page.waitForSelector("#preview");
    await capture("home");
    await page.locator("#span0").press("Enter");
    assert.match(await text("#detail"), /50 ms self/);
    for (const name of ["tracegarden", "tallyline", "relay"]) {
      await page.goto(base + "#" + name);
      await page.reload();
      await page.waitForSelector("h1");
      await capture(name);
      if (name === "tracegarden") {
        await page.selectOption("#zoom", "4");
        assert(
          await page.evaluate(
            () => document.querySelector("#chart").scrollWidth > innerWidth,
          ),
        );
        await click("#fault");
        assert.match(await text("#detail"), /Read timeout/);
        await click("#slow");
        assert.match(await text("#detail"), /120 ms self/);
        assert.match(await download(), /serialize/);
      } else if (name === "tallyline") {
        await click("text=Verified");
        assert.match(await text("#feedback"), /note/);
        await page.fill("#note", "Confirmed duplicate");
        await click("text=Verified");
        assert.match(await download(), /Verified,Confirmed duplicate/);
        await page.selectOption("#filter", "Pending");
        assert.doesNotMatch(await text("#list"), /INV-206/);
      } else {
        await click("#race");
        assert.match(await text("#status"), /archive.*digest/);
        await page.locator("button", { hasText: "Fail" }).last().click();
        assert.match(await text("#events"), /digest → ready/);
        await click("#refresh");
        await click("#race");
        assert.match(await text("#board"), /Dead letter · 3/);
        await click("text=Ack");
      await page.waitForSelector("#board :text('Complete')");
        assert.match(await text("#events"), /→ done/);
      }
      await click("summary");
      const area = page.locator("textarea").first(),
        original = await area.inputValue();
      await area.fill("");
      await click("#run");
      assert(await text(name === "relay" ? "pre" : "#error"));
      assert(
        !(await page.locator("#export").isVisible()) ||
          (await page.isDisabled("#export")),
      );
      await area.fill(original);
      await click("#run");
      assert.equal(await text("#error"), "");
      if (name === "relay") assert.match(await download(), /Expired/);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
