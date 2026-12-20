import test from "node:test";
import assert from "node:assert/strict";

// Production HTTP only: no browser, screenshot, message or API submission.
const base=process.env.GPT_V1_VERIFY_URL??"http://localhost:3157";
const slugs=["thailand-malaysia-singapore","thailand-cambodia-vietnam","cancun-cabo-san-lucas"];
async function page(path,status=200){
  // This regression suite exercises the original NGN pricing contract. Currency
  // market coverage is tested separately by gpt_currency_http.test.mjs.
  const response=await fetch(new URL(path,base),{headers:{"x-gpt-test-country":"NG"},redirect:"manual",signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,status,path);
  const raw=await response.text();
  const html=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,"").replace(/<!--[\s\S]*?-->/g,"");
  assert.doesNotMatch(html,/Internal Server Error|Application error:/);
  return{response,html,raw};
}
test("v1 catalogue has three packages, real logo, original footer and sales-only exits",async()=>{
  const{html,raw}=await page("/campaigns");
  assert.equal((html.match(/<article\b/g)??[]).length,3);
  assert.match(html,/Trips worth making/);assert.match(html,/3 trips found/);assert.match(html,/logo-h-color/);
  for(const slug of slugs)assert.ok(html.includes(`href="/campaigns/${slug}"`));
  assert.match(html,/<footer[^>]*id="footer"/);assert.match(html,/Instagram/);
  assert.doesNotMatch(raw,/gallery/i);assert.doesNotMatch(html,/₦5,500,000|December 2026|—/);
});
test("production filters and budget validation work in server-rendered HTML",async()=>{
  for(const[query,count]of[["q=Cancun",1],["country=Mexico",1],["country=Malaysia",1],["region=Asia",2],["region=Africa",0],["country=Mexico&region=Asia",0],["max=6499999",0],["min=6500000&max=6500000",3],["sort=price-high",3]]){
    const{html}=await page(`/campaigns?${query}`);
    assert.equal((html.match(/<article\b/g)??[]).length,count,query);
    assert.ok(html.includes(`${count} ${count===1?"trip":"trips"} found`));
    if(!count){assert.match(html,/No trips match/);assert.match(html,/disabled="">Plan a special trip/);}
  }
  assert.match((await page("/campaigns?min=7000000&max=6000000")).html,/Minimum budget must not exceed maximum budget/);
});
test("each current sales page has correct price, minimal Back, request form, complete deck and footer",async()=>{
  for(const[index,slug]of slugs.entries()){
    const{html,raw}=await page(`/campaigns/${slug}`);
    assert.match(html,/₦6,500,000/);assert.match(html,/per person/);
    assert.ok(/<a(?=[^>]*id="gpt-campaign-brand-link")(?=[^>]*href="\/")[^>]*>/.test(html),"Exact logo links home");
    assert.ok(/<a(?=[^>]*id="gpt-campaign-back")(?=[^>]*href="\/campaigns")[^>]*>/.test(html),"Back has a useful initial destination");
    assert.equal((html.match(/data-campaign-card="true"/g)??[]).length,index===2?3:4);
    assert.match(html,/Just one destination/);assert.match(html,/Separate quote/);
    assert.match(html,/<form[^>]*action="https:\/\/wa.me\/2349124868201"[^>]*method="get"/);
    assert.match(html,/Not what you had in mind/);assert.match(html,/<footer/);
    assert.doesNotMatch(raw,/gallery|returnToSource/i);
    assert.doesNotMatch(html,/All trips|Back to home|An earlier campaign|50% deposit|1 December|₦5,500,000|\b1 days\b|—/);
  }
});
test("homepage ends Story with invitation/footer and has no removed section DOM",async()=>{
  const{html,raw}=await page("/");
  for(const id of["story","enquire","footer"])assert.ok(html.includes(`id="${id}"`));
  for(const id of["route","tours","groups","academy","services","blog","journal","faq"])assert.ok(!html.includes(`id="${id}"`),id);
  assert.ok(html.indexOf('id="story"')<html.indexOf('id="enquire"'));
  assert.ok(html.indexOf('id="enquire"')<html.indexOf('id="footer"'));
  assert.match(html,/We started by solving this for our own circle/);assert.match(html,/Tell us what you/);
  assert.match(html,/href="\/campaigns"/);assert.doesNotMatch(raw,/gallery/i);
});
test("Trips alias, historical campaign and missing routes resolve intentionally",async()=>{
  const alias=await page("/trips",308);assert.equal(alias.response.headers.get("location"),"/campaigns");
  const historical=await page("/campaigns/singapore-thailand-december-2026",307);
  assert.equal(historical.response.headers.get("location"),"/campaigns/thailand-malaysia-singapore");
  await page("/campaigns/no-such-package",404);
  for(const slug of slugs)await page(`/campaigns/${slug}/gallery`,404);
});
test("existing application and enquiry endpoints respond without sending requests",async()=>{
  const application=await page("/apply");
  assert.match(application.html,/<input\b/);
  const enquiry=await page("/enquire");
  // The existing enquiry route uses useSearchParams inside a null Suspense
  // fallback. Its controls are client-rendered, not part of the HTTP document.
  // Do not mistake that pre-existing boundary for a migrated form regression.
  assert.match(enquiry.html,/<title>Enquire: Top Nomad/);
});
test("all campaign media and actual logos are served, including optimized image response",async()=>{
  for(const asset of["/brand/logo-h-color.png","/brand/mark-white.png","/assets/gpt_campaign_singapore_hero.webp","/assets/gpt_campaign_thailand_journey.jpg","/assets/gpt_campaign_singapore_journey.jpg","/assets/gpt_package_01_malaysia_support.webp","/assets/gpt_package_02_cambodia_support.webp","/assets/gpt_package_02_vietnam_cover.webp","/assets/gpt_package_03_cabo_cover.webp","/assets/gpt_package_03_cancun_support.webp"]){
    const response=await fetch(new URL(asset,base));assert.equal(response.status,200,asset);assert.match(response.headers.get("content-type"),/^image\//);assert.ok((await response.arrayBuffer()).byteLength>1000);
  }
  const optimized=await fetch(new URL("/_next/image?url=%2Fassets%2Fgpt_package_02_vietnam_cover.webp&w=640&q=78",base));
  assert.equal(optimized.status,200);assert.match(optimized.headers.get("content-type"),/^image\//);
});
