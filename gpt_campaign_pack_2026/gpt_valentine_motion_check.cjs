const {chromium}=require('../../projects/topnomad/verify/node_modules/playwright');
const assert=require('node:assert/strict');const fs=require('node:fs');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium-browser',args:['--no-sandbox','--disable-dev-shm-usage']});const report=[];
try{
for(const [width,height,motion] of [[360,780,'no-preference'],[390,844,'no-preference'],[430,932,'no-preference'],[390,844,'reduce']]){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:motion});const page=await context.newPage();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>!['GET','HEAD'].includes(r.request().method())||/posthog\.com/.test(r.request().url())?r.abort():r.continue());
 const scroll=async top=>{await page.evaluate(top=>scrollTo({top,behavior:'instant'}),top);await page.waitForTimeout(400);};
 for(const slug of ['valentines-dubai-qatar','valentines-singapore']){
  await page.goto('http://127.0.0.1:3187/campaigns/'+slug);await page.evaluate(()=>document.fonts.ready);
  if(motion!=='reduce')await page.locator('[data-motion-ready=true]').waitFor();
  const deck=page.locator('[data-campaign-deck]');const cards=page.locator('[data-campaign-card]');
  assert.equal(await page.locator('#gpt-campaign-flyer-heading').count(),0);assert.doesNotMatch(await page.locator('main').innerText(),/per person sharing/);
  if(motion==='reduce'){
   assert.equal(await deck.getAttribute('data-stack-mode'),null);
   for(const card of await cards.all())assert.ok(await card.evaluate(c=>c.scrollHeight<=c.clientHeight+1));
   report.push({width,height,slug,reducedMotion:'readable static cards'});continue;
  }
  if(slug==='valentines-dubai-qatar'){
   assert.equal(await deck.getAttribute('data-stack-mode'),'active','Mobile deck unexpectedly disabled');
   const start=await deck.evaluate(d=>d.getBoundingClientRect().top+scrollY);
   await scroll(start+height*.08);const before=await cards.nth(1).evaluate(c=>getComputedStyle(c).transform);
   await scroll(start+height*.85*.98);const after=await cards.nth(1).evaluate(c=>getComputedStyle(c).transform);
   assert.notEqual(before,after,'Second card did not move with scroll');
   const fit=await cards.evaluateAll(cs=>cs.every(c=>c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1));assert.ok(fit,'Card content clipped');
   const box=await cards.nth(1).boundingBox();assert.ok(box.x>=-2&&box.x+box.width<=width+2);
   await page.screenshot({path:__dirname+`/gpt_valentine_deck_${width}.png`});report.push({width,height,slug,stack:'active',forwardMotion:'passed',contentFits:true});
   await scroll(start+height*.08);assert.notEqual(await cards.nth(1).evaluate(c=>getComputedStyle(c).transform),after,'Reverse scroll did not restore pose');
  }else{
   assert.equal(await deck.getAttribute('data-stack-mode'),null,'Single card should not create an empty pin');
   const stage=page.locator('[data-campaign-stage]');const y=await stage.evaluate(s=>s.getBoundingClientRect().top+scrollY);
   await scroll(Math.max(0,y-height*.88));const before=await cards.first().evaluate(c=>getComputedStyle(c).transform);
   await scroll(y-height*.35);const after=await cards.first().evaluate(c=>getComputedStyle(c).transform);assert.notEqual(before,after,'Single card entrance did not follow scroll');
   report.push({width,height,slug,singleCardScrollEntrance:'passed'});
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow');assert.deepEqual(errors,[]);
 }
 await context.close();
}
}finally{await browser.close();fs.writeFileSync(__dirname+'/gpt_VALENTINE_MOTION_REPORT.json',JSON.stringify(report,null,2)+'\n');}
console.log('Valentine mobile scroll motion, reverse scrolling, content fit and reduced motion passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
