const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
 const browser = await chromium.launch({executablePath:'/usr/bin/chromium-browser',args:['--no-sandbox','--disable-dev-shm-usage']});
 const report=[];
 try {
  for (const [width,motion] of [[360,'reduce'],[390,'no-preference'],[430,'reduce']]) {
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:motion,deviceScaleFactor:2});
   const page=await context.newPage();page.setDefaultTimeout(20000);page.setDefaultNavigationTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>!['GET','HEAD'].includes(r.request().method())||/posthog\.com/.test(r.request().url())?r.abort():r.continue());
   async function home(){
    await page.goto('http://127.0.0.1:3187');
    await page.locator('#campaign-spotlights[data-enhanced=true]').waitFor();
    await page.locator('#campaign-spotlights').scrollIntoViewIfNeeded();
    const pause=page.getByRole('button',{name:'Pause campaign slideshow'});if(await pause.count())await pause.click();
    await page.locator('#campaign-spotlights [data-active=true] [data-media-frame]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
   }
   const active=()=>page.locator('#campaign-spotlights [data-active=true]');
   await home();
   let frame=active().locator('[data-media-frame]');let href=await frame.getAttribute('href');
   const source=await frame.locator('img').evaluate(async i=>{await i.decode();return i.currentSrc});
   assert.match(source,/gpt_mobile_campaigns.*spotlight/);
   await page.screenshot({path:__dirname+`/gpt_mobile_spotlight_${width}.png`});
   await frame.locator('img').tap({position:{x:60,y:60}});
   await page.waitForURL(u=>u.pathname===href);
   await page.locator('[data-campaign-hero], #gpt-china-title').first().waitFor();
   await home();frame=active().locator('[data-media-frame]');href=await frame.getAttribute('href');
   await frame.locator('h3').tap();await page.waitForURL(u=>u.pathname===href);
   await home();
   const before=await active().getAttribute('data-slide');
   const box=await active().locator('[data-media-frame]').boundingBox();
   const client=await context.newCDPSession(page);const startX=Math.min(width-65,box.x+box.width-20),y=Math.max(100,Math.min(620,box.y+100));
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y}]});
   for(let i=1;i<=6;i++)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:startX-i*22,y}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForFunction(s=>document.querySelector('#campaign-spotlights [data-active=true]')?.dataset.slide!==s,before);
   assert.equal(new URL(page.url()).pathname,'/','Swipe opened a trip');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(errors,[]);report.push({width,motion,imageTap:'passed',headlineTap:'passed',swipeWithoutNavigation:'passed',source,errors});
   await context.close();
  }
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
  await page.route('**/*',r=>!['GET','HEAD'].includes(r.request().method())||/posthog\.com/.test(r.request().url())?r.abort():r.continue());
  for(const slug of ['morocco','zanzibar','valentines-dubai-qatar','seoul-thailand-qatar-retreat']){
   await page.goto('http://127.0.0.1:3187/campaigns/'+slug);
   const hero=page.locator('[data-campaign-hero-image]');
   const src=await hero.evaluate(async i=>{await i.decode();return i.currentSrc});assert.match(src,/gpt_mobile_campaigns.*hero/);
   await page.screenshot({path:__dirname+`/gpt_mobile_${slug}.png`});
   assert.equal(await page.locator('#gpt-campaign-flyer-heading').count(),0);
   report.push({slug,hero:src,flyerSection:'removed'});
  }
  await page.close();
 }finally{await browser.close();fs.writeFileSync(__dirname+'/gpt_MOBILE_SPOTLIGHT_REPORT.json',JSON.stringify(report,null,2)+'\n');}
 console.log('Mobile frame and headline taps, real touch swipes and responsive image selection passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
