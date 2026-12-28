import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const base = 'http://127.0.0.1:3187';
const manifest = JSON.parse(readFileSync(new URL('gpt_ASSET_MANIFEST.json', import.meta.url)));
const report = [];
for (const item of manifest) {
  const response = await fetch(base + '/campaigns/' + item.slug, { headers: { 'x-gpt-test-country': item.slug.includes('seoul') ? 'US' : 'NG' }, redirect: 'manual' });
  assert.equal(response.status, 200, item.slug);
  const raw = await response.text();
  const html = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  assert.ok(html.includes('https://www.topnomads.com/campaigns/' + item.slug), 'Canonical missing');
  assert.ok(!html.includes(item.flyer), 'Flyer should not be displayed');
  assert.doesNotMatch(html, /gpt-campaign-flyer-heading/);
  assert.match(html, /Visa decisions rest with each embassy/);
  assert.doesNotMatch(html, /undefined|NaN|null days|—/);
  if (item.slug.includes('seoul')) assert.match(html, /independent of the (?:World Youth Day|WYD) organisers/);
  const image = await fetch(base + item.flyer);
  assert.equal(image.status, 200); assert.match(image.headers.get('content-type'), /image\/webp/);
  if (item.slug === 'canton-fair-2027') {
    assert.match(html, /₦300,000/); assert.match(html, /₦600,000/); assert.match(html, /type=visa/); assert.match(html, /dest=China/);
    assert.match(html, /Embassy fees are extra/);
  }
  if (item.slug.includes('retreat')) assert.doesNotMatch(html, /data-service-count/);
  report.push({ slug: item.slug, route: '200', flyerAsset: '200, retained source only', flyerSection: 'removed', canonical: 'correct', disclaimer: 'present' });
}
const catalogue = await (await fetch(base + '/campaigns')).text();
assert.equal((catalogue.match(/data-trip-card=/g) ?? []).length, 13);
for (const [oldPath, target] of [['/campaigns/cancun-cabo-san-lucas', '/campaigns/cancun-cabo'], ['/campaigns/cancun-cabo-san-lucas/gallery', '/campaigns/cancun-cabo/gallery']]) {
  const response = await fetch(base + oldPath, { redirect: 'manual' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), target);
}
const china = (await (await fetch(base + '/campaigns/china')).text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
assert.doesNotMatch(china, /Canton Fair|520,000|520000/);
for (const price of ['3,900,000', '780,000', '2,600,000', '4,420,000']) assert.ok(china.includes(price));
const qr = JSON.parse(readFileSync(new URL('gpt_QR_AUDIT.json', import.meta.url)));
assert.ok(qr.length === 13 && qr.every(item => item.decoded === item.expected));
writeFileSync(new URL('gpt_HTTP_REPORT.json', import.meta.url), JSON.stringify({ campaigns: report, count: 13, aliases: 'passed', chinaRecurringServices: 'four offers, no Canton or 520k', suppliedQrs: '13 decoded matches' }, null, 2));
console.log('13 campaign pages, 13 flyers, QR targets, aliases and China service separation passed.');
