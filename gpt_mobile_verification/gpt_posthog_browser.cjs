const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

function unpack(request) {
  let buffer = request.postDataBuffer();
  if (!buffer) return null;
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) buffer = zlib.gunzipSync(buffer);
  const text = buffer.toString();
  try { return JSON.parse(text); } catch {}
  const data = new URLSearchParams(text).get('data');
  if (!data) return null;
  try { return JSON.parse(data); } catch {}
  try { return JSON.parse(Buffer.from(data, 'base64').toString()); } catch {}
  return null;
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const blocked of [false, true]) {
      // Only the isolated wire test presents a normal UA. SDK bot filtering
      // stays enabled in production, and all ingestion is intercepted here.
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
        Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
      });
      const page = await context.newPage();
      const events = [], undecoded = [], errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', async route => {
        const request = route.request(); const url = new URL(request.url());
        if (url.pathname.startsWith('/gpt_beacon/')) {
          if (blocked) return route.abort();
          if (!['GET', 'HEAD'].includes(request.method())) {
            const payload = unpack(request);
            if (payload) {
              const batch = Array.isArray(payload) ? payload : payload.batch ?? payload.events ?? [payload];
              events.push(...batch);
            } else undecoded.push({ path: url.pathname, contentType: request.headers()['content-type'], bytes: request.postDataBuffer()?.length });
          }
          if (url.pathname.startsWith('/gpt_beacon/static/') || url.pathname.endsWith('.js')) return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
          return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 1, featureFlags: {}, featureFlagPayloads: {}, supportedCompression: [] }) });
        }
        if (/posthog\.com$/.test(url.hostname)) return route.abort();
        if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
        return route.continue();
      });
      try {
        await page.goto('http://127.0.0.1:3187/plan?type=trip&interest=PRIVATE_QUERY_SENTINEL');
        await page.waitForTimeout(1200);
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.getByRole('alert').filter({ hasText: 'A few details need checking' }).waitFor();
        await page.locator('#gpt_plan_destination').selectOption('Japan');
        await page.locator('#gpt_plan_departure').selectOption('Nigeria');
        await page.locator('#gpt_plan_timing').check();
        await page.locator('#gpt_plan_flexibility').selectOption('Flexible');
        await page.locator('#gpt_plan_travellers').fill('2');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.locator('#gpt_plan_travellerType').selectOption({ index: 1 });
        await page.locator('#gpt_plan_tripPurpose').selectOption({ index: 1 });
        await page.locator('#gpt_plan_budget').selectOption('$2k-$5k');
        await page.locator('#gpt_plan_support_first').check();
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.locator('#gpt_plan_name').fill('PRIVATE_NAME_SENTINEL');
        await page.locator('#gpt_plan_email').fill('private-email-sentinel@example.test');
        await page.locator('#gpt_plan_consent').check();
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.getByRole('heading', { name: 'Review your request.', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Send request', exact: true }).click();
        await page.getByRole('alert').filter({ hasText: 'We could not confirm delivery' }).waitFor();
        assert.equal(await page.getByRole('button', { name: 'Send request', exact: true }).isEnabled(), true);
        await page.waitForTimeout(4000);
        const names = events.map(event => event.event).filter(Boolean);
        if (!blocked) {
          assert.ok(names.includes('$pageview'), 'SDK pageview did not reach the mocked wire: ' + JSON.stringify(undecoded));
          for (const name of ['plan_form_viewed', 'plan_form_started', 'plan_validation_failed', 'plan_step_completed', 'plan_submit_attempted', 'plan_submit_failed']) assert.ok(names.includes(name), name + ' missing');
          assert.equal(names.filter(name => name === '$pageview').length, 1);
          assert.equal(events.filter(event => event.event === 'plan_step_completed').length, 3);
          assert.equal(events.filter(event => event.event === 'plan_form_started').length, 1);
          assert.doesNotMatch(JSON.stringify(events), /PRIVATE_QUERY_SENTINEL|PRIVATE_NAME_SENTINEL|private-email-sentinel|\$2k-\$5k|Japan/);
        } else assert.equal(events.length, 0);
        assert.deepEqual(errors, []);
        report.push({ blocked, events: names, decodedPayloads: events.length, undecoded, formReview: 'passed', failedSendRetry: 'passed', noPersonalAnswersOnWire: true, errors });
        console.log(JSON.stringify(report.at(-1)));
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_posthog_browser_report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
