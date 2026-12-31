import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ids = { distinctId: '11111111-1111-4111-8111-111111111111', sessionId: '22222222-2222-4222-8222-222222222222', attemptId: '33333333-3333-4333-8333-333333333333' };
const configured = { NODE_ENV: 'production', NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: 'phc_unit_fixture', NEXT_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com' };
function runtime({ env = configured, dnt = '0', host = 'www.topnomads.com', flushFails = false, responses = [], consent = { version: 1, analytics: true, advertising: false }, store = new Map() } = {}) {
  const modules = new Map(), after = [], browser = [], server = [], sends = [], clients = [];
  let initConfig, initCount = 0, optedOut = false, flushes = 0;
  const location = { hostname: host, origin: `https://${host}`, pathname: '/plan' };
  const navigator = { doNotTrack: dnt };
  if (consent) store.set('gpt_cookie_choice', JSON.stringify(consent));
  const localStorage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)) };
  const sessionStorage = { ph_test: 'anonymous-id', getItem(key) { return this[key] ?? null; }, setItem(key, value) { this[key] = value; }, removeItem(key) { delete this[key]; } };
  const sdk = {
    init(token, config) { initCount++; initConfig = config; config.loaded(sdk); },
    capture(event, properties) {
      const wire = initConfig.before_send({ event, properties: { ...properties, distinct_id: ids.distinctId, $session_id: ids.sessionId, $current_url: location.origin + location.pathname + '?interest=private-secret', $referrer: 'https://referrer.test/private?email=private-secret', $set: { email: 'private-secret' } } });
      if (wire) browser.push(wire);
    },
    has_opted_out_capturing: () => optedOut, opt_out_capturing: () => { optedOut = true; }, opt_in_capturing: () => { optedOut = false; }, reset() {},
    get_distinct_id: () => ids.distinctId, get_session_id: () => ids.sessionId,
  };
  class NodeClient {
    constructor(token, options) { clients.push({ token, options }); }
    capture(event) { server.push(event); }
    async flush() { flushes++; if (flushFails) throw new Error('mock timeout'); }
  }
  function load(filename) {
    if (modules.has(filename)) return modules.get(filename);
    const module = { exports: {} }; modules.set(filename, module.exports);
    const source = ts.transpileModule(readFileSync(filename, 'utf8'), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    function localRequire(name) {
      if (name === 'posthog-js') return { __esModule: true, default: sdk };
      if (name === 'posthog-node') return { PostHog: NodeClient };
      if (name === 'next/server') return { after: callback => after.push(callback) };
      if (name === 'next/headers') return { headers: async () => new Headers({ 'x-forwarded-for': '192.0.2.1' }) };
      if (name.startsWith('@/') || name.startsWith('.')) {
        const base = name.startsWith('@/') ? resolve(root, name.slice(2)) : resolve(dirname(filename), name);
        const path = [base + '.ts', base + '.tsx'].find(existsSync);
        assert.ok(path, name); return load(path);
      }
      return require(name);
    }
    const fetch = async (url, options) => {
      assert.equal(url, 'https://api.resend.com/emails');
      sends.push(JSON.parse(options.body));
      const response = responses.shift();
      if (response instanceof Error) throw response;
      assert.ok(response, 'Unexpected request'); return response;
    };
    vm.runInThisContext(`(function(require,module,exports,window,navigator,crypto,process,fetch,console,localStorage,sessionStorage){${source}\n})`, { filename })(
      localRequire, module, module.exports, { location, dispatchEvent() {} }, navigator, { randomUUID: () => ids.attemptId }, { env }, fetch, { error() {}, warn() {}, info() {} }, localStorage, sessionStorage,
    );
    modules.set(filename, module.exports); return module.exports;
  }
  return { load: name => load(resolve(root, name)), browser, server, sends, clients, location, navigator, sessionStorage,
    set optedOut(value) { optedOut = value; }, get config() { return initConfig; }, get initCount() { return initCount; }, get flushes() { return flushes; },
    async completeAfter() { while (after.length) await after.shift()(); },
  };
}
const schemaPath = 'components/gpt_analytics/gpt_posthogSchema.ts';
const clientPath = 'components/gpt_analytics/gpt_posthogClient.ts';
const serverPath = 'components/gpt_analytics/gpt_posthogServer.ts';

