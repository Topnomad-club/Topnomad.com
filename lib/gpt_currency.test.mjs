import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import * as money from "./gpt_currency.ts";

// Test-only rates, not a production rate table. Network is stubbed throughout.
const now = Date.now();
const payload = () => ({ result: "success", base_code: "USD", time_last_update_unix: Math.floor(now / 1000), rates: { USD: 1, NGN: 1500, EUR: .9, CNY: 7, GBP: .8, JPY: 150, GMD: 70 } });
const market = () => money.validateMarketRates(payload(), now);

test("country mapping covers required markets, euro-area Bulgaria, and USD fallback", () => {
  for (const [country, expected] of [["NG","NGN"],["US","USD"],["DE","EUR"],["FR","EUR"],["BG","EUR"],["CN","CNY"],["GB","GBP"],["GM","GMD"],["TH","THB"],["CA","CAD"],["JP","JPY"],["ZZ","USD"],["","USD"],[null,"USD"],["constructor","USD"],[" ng ","NGN"]]) assert.equal(money.currencyForCountry(country), expected);
  assert.equal(money.supportedCurrency("usd"), "USD");
  assert.equal(money.supportedCurrency("__proto__"), null);
});
test("rate validation rejects stale, future, malformed and missing-NGN responses", () => {
  for (const data of [null, {}, {...payload(),result:"error"}, {...payload(),base_code:"EUR"}, {...payload(),time_last_update_unix:(now-money.RATE_MAX_AGE_MS-1000)/1000}, {...payload(),time_last_update_unix:(now+11*60*1000)/1000}, {...payload(),rates:{USD:1}}, {...payload(),rates:{USD:1,NGN:0}}, {...payload(),rates:{USD:2,NGN:1500}}, {...payload(),rates:{USD:1,NGN:NaN}}]) assert.throws(() => money.validateMarketRates(data, now));
  assert.equal(market().rates.NGN, 1500);
});
test("NGN, USD, EUR, CNY and zero-decimal currencies convert from the same base", () => {
  for (const [code, expected] of [["NGN","₦6,500,000"],["USD","$4,333.33"],["EUR","€3,900.00"],["CNY","CN¥30,333.33"],["JPY","¥650,000"]]) {
    const pricing = money.pricingForCurrency(code, market());
    assert.equal(money.formatPrice(6500000, pricing), expected);
    assert.deepEqual(Object.keys(pricing).sort(), ["currency","ngnRate","updatedAt","usdRate"]);
  }
  assert.equal(money.formatPrice(2000, money.pricingForCurrency("NGN",market()), "USD"), "₦3,000,000");
});
test("unknown or missing target currency uses real USD conversion, never relabelled NGN", () => {
  assert.equal(money.pricingForCurrency("invalid",market()).currency,"USD");
  assert.equal(money.formatPrice(6500000,money.pricingForCurrency("MXN",market())),"$4,333.33");
  assert.equal(money.formatPrice(6500000,money.pricingForCurrency("USD",null)),"Price on request");
  assert.equal(money.formatPrice(6500000,money.pricingForCurrency("NGN",null)),"₦6,500,000");
  assert.equal(money.formatPrice(2000,money.pricingForCurrency("USD",null),"USD"),"$2,000.00");
});
test("local budget entry roundtrips canonical NGN without drifting or rejecting decimals", () => {
  for (const code of ["NGN","USD","EUR","CNY","JPY"]) {
    const pricing = money.pricingForCurrency(code,market());
    const local = String(money.convertedAmount(6500000,"NGN",pricing));
    const canonical = money.baseBudget(local,pricing);
    assert.equal(money.displayBudget(canonical,pricing),local);
  }
  const usd = money.pricingForCurrency("USD",market());
  for (const bad of ["-1","Infinity","1e9","hello","99999999999999999"]) assert.equal(money.baseBudget(bad,usd),"");
  assert.equal(money.baseBudget("5000",money.USD_PRICING),"");
  assert.equal(money.convertedAmount(Infinity,"NGN",usd),null);
});

function server(fetcher, { country = "US", env = { VERCEL: "1" } } = {}) {
  const require = createRequire(import.meta.url);
  const ts = require("typescript");
  const filename = new URL("./gpt_currencyServer.ts", import.meta.url);
  const source = ts.transpileModule(readFileSync(filename,"utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = {exports:{}};
  const request = new Headers({ "x-vercel-ip-country":country, "x-trusted-country":country });
  const localRequire = id => id === "server-only" ? {} : id === "react" ? {cache:fn=>fn}
    : id === "next/headers" ? {headers:async()=>request} : id === "./gpt_currency" ? money : require(id);
  vm.runInThisContext(`(function(require,module,exports,fetch,process,console){${source}\n})`)(localRequire,module,module.exports,fetcher,{env},{warn:()=>{}});
  return module.exports;
}
test("server fetch uses fixed HTTPS source, hourly shared cache, and bounded timeout", async () => {
  const api = server(async (url, options) => {
    assert.equal(url,"https://open.er-api.com/v6/latest/USD");
    assert.equal(options.next.revalidate,3600); assert.ok(options.signal instanceof AbortSignal);
    return {ok:true,json:async()=>payload()};
  });
  assert.equal((await api.getCurrencyPricing()).currency,"USD");
});
test("geo header is trusted on Vercel or explicitly configured proxy, not by default elsewhere", async () => {
  const fetcher = async()=>({ok:true,json:async()=>payload()});
  for(const [options,expected] of [[{country:"NG"},"NGN"],[{country:"DE"},"EUR"],[{country:"CN"},"CNY"],[{country:"NG",env:{}},"USD"],[{country:"NG",env:{GPT_TRUSTED_COUNTRY_HEADER:"x-trusted-country"}},"NGN"],[{country:"ZZ"},"USD"]]) assert.equal((await server(fetcher,options).getCurrencyPricing()).currency,expected);
});
test("transient failures retain a validated snapshot and cold failures never fabricate rates", async () => {
  let healthy = true;
  const api = server(async()=>{if(!healthy) throw new Error("Offline"); return {ok:true,json:async()=>payload()};});
  const first = await api.getMarketRates(); healthy = false;
  assert.deepEqual(await api.getMarketRates(),first);
  assert.equal(await server(async()=>({ok:false,status:429})).getMarketRates(),null);
  assert.equal(await server(async()=>({ok:true,json:async()=>({result:"error"})})).getMarketRates(),null);
});
