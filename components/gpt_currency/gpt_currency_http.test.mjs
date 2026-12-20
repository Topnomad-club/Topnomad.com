import test from "node:test";
import assert from "node:assert/strict";

// Production HTTP checks, not browser automation. Test server must opt into
// GPT_TRUSTED_COUNTRY_HEADER=x-gpt-test-country. Never configure that on public hosting.
const base = process.env.GPT_V1_VERIFY_URL ?? "http://localhost:3157";
const slugs = ["thailand-malaysia-singapore","thailand-cambodia-vietnam","cancun-cabo-san-lucas"];
async function page(path,country) {
  const response = await fetch(new URL(path,base),{headers:country?{"x-gpt-test-country":country}:{},signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200,path);
  const raw=await response.text();
  const html=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,"").replace(/<!--[\s\S]*?-->/g,"");
  assert.doesNotMatch(html,/Internal Server Error|Application error:/);
  return {html,response};
}
function price(html) {
  const match=html.match(/data-gpt-currency="([A-Z]+)"[^>]*>([^<]+)<\/span>/);
  assert.ok(match,"A rendered, currency-labelled price must exist");
  assert.notEqual(match[2],"Price on request","Live market-rate fetch should succeed for this integration run");
  return {code:match[1],text:match[2],amount:Number(match[2].replace(/[^\d.]/g,""))};
}
test("successive countries receive correct server-side currency without shared-country cache leakage",async()=>{
  for (const[country,code]of [["NG","NGN"],["US","USD"],["DE","EUR"],["CN","CNY"],["BG","EUR"],["NG","NGN"],["ZZ","USD"],[undefined,"USD"]]) {
    const{html,response}=await page("/campaigns",country);
    assert.equal(price(html).code,code);
    assert.equal((html.match(new RegExp(`data-gpt-currency="${code}"`,"g"))??[]).length,4);
    assert.ok(!response.headers.get("cache-control")?.includes("public"));
    assert.match(html,/Rates by Exchange Rate API/); assert.doesNotMatch(html,/gallery|—/i);
    assert.doesNotMatch(html,/Prices shown in|Estimated conversion|Rates dated|payment quote/);
    assert.match(html,/<footer\b[\s\S]*Rates by Exchange Rate API[\s\S]*<\/footer>/);
    if(code==="NGN") assert.equal(price(html).text,"₦6,500,000");
  }
});
test("each sales offer and full-journey summary agree with the catalogue currency and price",async()=>{
  for(const country of ["NG","US","DE","CN"]) {
    const expected=price((await page("/campaigns",country)).html);
    for(const slug of slugs) {
      const{html}=await page(`/campaigns/${slug}`,country);
      assert.deepEqual(price(html),expected);
      assert.equal((html.match(new RegExp(`data-gpt-currency="${expected.code}"`,"g"))??[]).length,2);
      assert.match(html,/Just one destination/); assert.match(html,/Separate quote/);
      assert.match(html,/wa.me\/2349124868201/); assert.doesNotMatch(html,/gallery|—/i);
    }
  }
});
test("native local-currency budget GET handles exact bounds, below-budget and legacy NGN links",async()=>{
  for(const country of ["NG","US","DE","CN"]) {
    const visible=price((await page("/campaigns",country)).html);
    const exact=new URLSearchParams({budgetCurrency:visible.code,min:String(visible.amount),max:String(visible.amount)});
    const{html}=await page(`/campaigns?${exact}`,country);
    assert.match(html,/3 trips found/); assert.equal((html.match(/<article\b/g)??[]).length,3);
    const below=new URLSearchParams({budgetCurrency:visible.code,max:String(visible.amount-1)});
    assert.match((await page(`/campaigns?${below}`,country)).html,/0 trips found/);
    assert.match((await page("/campaigns?min=6500000&max=6500000",country)).html,/3 trips found/);
  }
});
test("search, zero results, ordering and no-gallery regression remain intact",async()=>{
  for(const[query,count]of [["q=Cancun",1],["region=Asia",2],["region=Africa",0],["country=Mexico&region=Asia",0],["sort=price-high",3]]) {
    const{html}=await page(`/campaigns?${query}`,"DE");
    assert.equal((html.match(/<article\b/g)??[]).length,count);
  }
  assert.match((await page("/campaigns?min=7000000&max=6000000","US")).html,/Minimum budget must not exceed maximum budget/);
});
test("application responds and homepage stays free of personalized-price loading",async()=>{
  const home=await page("/","NG");
  assert.match(home.html,/We started by solving this for our own circle/);
  assert.doesNotMatch(home.html,/Rates by Exchange Rate API/);
  assert.match((await page("/apply","NG")).html,/<input\b/);
});
