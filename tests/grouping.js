const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width, height, draw] of [[360, 740, false], [1180, 820, true]]) {
      const page = await browser.newPage({viewport: {width, height}, reducedMotion: "reduce"});
      page.setDefaultTimeout(5000);
      await page.goto(process.env.APP_URL + "?nosplash");
      await page.evaluate(draw => {
        const problem = pool(4, draw ? 4 : 3).find(p => p.id.startsWith("M4-N3-11"));
        startList([problem]);
      }, draw);

      const click = selector => page.locator(selector).click();
      const place = async (value, key) => {
        await click(`.chip[data-v="${value}"]`);
        await click(`[data-s="${key}"]`);
      };
      await click('[data-a="go1"]');
      if (draw) {
        for (let n = 2; n < 10; n++) await click('[data-d="np"][data-v="1"]');
      } else {
        await click('[data-mk="eq"]');
      }
      await place(150, "m:t");
      await place("?", "m:0.0");
      await place(15, "m:0.1");
      await click('[data-a="chkm"]');
      assert.equal(await page.evaluate(() => S.step), 1);
      await place(15, "m:0.0");
      await place("?", "m:0.1");
      await click('[data-a="chkm"]');
      for (const value of [150, "÷", 15]) await click(`.chip[data-v="${value}"]`);
      await click('[data-a="chko"]');
      await click('[data-ck="men"]');
      for (const key of ["1", "0", "ok"]) await click(`[data-k="${key}"]`);
      await page.getByRole("button", {name: "10 trozos"}).click();
      assert.equal(await page.evaluate(() => S.done), true);
      assert.equal(await page.locator(".cell.sh").count(), 10);
      await page.close();
      console.log("Agrupamiento correcto a", width, "px");
    }
  } finally {
    await browser.close();
  }
})();
