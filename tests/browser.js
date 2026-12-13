import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    page.setDefaultTimeout(3500);
    await page.goto(pathToFileURL("Workbench.html").href);
    const capture = async (name) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: "screenshots/" + name + "-" + width + ".png",
        fullPage: true,
      });
    };
    await capture("home");
    for (const [name, count] of [
      ["tracegarden", 7],
      ["tallyline", 6],
      ["relay", 6],
    ]) {
      await page.click('a[href="#' + name + '"]');
      await page.waitForSelector("#results > *");
      assert.match(
        await page.innerText("#count"),
        new RegExp("of " + count + " rows"),
      );
      if (name === "tracegarden") {
        await page.locator(".line").first().click();
        assert.match(await page.innerText("#detail"), /self 50 ms/);
      }
      await capture(name);
      await page.selectOption("select", { index: 1 });
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.click("#export"),
      ]);
      assert.equal(await download.failure(), null);
      await page.click("summary");
      const input = page.locator("textarea").first(),
        original = await input.inputValue();
      await input.fill("invalid");
      await page.click("#run");
      assert(await page.innerText("strong"));
      assert(await page.isDisabled("#export"));
      await input.fill(original);
      await page.click("#run");
      assert.equal(await page.innerText("strong"), "");
      await page.click("main a");
      console.log(width, name, "ok");
    }
    await page.close();
  }
} finally {
  await browser?.close();
}
