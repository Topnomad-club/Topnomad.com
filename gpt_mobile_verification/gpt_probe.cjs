const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const output = __dirname;
const base = process.env.GPT_MOBILE_URL || 'http://127.0.0.1:3178';
const widthArg = process.argv.find(a=>a.startsWith('--width='));
const sizes = (process.argv.includes('--matrix') ? [[360,800],[390,844],[430,932],[820,1180],[1366,768],[1440,900],[844,390]] : [[390,844]]).filter(s=>!widthArg||s[0]===Number(widthArg.split('=')[1]));
const slugs = ['thailand-malaysia-singapore','thailand-cambodia-vietnam','cancun-cabo-san-lucas'];
const report = { mode: process.argv.includes('--matrix') ? 'matrix' : 'probe', cases: [], errors: [], failedRequests: [] };
const reportPath = path.join(output,`gpt_${report.mode}${widthArg?'_'+widthArg.split('=')[1]:''}_report.json`);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  try {
    for (const [width,height] of sizes) {
      const context = await browser.newContext({viewport:{width,height},isMobile:width<=430,hasTouch:width<=820,deviceScaleFactor:1});
      // Verification must never deliver an enquiry, email or WhatsApp message.
      await context.route('**/*', route => route.request().method() === 'POST' ? route.abort('blockedbyclient') : route.continue());
      let page;
      const capture = async name => {
        await pause(500);
        await page.screenshot({path:path.join(output,`gpt_${report.mode}_${width}_${height}_${name}.png`)});
        report.cases.push({width,height,name,...await page.evaluate(()=>({url:location.pathname,scrollY:Math.round(scrollY),viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>i.offsetWidth&&i.complete&&!i.naturalWidth).map(i=>i.currentSrc)}))});
        fs.writeFileSync(reportPath,JSON.stringify(report,null,2));
      };
      const go = async route => {
        if(page) await page.close();
        page=await context.newPage();page.setDefaultTimeout(15000);
        page.on('pageerror', error => report.errors.push({width,message:error.message}));
        page.on('console', message => { if(message.type()==='error') report.errors.push({width,message:message.text()}); });
        page.on('crash',()=>report.errors.push({width,message:'Renderer crashed'}));
        page.on('requestfailed', request => { if (!request.failure()?.errorText.includes('ERR_ABORTED')) report.failedRequests.push({width,url:request.url(),error:request.failure()?.errorText}); });
        page.on('response', response => { if(response.status()>=400) report.failedRequests.push({width,url:response.url(),status:response.status()}); });
        await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:30000}); await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(500);
      };
      await go('/');
      await page.waitForFunction(()=>document.querySelector('.gpt-hero')?.dataset.introState==='ready');
      await capture('hero');
      const section = async (selector,name,offset=0) => {
        await page.locator(selector).first().evaluate((el,offset)=>{const box=el.parentElement?.classList.contains('pin-spacer')?el.parentElement:el;scrollTo({top:box.getBoundingClientRect().top+scrollY+offset,behavior:'instant'});},offset);
        await pause(850); await capture(name);
      };
      await section('#africa','africa',height*1.9);
      await section('#campaign-spotlights','campaign');
      await section('#campaign-spotlights','campaign_actions',Math.max(0,await page.locator('#campaign-spotlights').evaluate(e=>e.offsetHeight)-height));
      await section('#journeys','acts',width<=780?height*3*.62:height*2.6);
      await section('#curated-tours','tours',width<=780?height*.5:0);
      await section('.gpt-hr','people',100);
      await section('.gpt-process','process',80);
      await section('#top-nomad-standard','trust');
      await section('#top-nomad-standard','trust_photo',Math.max(0,await page.locator('#top-nomad-standard').evaluate(e=>e.offsetHeight)-height));
      await section('#faq','faq');
      await section('#blog','blog');
      await section('#where-next','closing');
      await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight)); await capture('footer');
      await go('/campaigns'); await capture('trips');
      await section('#gpt-trip-catalogue','catalogue');
      for (const slug of slugs) {
        await go('/campaigns/'+slug); await capture(slug+'_hero');
        await section('[data-campaign-deck]',slug+'_deck',height*.6);
        await section('[data-campaign-handled]',slug+'_handled');
        await go('/campaigns/'+slug+'/gallery'); await capture(slug+'_gallery');
      }
      if(width===390) for(const slug of ['china']) {await go('/campaigns/'+slug+'/gallery');await capture(slug+'_gallery');}
      await go('/plan'); await capture('plan');
      await context.close();
      fs.writeFileSync(reportPath,JSON.stringify(report,null,2));
      console.log('Completed',width,height,report.cases.length,'captures');
    }
  } finally { await browser.close(); fs.writeFileSync(reportPath,JSON.stringify(report,null,2)); }
})().catch(error=>{console.error(error);process.exitCode=1;});
