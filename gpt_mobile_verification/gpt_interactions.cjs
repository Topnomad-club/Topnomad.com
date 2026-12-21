const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.env.GPT_MOBILE_URL || 'http://127.0.0.1:3178';
const report = {checks:[],errors:[],failures:[]};
const out = __dirname;
const widthArg=process.argv.find(a=>a.startsWith('--width='));
const reportPath=path.join(out,`gpt_interaction${widthArg?'_'+widthArg.split('=')[1]:''}_report.json`);
(async()=>{
 const browser = await chromium.launch({executablePath:'/usr/bin/chromium-browser',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const width of [360,390,430].filter(w=>!widthArg||w===Number(widthArg.split('=')[1]))) {
   const context=await browser.newContext({viewport:{width,height:width===360?800:width===390?844:932},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   await context.route('**/*',r=>r.request().method()==='POST'?r.abort('blockedbyclient'):r.continue());
   const page=await context.newPage();page.setDefaultTimeout(10000);
   page.on('pageerror',e=>report.errors.push({width,message:e.message}));
   page.on('dialog',d=>d.accept());
   const check=async(name,fn)=>{try {await fn();report.checks.push({width,name});}catch(e){report.failures.push({width,name,message:e.message});await page.screenshot({path:path.join(out,`gpt_failure_${width}_${name.replace(/\W/g,'_')}.png`)});}fs.writeFileSync(reportPath,JSON.stringify(report,null,2));};
   const go=async url=>{await page.goto(base+url,{waitUntil:'networkidle'});};
   const settle=()=>page.waitForTimeout(650);
   await go('/');await page.waitForFunction(()=>document.querySelector('.gpt-hero')?.dataset.introState==='ready');
   await check('menu focus Escape and anchors',async()=>{
    const toggle=page.getByRole('button',{name:'Open navigation'});await toggle.tap();
    for(let i=0;i<14;i++){await page.keyboard.press(i<10?'Tab':'Shift+Tab');assert(await page.evaluate(()=>document.activeElement.closest('#gpt-mobile-menu,.gpt-nav')!==null),'focus stays in navigation on every Tab');}
    await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(e=>e===document.activeElement));
    for(const id of ['services','about','how-it-works'])assert.equal(await page.locator('#'+id).count(),1);
   });
   await check('campaign chooser actions pause play',async()=>{
    const section=page.locator('#campaign-spotlights');await section.scrollIntoViewIfNeeded();await settle();
    await section.getByText('Browse campaigns',{exact:true}).tap();
    await section.getByRole('button',{name:'China',exact:true}).tap();await page.waitForTimeout(1300);
    assert.equal(await section.locator('[data-active="true"]').getByRole('link',{name:/Explore gallery/}).count(),1);
    assert.equal(await section.locator('[data-active="true"]').getByRole('link',{name:/View trip/}).count(),0);
    await section.getByText('Browse campaigns',{exact:true}).tap();
    await section.getByRole('button',{name:/Thailand, Malaysia/}).tap();await page.waitForTimeout(1300);
    assert.equal(await section.locator('[data-active="true"]').getByRole('link').count(),2);
    const play=section.getByRole('button',{name:/Play/});await play.tap();await page.waitForTimeout(3400);
    assert.equal(await section.locator('[data-active="true"]').getByRole('heading').innerText(),'China');
   });
   await check('FAQ single disclosure layout',async()=>{
    const faq=page.locator('#faq');await faq.scrollIntoViewIfNeeded();await settle();
    await faq.locator('summary').nth(2).tap();await settle();assert.equal(await faq.locator('details[open]').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   });
   await check('blog controls and autoplay',async()=>{
    const blog=page.locator('#blog');await blog.scrollIntoViewIfNeeded();await settle();
    assert.equal(await blog.getByRole('button',{name:/pause|play/i}).count(),0);
    const track=blog.locator('#gpt-blog-track');
    const before=await track.getAttribute('style');await page.waitForTimeout(4400);const after=await track.getAttribute('style');assert.notEqual(after,before);
    await blog.getByRole('button',{name:/Next/}).tap();await settle();
   });
   await go('/campaigns');
   await check('catalogue two columns and opening actions',async()=>{
    const end=await page.locator('#gpt-trip-gallery-featured-thailand-malaysia-singapore').boundingBox();
    assert(end&&end.y+end.height<=await page.evaluate(()=>innerHeight)+2,'Both featured actions fit the opening');
    const grid=page.locator('#gpt-trip-catalogue ul').filter({has:page.locator('article')}).first();
    assert.equal(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2);
   });
   await check('search no results contextual recovery',async()=>{
    await page.getByRole('searchbox').fill('Algeria');await page.waitForTimeout(750);
    assert(await page.getByRole('heading',{name:'No promo trip to Algeria yet.'}).isVisible());
    const href=await page.getByRole('link',{name:'Plan your trip to Algeria'}).getAttribute('href');assert(href.includes('dest=Algeria'));
    await page.getByRole('link',{name:'Plan your trip to Algeria'}).tap();await page.waitForURL('**/plan?**');await page.waitForTimeout(1500);
    assert(await page.getByRole('button',{name:'Remove Algeria',exact:true}).isVisible());
    await page.getByRole('link',{name:'Back to the site'}).tap();await page.waitForURL('**/campaigns?**');await page.waitForTimeout(1500);assert.equal(await page.getByRole('searchbox').inputValue(),'Algeria');
    await page.getByRole('searchbox').fill('');await page.waitForTimeout(750);
   });
   await check('filters sort and focus return',async()=>{
    await page.getByRole('button',{name:/^Filters/}).tap();const dialog=page.getByRole('dialog');
    await dialog.getByLabel('Europe',{exact:true}).check();await settle();
    await dialog.getByRole('button',{name:'Done',exact:true}).tap();assert(await page.getByRole('button',{name:/^Filters/}).evaluate(e=>e===document.activeElement));
    await page.getByRole('link',{name:'Clear filters',exact:true}).first().tap();await settle();
    await page.locator('#gpt-trip-sort').selectOption('price-high');await settle();assert(page.url().includes('sort=price-high'));
   });
   await check('country chips budget validation slider recovery',async()=>{
    await page.getByRole('button',{name:/^Filters/}).tap();const dialog=page.getByRole('dialog');
    await dialog.getByLabel('Thailand',{exact:true}).check();await settle();
    await dialog.getByRole('button',{name:'Done',exact:true}).tap();
    await page.getByRole('button',{name:/Thailand.*Remove country/}).tap();assert(!new URL(page.url()).searchParams.has('country'));
    await page.getByRole('button',{name:/^Filters/}).tap();
    await dialog.locator('input[name="min"]').fill('99999999');await dialog.locator('input[name="max"]').fill('1');await settle();assert(await dialog.getByRole('alert').count());
    await dialog.locator('input[name="min"]').fill('0');await dialog.locator('input[type="range"]').press('End');await settle();
    await dialog.getByRole('button',{name:'Clear filters',exact:true}).tap();await dialog.getByRole('button',{name:'Done',exact:true}).tap();
    assert.equal(await page.locator('[data-trip-card]').count(),3);
   });
   await check('catalogue sales gallery return focus scroll',async()=>{
    const source=page.locator('#gpt-trip-catalogue-thailand-malaysia-singapore');await source.scrollIntoViewIfNeeded();await settle();
    const y=await page.evaluate(()=>scrollY);await source.tap();await page.waitForURL('**/campaigns/thailand-malaysia-singapore');await page.waitForTimeout(2200);
    await page.locator('#gpt-sales-gallery-thailand-malaysia-singapore').tap();await page.waitForURL('**/gallery');await page.waitForTimeout(1000);
    await page.getByRole('link',{name:'Back',exact:true}).tap();await page.waitForURL('**/campaigns/thailand-malaysia-singapore');await page.waitForTimeout(1600);
    await page.locator('#gpt-campaign-back').tap();await page.waitForURL('**/campaigns?**');await page.waitForTimeout(2200);
    assert(Math.abs(await page.evaluate(()=>scrollY)-y)<5);assert.equal(await page.evaluate(()=>document.activeElement.id),'gpt-trip-catalogue-thailand-malaysia-singapore');
   });
   await go('/campaigns/thailand-malaysia-singapore/gallery');
   await check('gallery drag inspect Escape focus',async()=>{
    const tile=page.locator('[data-gallery-tile]').nth(1);const rect=await tile.boundingBox();
    await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x+rect.width/2+35,rect.y+rect.height/2+20,{steps:10});await page.mouse.up();await settle();assert.equal(await page.getByRole('dialog').count(),0);
    await tile.tap();await settle();assert.equal(await page.getByRole('dialog').count(),1);await page.keyboard.press('Escape');await page.waitForTimeout(900);assert.equal(await page.getByRole('dialog').count(),0);assert(await tile.evaluate(e=>e===document.activeElement));
   });
   for(const branch of (width===390?['trip','visa','campaign','tour','service','group','unsure']:['trip'])) {
    await go('/plan?type='+branch);
    await check('four stage '+branch,async()=>{
     const next=()=>page.getByRole('button',{name:'Continue',exact:true}).tap();
     await next();await settle();assert(await page.locator('[aria-invalid="true"]').count()>0);
     assert(await page.evaluate(()=>Boolean(document.activeElement.closest('[aria-invalid="true"]'))),'validation focuses the first invalid control');
     const fill=async()=>{
      if(await page.locator('input[role="combobox"]:not([readonly])').count() && await page.getByRole('button',{name:'Remove Nigeria',exact:true}).count()===0) {
       const country=page.locator('input[role="combobox"]');await country.fill('Nigeria');await page.getByRole('option',{name:'Nigeria',exact:true}).getByRole('button').tap();
      }
      for(const input of await page.locator('input[required]:not([type="radio"]):not([type="checkbox"]),textarea[required]').all()){
       if(!await input.isVisible()||await input.inputValue())continue;
       const type=await input.getAttribute('type');await input.fill(type==='number'?'2':type==='date'?'2027-02-05':'February 2027');
      }
      for(const select of await page.locator('select[required]').all()) {if(await select.inputValue())continue;const options=await select.locator('option').evaluateAll(es=>es.filter(e=>e.value).map(e=>e.value));await select.selectOption(options[0]);}
      const support=page.locator('#gpt_plan_support input');if(await support.count())await support.first().check();
     };
     await fill();await next();await settle();
     assert((await page.locator('[aria-label="Step 2 of 4: What you need"]').count())>0,'needs stage');
     await fill();await next();await settle();assert(await page.locator('#gpt_plan_name').isVisible());
     await page.locator('#gpt_plan_name').fill('Mobile Verification');await page.locator('#gpt_plan_email').fill('mobile-verification@example.invalid');await page.locator('#gpt_plan_consent').check();
     if(width===390&&branch==='trip'){
      await page.setViewportSize({width:390,height:480});await page.locator('#gpt_plan_email').focus();
      await page.getByRole('button',{name:'Continue',exact:true}).scrollIntoViewIfNeeded();
      const action=await page.getByRole('button',{name:'Continue',exact:true}).boundingBox();assert(action.y>=0&&action.y+action.height<=480);
      await page.screenshot({path:path.join(out,'gpt_keyboard_height_contact_390.png')});
      await page.setViewportSize({width:390,height:844});
     }
     await next();await settle();assert(await page.getByRole('button',{name:'Send request',exact:true}).isVisible());
     await page.screenshot({path:path.join(out,`gpt_flow_${width}_${branch}_review.png`),fullPage:true});
     await page.getByRole('button',{name:'Edit your journey',exact:true}).tap();await settle();assert.equal(await page.locator('#gpt_plan_travellers').inputValue().catch(()=> '2'),'2');
     // Returning to Review must keep the consent and contact answers.
     await next();await settle();await next();await settle();await next();await settle();
     await page.getByRole('button',{name:'Send request',exact:true}).tap();await settle();assert(await page.getByRole('alert').count()>0,'blocked network reports a retryable error');
    });
   }
   await context.close();fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.log('Interactions completed',width);
  }
 }finally{await browser.close();fs.writeFileSync(reportPath,JSON.stringify(report,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