test('wire sanitizer removes answers, attributes, query strings, hashes and person properties', () => {
  const { sanitizePosthogEvent } = runtime().load(schemaPath);
  const event = sanitizePosthogEvent({ event: 'plan_validation_failed', properties: {
    form: 'plan_your_trip', request_type: 'trip', stage: 2, field_ids: ['email', 'private-secret'],
    name: 'private-secret', email: 'private-secret', phone: 'private-secret', budget_tier: '$20k', notes: 'private-secret',
    $current_url: 'https://www.topnomads.com/plan?interest=private-secret#private-secret',
    $initial_current_url: 'https://www.topnomads.com/plan?email=private-secret',
    $session_entry_url: 'https://www.topnomads.com/plan?dest=private-secret',
    $referrer: 'https://external.test/private-secret?q=private-secret',
    $elements: [{ text: 'private-secret', attr__href: 'https://wa.me/?text=private-secret' }],
    $set: { email: 'private-secret' }, $set_once: { name: 'private-secret' }, $input_value: 'private-secret',
  } });
  assert.doesNotMatch(JSON.stringify(event), /private-secret|budget_tier|\$elements|\$set|\$input_value/);
  assert.equal(event.properties.$current_url, 'https://www.topnomads.com/plan');
  assert.equal(event.properties.$referrer, 'https://external.test');
  assert.deepEqual(event.properties.field_ids, ['email']);
  assert.equal(sanitizePosthogEvent({ event: 'unapproved_event', properties: {} }), null);
});

test('anonymous identity linking refuses names, emails, arbitrary IDs and incomplete contexts', () => {
  const { readAnalyticsContext } = runtime().load(schemaPath);
  assert.deepEqual(readAnalyticsContext(ids), ids);
  for (const patch of [{ distinctId: 'person@example.test' }, { sessionId: 'private-secret' }, { attemptId: '' }]) assert.equal(readAnalyticsContext({ ...ids, ...patch }), undefined);
  assert.equal(readAnalyticsContext(null), undefined);
});

test('browser initializes once, records one pageview per pathname and keeps form autocapture/replay off', async () => {
  const run = runtime(); const api = run.load(clientPath);
  api.capturePosthog('plan_form_viewed', { form: 'plan_your_trip', email: 'private-secret' });
  await Promise.all([api.initializePosthog(), api.initializePosthog()]);
  api.capturePageview('/plan?interest=private-secret');
  assert.equal(run.initCount, 1);
  assert.equal(run.browser.filter(event => event.event === '$pageview').length, 1);
  assert.equal(run.browser.filter(event => event.event === 'plan_form_viewed').length, 1);
  assert.equal(run.config.capture_pageview, false);
  assert.equal(run.config.capture_pageleave, true);
  assert.equal(run.config.disable_session_recording, true);
  assert.ok(run.config.autocapture.css_selector_ignorelist.includes('form'));
  assert.deepEqual(run.config.autocapture.capture_value_css_selector_allowlist, []);
  assert.equal(run.config.person_profiles, 'never');
  assert.equal(run.config.persistence, 'sessionStorage');
  assert.equal(run.config.api_host, '/gpt_beacon');
  assert.equal(run.config.ui_host, 'https://eu.posthog.com');
  run.location.pathname = '/campaigns'; api.capturePageview('/campaigns'); api.capturePageview('/campaigns');
  assert.equal(run.browser.filter(event => event.event === '$pageview').length, 2);
  assert.deepEqual(api.getAnalyticsContext(), ids);
  assert.doesNotMatch(JSON.stringify(run.browser), /private-secret/);
});

