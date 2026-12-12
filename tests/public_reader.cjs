const assert = require("node:assert/strict");
const {chromium} = require("playwright");

const origin = process.argv[2];
const rid = "information_001122334455", repoId = "repo_001122334455";
const record = {id:rid,type:"information",title_zh:"算术图",title_en:"Arithmetic graph",summary_zh:"输入就绪",summary_en:"Input readiness",
  section:"机制",section_en:"Mechanisms",aliases:["DFG"],links:[],related:[repoId]};
const repo = {id:repoId,type:"repo",title_zh:"源码",title_en:"Source code",summary_zh:"共享代码",summary_en:"Shared code",
  aliases:["DFG"],links:[{label:"GitHub",url:"https://github.com/llvm/circt"}],related:[rid]};
function markdown(en) {
  return ["---","version:","  number: 2","---","# "+(en?record.title_en:record.title_zh),
    en?"Arrival enables addition.":"到达触发加法。","",
    "## "+(en?"Input rules":"输入规则"), "", "#### State {#state}", "",
    "## "+(en?"Input rules":"输入规则"), "",
    "$a+b$","","![diagram](@asset/arithmetic-flow/graph.json)","",
    "![again](@asset/arithmetic-flow/graph.json)","","![comparison](@asset/execution-order/compare.js)","",
    "[addition](@asset/addition-firing/states."+ (en?"en":"zh") +".html)","",
    "![missing](@asset/missing/image.png)","","![video](@asset/test/clip.webm)","","![gif](@asset/test/still.gif)"].join("\n");
}
async function check() {
  const browser = await chromium.launch({args:["--no-sandbox"],executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({reducedMotion:"reduce"});
    page.setDefaultTimeout(6500);
    const errors = [], posts = [], comments = [];
    page.on("pageerror", e => { errors.push(e.message); console.error(e.stack); });
    await page.route("**/api/resources",route => route.fulfill({json:{resources:[record,repo]}}));
    await page.route("**/wiki/"+rid+"/*.md",route => route.fulfill({contentType:"text/markdown",body:markdown(route.request().url().includes(".en."))}));
    await page.route("**/api/comments*",route => {
      if (route.request().method() === "GET") return route.fulfill({json:{comments}});
      const data = route.request().postDataJSON();
      const status = ["pending","published"][posts.length]; posts.push(data);
      if (status === "published") comments.push({...data,id:1,created_at:"2026-12-11T10:00:00Z"});
      return route.fulfill({json:{status},status:201});
    });
    const gif = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7","base64");
    await page.route("**/assets/test/still.gif",route => route.fulfill({contentType:"image/gif",body:gif}));
    // Supply an optional seekable video fixture without shipping a binary in the test suite.
    if (process.env.TEST_WEBM) {
      await page.route("**/assets/test/clip.webm",route => route.fulfill({contentType:"video/webm",path:process.env.TEST_WEBM}));
    }
    // The homepage diagram is available even while the Portal navigation loads.
    let resumePortal;
    const download = new Promise(resolve => { resumePortal = resolve; });
    await page.route("**/portal_ui_primitives.js", async route => {
      await download;
      await route.continue();
    }, {times:1});
    const comparison = page.locator(".executionComparison");
    try {
      await page.goto(origin,{waitUntil:"commit"});
      await page.locator("main h1").waitFor();
      await comparison.locator("img").evaluate(img => img.decode());
      assert.equal(await comparison.locator("button").count(),0);
      assert.match(await comparison.locator(".executionSnapshot").innerText(),/等待 ADD/);
    } finally {
      resumePortal();
    }
    await page.locator(".portalCommandLauncher").waitFor();
    await page.locator("#language").click();
    assert.match(await comparison.locator(".executionSnapshot").innerText(),/waiting for ADD/);
    const rendered = comparison.locator("img");
    assert.match(await rendered.evaluate(img=>img.currentSrc), /#still$/);
    const stillBefore = await rendered.screenshot();
    await page.waitForTimeout(320);
    assert.ok(stillBefore.equals(await rendered.screenshot()), "Reduced-motion illustration should stay still");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.waitForFunction(()=>!document.querySelector(".executionComparison img").currentSrc.endsWith("#still"));
    assert.equal(await comparison.locator(".executionSnapshot").isVisible(),false);
    const imageUrl = await rendered.getAttribute("src");
    await page.emulateMedia({reducedMotion:"reduce"});
    const drawing = await browser.newPage({reducedMotion:"no-preference"});
    await drawing.goto(imageUrl);
    // Sample the very same SVG timeline that the page displays.
    const sample = async fraction => drawing.evaluate(f => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = animation.effect.getTiming().duration * f;
      }
      function position(selector) {
        return new DOMMatrixReadOnly(getComputedStyle(document.querySelector(selector)).transform);
      }
      const opacity = selector => Number(getComputedStyle(document.querySelector(selector)).opacity);
      return {a:position(".left .a").e,b:position(".left .b").e,addY:position(".command").f,
        waiting:opacity(".right .pending-value"),dataSum:opacity(".left .sum"),controlSum:opacity(".right .written-value"),
        dataX:position(".left .sum").e, readoutX:document.querySelector(".written-value").getBoundingClientRect().x};
    },fraction);
    const early = await sample(.14), waiting = await sample(.22), arrived = await sample(.54);
    assert.ok(early.a > early.b && early.a < waiting.a);
    assert.ok(waiting.a > waiting.b && arrived.a === arrived.b);
    assert.ok(arrived.dataSum === 1 && arrived.waiting === 1 && arrived.controlSum === 0);
    const entering = await sample(.66), issuing = await sample(.72), done = await sample(.94);
    assert.ok(entering.addY > arrived.addY && issuing.addY > entering.addY && issuing.controlSum === 1 && issuing.waiting === 0);
    assert.ok(entering.dataX > arrived.dataX && done.controlSum === 1 && done.readoutX === arrived.readoutX);
    const moving = await drawing.locator(".right").evaluate(group => group.getAnimations({subtree:true})
      .filter(animation => animation.effect.getKeyframes().some(frame => "transform" in frame))
      .map(animation => animation.effect.target.getAttribute("class")));
    assert.deepEqual(moving, ["command"], "Only the instruction travels in the control-flow diagram");
    assert.equal(await drawing.locator(".right .wire").count(),1);
    await drawing.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await drawing.evaluate(()=>document.getAnimations().length),0);
    assert.equal(await drawing.locator(".left .sum").evaluate(n=>getComputedStyle(n).opacity),"1");
    assert.equal(await drawing.locator(".right .written-value").evaluate(n=>getComputedStyle(n).opacity),"0");
    await drawing.close();

    await page.locator(".portalCommandLauncher").waitFor();
    await page.keyboard.press("Control+k");
    await page.locator("#portalCommandInput").fill("DFG");
    await page.waitForFunction(()=>document.querySelectorAll(".portalCommandItem").length===2);
    await page.locator("#portalCommandType").selectOption("repo");
    await page.waitForFunction(()=>document.querySelectorAll(".portalCommandItem").length===1);
    await page.getByRole("button",{name:"Preview",exact:true}).click();
    await page.getByRole("link",{name:"Open full page"}).waitFor();
    assert.doesNotMatch(await page.locator("dialog[open] .portalDetailBody").innerText(), /Loading…/);
    await page.getByRole("link",{name:"Open full page"}).click();
    await page.getByRole("heading",{name:"Source code",exact:true}).waitFor();
    assert.equal(await page.getByText("GitHub").getAttribute("href"),"https://github.com/llvm/circt");
    await page.getByRole("link",{name:"Wiki",exact:true}).click();
    await page.getByRole("heading",{name:"Mechanisms"}).waitFor();
    const contents = page.getByRole("link",{name:"Wiki contents",exact:true});
    await contents.focus();
    await page.keyboard.press("ArrowDown");
    const tree = page.getByRole("navigation",{name:"Wiki contents"});
    await tree.getByRole("searchbox").fill("DFG");
    await tree.getByRole("link").first().waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await contents.getAttribute("aria-expanded"),"false");
    assert.equal(await contents.evaluate(node => node === document.activeElement),true);
    await page.getByRole("button",{name:"Preview",exact:true}).click();
    await page.locator("dialog[open] math").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("link",{name:"Arithmetic graph"}).click();
    await page.locator(".discussion").waitFor();

    let outline = page.getByRole("navigation",{name:"On this page"});
    assert.deepEqual(await outline.locator("a").evaluateAll(links => links.map(a => a.hash)),
      ["#section-input-rules", "#state", "#section-input-rules-2"]);
    assert.equal(await outline.locator("li li a").textContent(),"State");
    await outline.getByRole("link",{name:"State",exact:true}).click();
    await page.waitForURL(/#state$/);
    await outline.getByRole("link",{name:"Input rules"}).last().click();
    await page.waitForURL(/#section-input-rules-2$/);
    await page.goBack();
    await page.waitForURL(/#state$/);
    await page.goForward();
    await page.waitForURL(/#section-input-rules-2$/);
    assert.equal(await page.locator("#h2-2").evaluate(alias => alias.parentElement.id),"section-input-rules-2");
    await page.setViewportSize({width:390,height:800});
    await page.locator("#language").click();
    await page.locator(".discussion").waitFor();
    assert.match(page.url(), /#h2-2$/);
    assert.equal(await page.locator(".articleOutline").evaluate(e=>e.open),false);
    await page.locator(".articleOutline summary").focus();
    await page.keyboard.press("Enter");
    outline = page.getByRole("navigation",{name:"本页目录"});
    await outline.getByRole("link",{name:"输入规则"}).first().focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(()=>decodeURIComponent(location.hash)==="#section-输入规则");
    await page.reload();
    await page.locator(".discussion").waitFor();
    const headingY = await page.locator("#section-输入规则").evaluate(h=>h.getBoundingClientRect().top);
    assert.ok(headingY >= 0 && headingY < 170, "Direct Chinese section link should scroll below the header: "+headingY);
    await page.locator("#language").click();
    await page.locator(".discussion").waitFor();
    await page.setViewportSize({width:1280,height:800});

    const figures = page.locator(".media").filter({has:page.locator(".flowCanvas")});
    assert.equal(await figures.count(),2);
    await page.locator("article .executionComparison img").evaluate(img=>img.decode());
    const first = figures.first();
    await first.getByRole("link",{name:"Multiplication receives the sum and c"}).click();
    await page.locator("#language").click();
    await page.locator(".discussion").waitFor();
    assert.equal(await first.locator(".lit text").textContent(),"×");
    await first.getByRole("button",{name:"编辑副本"}).click();
    const wire = first.locator(".edge").nth(2).locator(".wire");
    const originalPath = await wire.getAttribute("d");
    const node = first.locator("g.node").filter({hasText:"+"});
    await node.evaluate(el => el.scrollIntoView({block:"center"}));
    const box = await node.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+30,y+15,{steps:4}); await page.mouse.up();
    assert.notEqual(await wire.getAttribute("d"),originalPath);
    assert.equal(await figures.nth(1).locator(".edge").nth(2).locator(".wire").getAttribute("d"),originalPath);
    await first.locator(".edge").nth(2).focus(); await page.keyboard.press("Enter");
    await first.getByLabel("起点").selectOption("a");
    await first.getByRole("button",{name:"改接边"}).click();
    assert.equal(await wire.evaluate(el=>el.parentElement.__data__.source),"a");
    await first.getByRole("button",{name:"恢复原例"}).click();
    assert.equal(await wire.getAttribute("d"),originalPath);
    const iframe = page.frameLocator("article iframe");
    const addition = page.locator("article iframe");
    await addition.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - 150));
    const readingPosition = await page.evaluate(() => scrollY);
    for (const step of ["left", "ready", "fired", "empty", "right", "ready"]) {
      const action = iframe.locator(`a[href="#${step}"]:visible`);
      await action.click();
      await page.waitForURL(url => url.hash.endsWith("--" + step));
      await iframe.locator("#" + step + ":target").waitFor();
      const after = await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(scrollY)))));
      assert.equal(after, readingPosition, "Article moved on figure step " + step);
    }
    await page.locator("#language").click();
    await page.locator(".discussion").waitFor();
    await page.waitForFunction(()=>document.querySelector("article iframe").contentWindow.location.hash==="#ready");
    const readyURL = page.url();
    await iframe.locator("#ready").getByRole("link",{name:"Reset"}).click();
    await page.waitForURL(/--empty$/);
    await page.evaluate(url => { location.hash = new URL(url).hash; }, readyURL);
    await page.waitForFunction(()=>document.querySelector("article iframe").contentWindow.location.hash==="#ready");
    if (process.env.TEST_WEBM) {
      await page.locator("video").evaluate(async video => {
        await video.play(); video.pause(); video.currentTime = 1;
        if (!video.controls || !video.paused || video.duration < 1) throw Error("Video controls failed");
      });
    }
    await page.getByRole("button",{name:"Play GIF"}).click();
    await page.getByRole("button",{name:"Pause",exact:true}).click();
    assert.match(await page.locator(".media .issue").first().innerText(),/missing/);

    await page.locator("article.prose > p").first().evaluate(p => {
      const range = document.createRange(); range.selectNodeContents(p);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
    });
    await page.getByRole("button",{name:"Ask AI"}).click();
    await page.getByText("AI chat is awaiting connection.").waitFor();
    await page.getByRole("button",{name:"Quote in comment"}).click();
    await page.getByLabel("Comment",{exact:true}).fill("Question");
    await page.getByRole("button",{name:"Post comment"}).click();
    await page.getByText("Comment submitted for moderation.").waitFor();
    assert.deepEqual(posts[0],{resource_id:rid,nickname:"",body:"Question",quote:"Arrival enables addition.",language:"en",revision:"2",anchor:"p-1"});
    await page.getByLabel("Comment",{exact:true}).fill("Second question");
    await page.getByRole("button",{name:"Post comment"}).click();
    await page.locator(".comment").getByText("Guest").waitFor();
    await page.locator(".comment").getByText("Second question").waitFor();

    await page.setViewportSize({width:375,height:760});
    await page.getByRole("link",{name:"Wiki",exact:true}).click();
    await page.getByRole("link",{name:"Open graph editor"}).click();
    await page.getByLabel("Graph type").selectOption("controlflow");
    for (let n=0;n<3;n++) await page.getByRole("button",{name:"Add node"}).click();
    await page.getByLabel("Label",{exact:true}).fill("Done");
    assert.equal(await page.getByLabel("To",{exact:true}).locator("option").last().textContent(),"Done");
    await page.locator("#language").click();
    await page.getByRole("button",{name:"添加节点"}).waitFor();
    assert.equal(await page.locator("g.node").count(),3);
    assert.equal(await page.getByLabel("图类型").inputValue(),"controlflow");
    assert.equal(await page.getByLabel("标签",{exact:true}).inputValue(),"Done");
    await page.locator("#language").click();
    for (const [target,label] of [["n2","true"],["n3","false"]]) {
      await page.locator("g.node").first().click();
      await page.getByLabel("From",{exact:true}).selectOption("n1");
      await page.getByLabel("To",{exact:true}).selectOption(target);
      await page.getByRole("button",{name:"Connect nodes"}).click();
      await page.getByLabel("Label",{exact:true}).fill(label);
    }
    assert.deepEqual(await page.locator(".edge text").allTextContents(),["true","false"]);
    await page.getByRole("link",{name:"Agent dock"}).click();
    await page.getByRole("heading",{name:"Agent dock"}).waitFor();
    await page.locator(".portalBrand").click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    const noScript = await browser.newContext({javaScriptEnabled:false});
    const staticPage = await noScript.newPage();
    await staticPage.goto(origin);
    await staticPage.locator('noscript a[href$="states.html"]').click();
    assert.match(await staticPage.locator("figure img").getAttribute("src"),/addition\.svg#still$/);
    for (const [lang, empty] of [["zh", "空"], ["en", "empty"]]) {
      await staticPage.goto(origin + "?page=wiki&id=information_8f7096e24c31&lang=" + lang);
      await staticPage.locator(`noscript a[href="./assets/addition-firing/frames.${lang}.html"]`).click();
      assert.equal(await staticPage.locator("html").getAttribute("lang"), lang);
      assert.deepEqual(await staticPage.locator("tbody td").allInnerTexts(),
        ["2", empty, empty, "2", "3", empty, empty, empty, "5"]);
    }
    await noScript.close();
  } finally { await browser.close(); }
}
check().catch(err=>{ console.error(err); process.exitCode=1; });
