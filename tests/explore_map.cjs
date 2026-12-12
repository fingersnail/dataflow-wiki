const assert = require("node:assert/strict");
const fs = require("node:fs");
const {chromium} = require("playwright");

async function checkMapLayout(page, index, lang, width) {
  await page.setViewportSize({width, height:840});
  const problems = await index.evaluate(async nav => {
    await document.fonts.ready;
    const errors = [];
    if (document.documentElement.scrollWidth > innerWidth) errors.push("horizontal overflow");
    const nodes = [...nav.querySelectorAll(".atlasNode")];
    const boxes = nodes.map(a => a.getBoundingClientRect());
    for (const [i, a] of nodes.entries()) {
      const box = boxes[i];
      const other = boxes.findIndex((b, j) => j > i &&
        box.left < b.right && b.left < box.right && box.top < b.bottom && b.top < box.bottom);
      if (other !== -1) errors.push(a.id + " overlaps " + nodes[other].id);
      a.scrollIntoView({block:"center", behavior:"instant"});
      const label = a.lastElementChild.getBoundingClientRect();
      const hit = document.elementFromPoint(label.x + label.width/2, label.y + label.height/2);
      if (!a.contains(hit)) errors.push(a.id + " cannot be selected");
    }
    return errors;
  });
  assert.deepEqual(problems.slice(0, 4), [], lang + " at " + width + "px");
}

async function check(origin) {
  const {foundations, routes, stops} = await import("../src/pages/explore/curriculum.js");
  const ids = fs.readdirSync("wiki").filter(id => fs.existsSync("wiki/" + id + "/index.md"));
  assert.deepEqual(Object.values(stops).flatMap(s => [...s.core, ...s.cases]).sort(), ids.sort());
  assert.deepEqual([...foundations, ...routes.flat()].sort(), Object.keys(stops).filter(k => k !== "start").sort());
  for (const route of routes) {
    let previous = "start";
    for (const key of route) {
      assert.ok(stops[previous].next.includes(key));
      previous = key;
    }
  }
  const rows = ids.map(id => {
    const getTitle = name => fs.readFileSync("wiki/" + id + "/" + name, "utf8").match(/^# (.+)$/m)[1];
    return {id, type:"information", title_zh:getTitle("index.md"), title_en:getTitle("index.en.md")};
  });
  const browser = await chromium.launch({args:["--no-sandbox"],executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:840}});
    await page.route("**/api/resources", r => r.fulfill({json:{resources:rows}}));
    await page.route("**/api/comments*", r => r.fulfill({json:{comments:[]}}));
    await page.goto(origin + "?page=wiki&lang=zh");
    await page.getByRole("link",{name:"探索地图",exact:true}).click();
    const index = page.locator(".atlasIndex");
    const sample = stops.buffers.cases[0];
    for (const lang of ["zh","en"]) {
      if (lang === "en") {
        await page.setViewportSize({width:320,height:780});
        await page.locator("#language").click();
      }
      await index.locator("a").first().waitFor();
      const originId = stops.start.core[0];
      const branches = await index.locator(`path[data-source="${originId}"]`).evaluateAll(paths => paths.map(p => p.dataset.target));
      assert.deepEqual(branches.sort(), [...foundations, ...routes.map(r => r[0])].map(key => stops[key].core[0]).sort());
      assert.ok(branches.includes(stops.staticModel.core[0]) && branches.includes(stops.dynamicModel.core[0]));
      const links = await index.locator("a").evaluateAll(els => els.map(a => {
        const url = new URL(a.href);
        return [a.innerText, url.searchParams.get("page"), url.searchParams.get("id"), url.searchParams.get("lang")];
      }));
      assert.deepEqual(links.sort(),rows.map(r => [r["title_"+lang],"wiki",r.id,lang]).sort());
      assert.deepEqual((await page.locator("main").innerText()).split(/\n+/).map(t=>t.trim()).filter(Boolean).sort(),
        [lang==="en"?"Explore map":"探索地图",...rows.map(r=>r["title_"+lang])].sort());
      const viewport = page.viewportSize();
      for (const width of [1440, 768, 390, 320]) await checkMapLayout(page, index, lang, width);
      await page.setViewportSize(viewport);
      const node = index.locator('[data-article="'+sample+'"]');
      await node.focus(); await page.keyboard.press("Enter");
      await page.locator(".reader h1").waitFor();
      assert.equal(new URL(page.url()).searchParams.get("id"),sample);
      const book = page.getByRole("link",{name:lang === "en" ? "Wiki contents" : "Wiki 目录",exact:true});
      const map = page.getByRole("link",{name:lang === "en" ? "Explore map" : "探索地图",exact:true});
      await book.click();
      await page.locator(".boardGroups").waitFor();
      assert.equal(await book.getAttribute("aria-current"),"page");
      assert.equal(new URL(page.url()).searchParams.get("lang"),lang);
      assert.equal(new URL(page.url()).searchParams.has("id"),false);
      assert.equal(await map.innerText(),"");
      await map.click();
      await index.waitFor();
      await book.focus();
      await page.keyboard.press("Enter");
      await page.locator(".boardGroups").waitFor();
      await map.click();
      await node.waitFor({state:"attached"});
    }
    await page.goto(origin+"?page=explore&lang=en&stop=reuse#reading-stop");
    const firstReuse = stops.reuse.core[0];
    await page.waitForFunction(id=>location.hash==="#node-"+id,firstReuse);
    await index.locator('[aria-current="location"]').click();
    await page.locator(".reader h1").waitFor();
    await page.locator(".wikiMapLink").click();
    assert.equal(new URL(page.url()).hash,"#node-"+firstReuse);
    await index.locator('[aria-current="location"]').waitFor();
  } finally { await browser.close(); }
}
check(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