test('missing configuration, DNT, unapproved hosts and opt-out never capture or break the page', async () => {
  for (const options of [{ env: {} }, { dnt: '1' }, { host: 'preview.vercel.app' }, { host: 'localhost' }]) {
    const run = runtime(options); const api = run.load(clientPath);
    await api.initializePosthog(); api.capturePosthog('plan_form_started', { form: 'plan_your_trip' });
    assert.equal(api.getAnalyticsContext(), undefined); assert.equal(run.initCount, 0); assert.deepEqual(run.browser, []);
  }
  const run = runtime(); const api = run.load(clientPath); await api.initializePosthog(); run.optedOut = true;
  const before = run.browser.length; api.capturePosthog('plan_form_started'); api.capturePageview('/campaigns');
  assert.equal(run.browser.length, before); assert.equal(api.getAnalyticsContext(), undefined);
});

test('analytics waits for a yes, stops on withdrawal and starts again on a new yes', async () => {
  for (const consent of [null, { version: 1, analytics: false, advertising: true }, { version: 0, analytics: true, advertising: true }]) {
    const app = runtime({ consent }), client = app.load(clientPath);
    client.capturePosthog('cta_click', { location: '/' });
    assert.equal(await client.initializePosthog(), undefined);
    assert.equal(app.initCount, 0); assert.equal(app.browser.length, 0); assert.equal(client.getAnalyticsContext(), undefined);
  }
  const app = runtime({ consent: null }), client = app.load(clientPath), { saveConsent } = app.load('components/gpt_analytics/gpt_consent.ts');
  saveConsent({ analytics: true, advertising: false }); await client.initializePosthog();
  assert.equal(app.initCount, 1); assert.equal(app.browser.length, 1);
  saveConsent({ analytics: false, advertising: false }); client.applyPosthogConsent();
  client.capturePosthog('cta_click', { location: '/' }); client.capturePageview('/plan');
  assert.equal(app.browser.length, 1); assert.equal(app.sessionStorage.ph_test, undefined);
  saveConsent({ analytics: true, advertising: false }); client.applyPosthogConsent(); client.capturePosthog('cta_click', { location: '/' });
  assert.equal(app.browser.length, 2);
});

test('the newsletter popup shows once a session, rests seven days after closing and never returns after signup', () => {
  const day = 86_400_000, visit = store => runtime({ store }).load('components/gpt_newsletterMemory.ts');
  const store = new Map(), first = visit(store);
  assert.equal(first.newsletterPopupDue(day), true); first.rememberNewsletter('shown', day); assert.equal(first.newsletterPopupDue(day), false);
  first.rememberNewsletter('dismissed', 100 * day);
  assert.equal(visit(store).newsletterPopupDue(106 * day), false); assert.equal(visit(store).newsletterPopupDue(108 * day), true);
  first.rememberNewsletter('subscribed'); first.rememberNewsletter('dismissed', 1);
  assert.equal(visit(store).newsletterPopupDue(9999 * day), false);
});

test('server captures after response, isolates identities and reuses the client without shutdown', async () => {
  const run = runtime(); const { captureFormServer } = run.load(serverPath);
  captureFormServer(ids, 'plan_delivery_result', { delivered: false, reason: 'not_configured', name: 'private-secret' });
  const second = { ...ids, distinctId: '44444444-4444-4444-8444-444444444444' };
  captureFormServer(second, 'plan_delivery_result', { delivered: true });
  assert.equal(run.server.length, 0);
  await run.completeAfter();
  assert.equal(run.clients.length, 1); assert.equal(run.flushes, 2);
  assert.deepEqual(run.server.map(event => event.distinctId), [ids.distinctId, second.distinctId]);
  assert.deepEqual(run.server[0].options, { process_person_profile: false });
  assert.equal(run.server[0].properties.$session_id, ids.sessionId);
  assert.doesNotMatch(JSON.stringify(run.server), /private-secret/);
});

test('analytics flush failure and malformed context cannot fail form work', async () => {
  const run = runtime({ flushFails: true }); const { captureFormServer } = run.load(serverPath);
  captureFormServer(ids, 'plan_delivery_result', { delivered: true });
  await assert.doesNotReject(run.completeAfter());
  captureFormServer({ ...ids, distinctId: 'a@example.test' }, 'plan_delivery_result', {});
  captureFormServer(undefined, 'plan_delivery_result', {});
  await run.completeAfter(); assert.equal(run.server.length, 1);
});

