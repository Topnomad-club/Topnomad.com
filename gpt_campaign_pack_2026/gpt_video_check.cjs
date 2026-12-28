const {chromium}=require('../../projects/topnomad/verify/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium-browser',args:['--no-sandbox','--disable-dev-shm-usage']});
 const report=[];
 try {for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  await page.route('**/*',r=>r.request().method()!=='GET'||/posthog\.com/.test(r.request().url())?r.abort():r.continue());
  await page.goto('http://127.0.0.1:3187');
  const result=await page.locator('video').first().evaluate(async v=>{
   v.load();await new Promise((resolve,reject)=>{if(v.readyState>=1)return resolve();v.addEventListener('loadedmetadata',resolve,{once:true});v.addEventListener('error',()=>reject(Error('Video failed')),{once:true});});
   v.currentTime=3;await new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));
   return {source:v.currentSrc,duration:v.duration,width:v.videoWidth,height:v.videoHeight,readyState:v.readyState};
  });
  assert.match(result.source,new RegExp(width===390?'mobile.webm':'desktop.webm'));assert.ok(Math.abs(result.duration-58.2)<.1);assert.ok(result.readyState>=2);report.push({viewport:width,...result});await page.close();
 }}finally{await browser.close();}
 fs.writeFileSync(__dirname+'/gpt_VIDEO_BROWSER_REPORT.json',JSON.stringify(report,null,2)+'\n');console.log('Both responsive videos loaded and decoded successfully.');
})().catch(e=>{console.error(e);process.exitCode=1});
