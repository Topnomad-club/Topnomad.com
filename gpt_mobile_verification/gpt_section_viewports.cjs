const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
(async () => {
 const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
 try {
  for (const width of [360,390,430,1440]) {
   const context = await browser.newContext({ viewport:{width,height:844},hasTouch:width<500,isMobile:width<500 });
   try {
    const page=await context.newPage();
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto("http://127.0.0.1:3187",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector(".gpt-hero")?.dataset.introState==="ready");
    const all=page.getByRole("link",{name:"View all trips",exact:true});
    assert.equal(await all.getAttribute("href"),"/campaigns");
    assert.equal(await page.getByText("Browse campaigns",{exact:true}).count(),0);
    const process=page.locator("#how-it-works");
    await process.scrollIntoViewIfNeeded();
    if(width<500) {
     assert.ok(await process.evaluate(el=>el.offsetHeight>=innerHeight));
     await page.getByRole("button",{name:"Pause process showcase"}).waitFor();
     await page.waitForFunction(()=>document.querySelector("#how-it-works").dataset.activeStep!=="01",{},{timeout:6000});
     await page.getByRole("button",{name:"Pause process showcase"}).click();
     const step=await process.getAttribute("data-active-step");
     await page.waitForTimeout(4100);
     assert.equal(await process.getAttribute("data-active-step"),step);
     if(width===390)await page.screenshot({path:path.join(__dirname,"gpt_process_viewport_390.png")});
    }
    const trust=page.locator("#top-nomad-standard");
    await trust.scrollIntoViewIfNeeded();
    assert.equal(await trust.locator("details").count(),0);
    assert.equal(await trust.getByText("FCTA Tourism Department",{exact:true}).isVisible(),true);
    if(width<500)assert.ok(await trust.evaluate(el=>el.offsetHeight>=innerHeight));
    if(width===390)await page.screenshot({path:path.join(__dirname,"gpt_trust_viewport_390.png")});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log(width+"px passed viewport sections, playback, visible recognition and all-trips link");
   } finally {await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