function requestFor(run) {
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const answers = {};
  for (const stage of [0, 1]) for (const field of config.fieldsFor('trip', stage, answers)) {
    if (!field.required || answers[field.id]) continue;
    answers[field.id] = field.type === 'countries' ? ['Japan'] : field.type === 'checkboxes' ? [field.options[0]]
      : field.type === 'select' ? field.options[0] : field.type === 'budget' ? '$2k-$5k' : field.type === 'number' ? '2' : 'Not decided yet';
  }
  return { path: 'trip', answers, contact: { name: 'private-secret', email: 'traveller@example.test', consent: 'yes', channel: 'Email' }, context: {}, company: '', telemetry: ids, submissionId: '11ee1111-2222-4333-8444-555555555555' };
}

test('validated requests and truthful provider outcomes are captured separately without personal answers', async () => {
  for (const [responses, key, status, route] of [[[], '', 'failed', 'unavailable'], [[Response.json({ id: 'mail-id' })], 'test-only', 'accepted', 'primary'], [[Response.json({}, { status: 503 })], 'test-only', 'unconfirmed', 'failed'], [[new Error('offline')], 'test-only', 'unconfirmed', 'failed']]) {
    const run = runtime({ env: { ...configured, RESEND_API_KEY: key }, responses });
    const result = await run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan(requestFor(run));
    assert.equal(result.status, status);
    await run.completeAfter();
    assert.deepEqual(run.server.map(event => event.event), ['plan_request_validated', 'plan_delivery_result']);
    assert.equal(run.server[1].properties.status, status); assert.equal(run.server[1].properties.delivery_route, route);
    assert.doesNotMatch(JSON.stringify(run.server), /private-secret|traveller@example|Japan|\$2k/);
  }
});

test('validation rejects are visible without being counted as completed requests', async () => {
  const run = runtime(); const request = requestFor(run); request.contact.consent = '';
  const result = await run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan(request);
  assert.equal(result.status, "invalid"); await run.completeAfter();
  assert.deepEqual(run.server.map(event => event.event), ['plan_request_rejected']);
  assert.deepEqual(run.server[0].properties.field_ids, ['consent']);
  assert.equal(run.sends.length, 0);
});

test('web analytics keeps domains and scroll depth but never paths, queries or free text in them', () => {
  const { sanitizePosthogEvent } = runtime().load('components/gpt_analytics/gpt_posthogSchema.ts');
  const { properties } = sanitizePosthogEvent({ event: '$pageleave', properties: {
    $host: 'www.topnomads.com', $referring_domain: 'www.google.com', $session_entry_referring_domain: '$direct', $session_entry_host: 'x.test/?q=secret',
    $prev_pageview_pathname: '/private/secret', $prev_pageview_duration: 12.5, $prev_pageview_max_scroll_percentage: 0.8, $prev_pageview_last_scroll: 'secret', $title: 'secret',
  } });
  assert.equal(properties.$host, 'www.topnomads.com'); assert.equal(properties.$referring_domain, 'www.google.com');
  assert.equal(properties.$session_entry_referring_domain, '$direct'); assert.equal(properties.$prev_pageview_pathname, '/other');
  assert.equal(properties.$prev_pageview_duration, 12.5); assert.equal(properties.$prev_pageview_max_scroll_percentage, 0.8);
  assert.doesNotMatch(JSON.stringify(properties), /secret/);
});

test('accepting after an earlier refusal in the same browser records visits again', async () => {
  const run = runtime(); run.optedOut = true;
  await run.load(clientPath).initializePosthog();
  assert.deepEqual(run.browser.map(event => event.event), ['$pageview']);
  const refused = runtime({ consent: { version: 1, analytics: false, advertising: false } }); refused.optedOut = true;
  await refused.load(clientPath).initializePosthog();
  assert.equal(refused.browser.length, 0);
});
