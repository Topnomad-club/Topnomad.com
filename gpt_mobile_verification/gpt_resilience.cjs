const {chromium}=require('../../projects/topnomad/verify/node_modules/playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const base=process.env.GPT_MOBILE_URL||'http://127.0.0.1:3178';
const mode=process.argv[2]||'fallback';const report={mode,checks:[],failures:[],errors:[]};
const save=()=>fs.writeFileSync(path.join(__dirname,`gpt_${mode}_report.json`),JSON.stringify(report,null,2));
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium-browser',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const check=async(name,fn)=>{try{await fn();report.checks.push(name);}catch(e){report.failures.push({name,message:e.message});}save();};
 const create=async options=>{const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,...options});await c.route('**/*',r=>r.request().method()==='POST'?r.abort('blockedbyclient'):r.continue());const p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.accept());p.setDefaultTimeout(12000);return[c,p];};
 const go=async(p,url='/')=>{await p.goto(base+url,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(900);};
 const shot=async(p,name)=>p.screenshot({path:path.join(__dirname,`gpt_${mode}_${name}.png`)});
 const scroll=async(p,selector,offset=0)=>{await p.locator(selector).first().evaluate((el,offset)=>{const box=el.parentElement?.classList.contains('pin-spacer')?el.parentElement:el;scrollTo({top:box.getBoundingClientRect().top+scrollY+offset,behavior:'instant'});},offset);await p.waitForTimeout(900);};
 try{
  if(mode==='fallback'){
   for(const kind of ['nojs','reduced']){
    const[c,p]=await create(kind==='nojs'?{javaScriptEnabled:false}:{reducedMotion:'reduce'});
    await go(p);await shot(p,kind+'_hero');
    await check(kind+' homepage readable without pins or loader',async()=>{
     assert.equal(await p.locator('.pin-spacer').count(),0);assert.equal(await p.locator('.gpt-preloader').isVisible(),false);
     await scroll(p,'.gpt-africa-film-stage');await shot(p,kind+'_africa');
     await scroll(p,'#journeys');await shot(p,kind+'_acts');
     assert(await p.locator('#journeys').evaluate(e=>e.offsetHeight>900));
     for(const band of await p.locator('.gpt-band').all())assert((await band.boundingBox()).height>=200);
     await scroll(p,'#curated-tours');await shot(p,kind+'_tours');assert.equal(await p.locator('.gpt-tour-card').count(),5);
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    });
    await check(kind+' FAQ native interaction and complete blog',async()=>{
     await scroll(p,'#faq');await p.locator('#faq summary').nth(4).focus();await p.locator('#faq summary').nth(4).press('Enter');assert.equal(await p.locator('#faq details[open]').count(),1);
     await scroll(p,'#blog');await shot(p,kind+'_blog');assert.equal(await p.locator('[data-blog-real]').count(),3);
    });
    await go(p,'/campaigns/thailand-cambodia-vietnam');await check(kind+' complete static sales deck',async()=>{
     assert.equal(await p.locator('[data-campaign-deck][data-stack-mode="active"]').count(),0);
     const boxes=await p.locator('[data-campaign-card]').evaluateAll(es=>es.map(e=>({top:e.getBoundingClientRect().top,height:e.getBoundingClientRect().height})));
     assert(boxes.length===4&&boxes.every((b,i)=>b.height>200&&(!i||b.top>=boxes[i-1].top+boxes[i-1].height)));
     await scroll(p,'[data-campaign-deck]');await shot(p,kind+'_sales');
    });
    await go(p,'/plan');await shot(p,kind+'_plan');if(kind==='nojs')assert((await p.locator('noscript').innerHTML()).includes('This guided form needs JavaScript.'));
    await c.close();
   }
  }
  if(mode==='motion'){
   const[c,p]=await create({isMobile:true});await go(p);await p.waitForFunction(()=>document.querySelector('.gpt-hero')?.dataset.introState==='ready');
   await check('mobile settled promise and reversible scroll',async()=>{
    await scroll(p,'#journeys',844*3*.62);await shot(p,'acts_settled');
    assert(await p.locator('.gpt-acts-promise .gpt-rise-i').isVisible());
    const a=await p.locator('.gpt-acts-promise .gpt-rise-i').evaluate(e=>getComputedStyle(e).opacity);assert(Number(a)>.99);
    await p.mouse.wheel(0,2200);await p.waitForTimeout(600);await scroll(p,'#journeys',844*3*.62);assert(Number(await p.locator('.gpt-acts-promise .gpt-rise-i').evaluate(e=>getComputedStyle(e).opacity))>.99);
   });
   await check('phone to tablet desktop and back without transform leakage',async()=>{
    for(const [width,height]of [[820,1180],[1440,900],[844,390],[390,844]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(1500);
     await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
     await scroll(p,'#journeys',width<=780?height*3*.62:height*2.6);await shot(p,'resize_'+width);
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
     if(width<=780)assert.equal(await p.locator('.gpt-there-imgwrap').evaluate(e=>getComputedStyle(e).transform),'none');
    }
   });
   for(const selector of ['#journeys','#curated-tours','.gpt-process','#top-nomad-standard','#where-next'])await check('deep refresh '+selector,async()=>{
    await scroll(p,selector,selector==='#journeys'?844*3*.62:selector==='#curated-tours'?600:100);
    const y=await p.evaluate(()=>scrollY);await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2300);
    const actual=await p.evaluate(()=>scrollY);assert(Math.abs(actual-y)<6,`${actual} vs ${y}`);
    assert.equal(await p.locator('.gpt-preloader').isVisible(),false);await shot(p,'reload_'+selector.replace(/\W/g,''));
   });
   await c.close();
  }
  if(mode==='routes'){
   const[c,p]=await create({isMobile:true});
   await c.addInitScript(()=>{window.gptRouteEvidence=[];let previous=location.pathname;const tick=()=>{if(location.pathname!==previous){const overlay=document.querySelector('[data-page-transition]');window.gptRouteEvidence.push({from:previous,to:location.pathname,phase:overlay?.dataset.phase,covered:[...overlay?.querySelectorAll('[class*="transitionBlocks"] > span')||[]].every(e=>new DOMMatrix(getComputedStyle(e).transform).a>.999)});previous=location.pathname;}requestAnimationFrame(tick);};requestAnimationFrame(tick);});
   await go(p,'/campaigns/thailand-malaysia-singapore');
   await check('native full-trip CTA covered qualification and source return',async()=>{
    const action=p.locator('#gpt-sales-request-offer-thailand-malaysia-singapore');await action.scrollIntoViewIfNeeded();const y=await p.evaluate(()=>scrollY);await action.tap();
    await p.waitForURL('**/plan?**');await p.waitForTimeout(1400);assert(p.url().includes('campaign=thailand-malaysia-singapore'));assert(await p.getByRole('button',{name:/Continue with this/}).isVisible());
    await p.getByRole('link',{name:'Back to the site'}).tap();await p.waitForURL('**/campaigns/thailand-malaysia-singapore');await p.waitForTimeout(1500);assert(Math.abs(await p.evaluate(()=>scrollY)-y)<6);assert.equal(await p.evaluate(()=>document.activeElement.id),'gpt-sales-request-offer-thailand-malaysia-singapore');
   });
   await check('native destination GET form retains single-destination context',async()=>{
    const form=p.locator('form[action="/plan"]');await form.getByRole('radio').nth(2).check();
    const value=await form.getByRole('radio').nth(2).inputValue();await form.getByRole('button',{name:'Discuss the trip'}).tap();await p.waitForURL('**/plan?**');await p.waitForTimeout(1400);
    assert(new URL(p.url()).searchParams.get('destination')===value);await shot(p,'single_destination_arrival');
    assert(await p.getByText(/Malaysia only/).count());
    await p.getByRole('link',{name:'Back to the site'}).tap();await p.waitForURL('**/campaigns/thailand-malaysia-singapore');await p.waitForTimeout(1500);assert.equal(await p.evaluate(()=>document.activeElement.id),'gpt-campaign-selection-thailand-malaysia-singapore');
   });
   await check('route commits happen under full cover',async()=>{const evidence=await p.evaluate(()=>window.gptRouteEvidence);report.routeEvidence=evidence;assert(evidence.length>=4);assert(evidence.every(e=>e.covered&&['covered','reveal'].includes(e.phase)));});
   await go(p,'/campaigns');await check('cross-page section navigation enters the target',async()=>{await p.getByRole('button',{name:'Open navigation'}).tap();await p.locator('#gpt-trips-mobile-menu').getByRole('link',{name:'About',exact:true}).tap();await p.waitForURL('**/#about');await p.waitForTimeout(2500);assert(Math.abs(await p.locator('#about').evaluate(e=>e.getBoundingClientRect().top))<8);await shot(p,'about_anchor');});
   await c.close();
  }
  if(mode==='sales'){
   const[c,p]=await create({viewport:{width:360,height:800},isMobile:true});
   for(const slug of ['thailand-malaysia-singapore','thailand-cambodia-vietnam','cancun-cabo-san-lucas']){
    await go(p,'/campaigns/'+slug);await p.waitForSelector('[data-stack-mode="active"]');
    const cards=p.locator('[data-campaign-card]');const count=await cards.count();
    for(let i=0;i<count;i++)await check(slug+' settled card '+i,async()=>{
     await scroll(p,'[data-campaign-deck]',800*.85*i);
     const card=cards.nth(i);const rect=await card.boundingBox();
     assert(rect.x>=-1&&rect.x+rect.width<=361&&rect.y>=0&&rect.y+rect.height<=801,JSON.stringify(rect));
     assert(await card.evaluate(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1));await shot(p,slug+'_card_'+i);
    });
    await check(slug+' reverse and deep refresh',async()=>{
     await scroll(p,'[data-campaign-deck]',800*.85);
     const y=await p.evaluate(()=>scrollY);await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);
     report[slug+'_reload']={before:y,after:await p.evaluate(()=>scrollY)};
     assert.equal(await p.locator('[data-campaign-card]').count(),count);
     await scroll(p,'[data-campaign-deck]');const r=await cards.first().boundingBox();assert(r.x>=-1&&r.x+r.width<=361);
    });
   }
   await c.close();
  }
  if(mode==='galleries'){
   const[c,p]=await create({isMobile:true});
   for(const slug of ['thailand-malaysia-singapore','thailand-cambodia-vietnam','cancun-cabo-san-lucas','china'])await check(slug+' viewer close Escape resize focus',async()=>{
    await go(p,'/campaigns/'+slug+'/gallery');const tiles=p.locator('[data-gallery-tile]');const tile=tiles.nth(Math.floor(await tiles.count()/2));
    await tile.tap();await p.waitForTimeout(1100);assert(await p.getByRole('dialog').isVisible());await shot(p,slug+'_viewer');
    await p.setViewportSize({width:430,height:932});await p.waitForTimeout(400);const image=await p.locator('[data-viewer-image]').boundingBox();assert(image.x>=0&&image.x+image.width<=431);
    await p.getByRole('button',{name:/^Close/}).tap();await p.waitForTimeout(900);assert.equal(await p.getByRole('dialog').count(),0);assert(await tile.evaluate(e=>e===document.activeElement));
    await tile.focus();await tile.press('Enter');await p.keyboard.press('Escape');await p.waitForTimeout(300);assert.equal(await p.getByRole('dialog').count(),0);
    await p.setViewportSize({width:390,height:844});
   });
   await c.close();
  }
  if(mode==='media'){
   const[c,p]=await create({isMobile:true});await go(p);await p.waitForFunction(()=>document.querySelector('.gpt-hero')?.dataset.introState==='ready');
   await check('phone hero requests enough pixels for portrait cover',async()=>{
    const src=await p.locator('.gpt-hero-photo').evaluate(e=>e.currentSrc);report.heroSource=src;assert(Number(new URL(src).searchParams.get('w'))>=540);await shot(p,'hero');
   });
   await check('Journey film plays only during its visible intro',async()=>{
    await scroll(p,'#journeys',844*3*.2);await p.waitForTimeout(400);assert.equal(await p.locator('.gpt-acts-film video').evaluate(e=>e.paused),false);
    await scroll(p,'#journeys',844*3*.62);assert.equal(await p.locator('.gpt-acts-film video').evaluate(e=>e.paused),true);await shot(p,'acts');
    await scroll(p,'#blog');assert(await p.locator('video').evaluateAll(es=>es.every(e=>e.paused)));
   });
   await check('portrait People media uses cover-by-height resolution',async()=>{
    await scroll(p,'.gpt-hr',100);await p.waitForTimeout(800);const src=await p.locator('.gpt-hr-mobile-semantic').first().evaluate(e=>e.currentSrc);report.peopleSource=src;assert(Number(new URL(src).searchParams.get('w'))>=780);await shot(p,'people');
   });
   await check('later FAQ rows are readable before reaching the top third',async()=>{
    await scroll(p,'#faq');assert(Number(await p.locator('#faq details').nth(1).evaluate(e=>getComputedStyle(e).opacity))>.99);await shot(p,'faq');
   });
   await check('Africa source follows live breakpoint changes',async()=>{
    await p.setViewportSize({width:820,height:1180});await p.waitForFunction(()=>document.querySelector('.gpt-handoff-video').currentSrc.includes('desktop'));report.tabletVideo=await p.locator('.gpt-handoff-video').evaluate(e=>e.currentSrc);
    await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>document.querySelector('.gpt-handoff-video').currentSrc.includes('mobile'));report.phoneVideo=await p.locator('.gpt-handoff-video').evaluate(e=>e.currentSrc);
   });
   await c.close();
  }
 }finally{await browser.close();save();}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);save();process.exitCode=1;});
