const assert = require("node:assert/strict");
const fs = require("node:fs");
const {chromium} = require("playwright");

// Catalog fixture from the article tree; this also detects new articles without a reading route.
async function check(origin) {
  const {routes, stops} = await import("../src/pages/explore/curriculum.js");
  const ids = fs.readdirSync("wiki").filter(id => fs.existsSync("wiki/" + id + "/index.md"));
  const placed = Object.values(stops).flatMap(s => [...s.core, ...s.cases].map(a => a.id));
  assert.deepEqual(placed.sort(), ids.sort());
  assert.deepEqual(routes.flatMap(r => r.stops).sort(), Object.keys(stops).filter(k => k !== "start").sort());
  for (const [key, stop] of Object.entries(stops)) {
    assert.ok(stop.core.length && stop.next.length, key);
    for (const item of [...stop.core, ...stop.cases]) assert.ok(item.prompt[0] && item.prompt[1], item.id);
    for (const turn of stop.next) assert.ok(stops[turn.to] && turn.reason[0] && turn.reason[1], key);
  }
  for (const route of routes) {
    let current = "start";
    for (const key of route.stops) {
      assert.ok(stops[current].next.some(e => e.to === key), current + " → " + key);
      current = key;
    }
  }
  const rows = ids.map(id => {
    const getTitle = name => fs.readFileSync("wiki/" + id + "/" + name, "utf8").match(/^# (.+)$/m)[1];
    return {id, type:"information", title_zh:getTitle("index.md"), title_en:getTitle("index.en.md")};
  });
  const browser = await chromium.launch({args:["--no-sandbox"],executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:830}});
    await page.route("**/api/resources", r => r.fulfill({json:{resources:rows}}));
    await page.route("**/api/comments*", r => r.fulfill({json:{comments:[]}}));
    await page.goto(origin + "?page=wiki&lang=zh");
    await page.getByRole("link", {name:"探索地图", exact:true}).click();
    await page.getByRole("heading", {name:"探索地图",exact:true}).waitFor();
    await page.locator(".atlasBegin").click();
    const footer = page.locator(".atlasContinue");
    await footer.getByRole("link", {name:/接着读/}).click();
    assert.ok(page.url().includes(stops.start.core[1].id));
    await footer.getByRole("link", {name:/连续的流/}).click();
    assert.ok(page.url().includes("stop=rates"));
    await page.locator(".atlasChoices a[data-stop=buffers]").click();
    await page.locator(".atlasChoices a[data-stop=reuse]").click();
    await page.getByRole("heading", {name:stops.reuse.question[0], exact:true}).waitFor();
    await page.goBack();
    await page.getByRole("heading", {name:stops.buffers.question[0], exact:true}).waitFor();
    await page.setViewportSize({width:390,height:820});
    await page.locator("#language").click();
    await page.getByRole("heading", {name:stops.buffers.question[1], exact:true}).waitFor();
    await page.reload();
    await page.locator(".atlasCases summary").click();
    await page.locator(".atlasCases a").first().click();
    await page.locator(".wikiMapLink").click();
    assert.ok(page.url().includes("stop=buffers"));
    await page.locator(".atlasCases[open] .atlasHere").waitFor();
    await page.locator(".atlasStation[data-stop=neural]").focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.id === "reading-stop");
    assert.ok(await page.locator(".atlas").evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.goto(origin + "?page=explore&stop=unknown&lang=en");
    await page.getByRole("heading", {name:stops.start.question[1], exact:true}).waitFor();
  } finally { await browser.close(); }
}
check(process.argv[2]).catch(e => { console.error(e);process.exitCode=1; });
