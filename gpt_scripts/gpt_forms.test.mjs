import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ts = require('typescript');
const React = require('react');
const submissionId = '11ee1111-2222-4333-8444-555555555555';
const pricing = { currency: 'NGN', ngnRate: 1, usdRate: 1500, updatedAt: null };

// Execute actual handlers and validators with a small hook host. This is not
// browser/layout coverage. All delivery and framework boundaries are mocked.
function runtime({ responses = [], env = {}, subscribe, submitPlan, runEffects = false } = {}) {
  const cache = new Map(), sent = [], slots = [], afterWork = [];
  const effects = [];
  let cursor = 0;
  const hooks = { ...React,
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial;
      return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
    useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
    useMemo(fn) { cursor++; return fn(); },
    useId() { cursor++; return 'gpt-test'; },
    useEffect(fn, deps) {
      const i = cursor++;
      if (runEffects && (!slots[i] || deps?.some((value, index) => value !== slots[i][index]))) {
        slots[i] = deps;
        effects.push(fn);
      }
    }, useLayoutEffect() {},
    startTransition(fn) { return fn(); },
  };
  function load(file) {
    if (cache.has(file)) return cache.get(file);
    const module = { exports: {} };
    cache.set(file, module.exports);
    const code = ts.transpileModule(readFileSync(file, 'utf8'), { fileName: file, compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    } }).outputText;
    function localRequire(id) {
      if (id === 'react') return hooks;
      if (id === 'next/server') return { after: fn => { afterWork.push(fn); } };
      if (id === 'react-dom') return { flushSync: fn => fn() };
      if (id === 'next/headers') return { headers: async () => new Headers({ 'x-forwarded-for': '192.0.2.100' }) };
      if (id === 'next/image' || id.endsWith('gpt_TransitionLink') || id.endsWith('gpt_CampaignGlyph')) return { __esModule: true, default: 'gpt-mock' };
      if (id.endsWith('gpt_Currency')) return { useCurrencyPricing: () => pricing };
      if (id.endsWith('gpt_Analytics')) return { track() {} };
      if (id.endsWith('gpt_tripsReturn')) return { readPlanReturn: () => null };
      if (id === 'gsap') return { __esModule: true, default: {} };
      if (id.endsWith('.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => key }) };
      if (id.endsWith('gpt_subscribe') && subscribe) return { subscribe };
      if (id.endsWith('gpt_submitPlan') && submitPlan) return { submitPlan };
      if (id.startsWith('.') || id.startsWith('@/')) {
        const base = id.startsWith('@/') ? resolve(app, id.slice(2)) : resolve(dirname(file), id);
        const target = [base + '.ts', base + '.tsx'].find(existsSync);
        assert.ok(target, id);
        return load(target);
      }
      return require(id);
    }
    const fetch = async (url, options) => {
      const response = responses[sent.length];
      sent.push({ url, method: options.method, ...JSON.parse(options.body ?? '{}') });
      if (response instanceof Error) throw response;
      assert.ok(response, 'Unexpected external call');
      return response;
    };
    vm.runInThisContext(`(function(require,module,exports,process,fetch,console){${code}\n})`, { filename: file })(
      localRequire, module, module.exports, { env }, fetch, { error() {}, info() {} },
    );
    cache.set(file, module.exports);
    return module.exports;
  }
  return { load: name => load(resolve(app, name)), sent, afterWork, reset() { slots.length = 0; effects.length = 0; }, render(Component, props = {}) { cursor = 0; const tree = Component(props); effects.splice(0).forEach(fn => fn()); return tree; } };
}
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
const find = (tree, predicate) => { const node = nodes(tree).find(predicate); assert.ok(node, 'Control not found'); return node; };
const form = tree => find(tree, n => n.type === 'form');
const event = { preventDefault() {} };
const text = tree => nodes(tree).flatMap(n => React.Children.toArray(n.props?.children).filter(c => typeof c === 'string' || typeof c === 'number')).join(' ');
function answersFor(config, path, patch = {}) {
  const answers = { ...patch };
  if (path === 'campaign') { answers.campaign ??= config.BOOKABLE_CAMPAIGNS[0].title; answers.timing ??= config.BOOKABLE_CAMPAIGNS[0].date; }
  for (const stage of [0, 1]) for (const f of config.fieldsFor(path, stage, answers)) {
    if (answers[f.id] || !f.required) continue;
    answers[f.id] = f.type === 'countries' ? ['Japan'] : f.type === 'checkboxes' ? [f.options[0]]
      : f.type === 'budget' ? '$2k-$5k' : f.type === 'select' ? f.options[0]
      : f.type === 'number' ? '2' : f.type === 'daterange' ? 'Not decided yet'
      : f.type === 'time' ? '09:30' : f.type === 'date' ? (f.id === 'checkout' ? '2027-04-13' : '2027-04-12') : 'Test answer';
  }
  return answers;
}
const contact = { name: 'Test Traveller', email: 'traveller@example.test', channel: 'Email', consent: 'yes' };

test('newsletter network rejection releases the form for retry and keeps the address', async () => {
  const run = runtime({ runEffects: true, subscribe: async () => { throw new Error('offline'); } });
  const Component = run.load('components/gpt_NewsletterField.tsx').default;
  let tree = run.render(Component);
  find(tree, n => n.props?.name === 'email').props.onChange({ target: { value: 'traveller@example.test' } });
  tree = run.render(Component);
  await form(tree).props.onSubmit(event);
  tree = run.render(Component);
  assert.equal(find(tree, n => n.type === 'button').props.disabled, false);
  assert.equal(find(tree, n => n.props?.name === 'email').props.value, 'traveller@example.test');
  assert.ok(nodes(tree).some(n => n.props?.role === 'alert'));
});

test('newsletter ignores duplicate submits before React commits sending state', async () => {
  let calls = 0, finish;
  const run = runtime({ subscribe: () => { calls++; return new Promise(resolve => { finish = resolve; }); } });
  const Component = run.load('components/gpt_NewsletterField.tsx').default;
  const handler = form(run.render(Component)).props.onSubmit;
  const first = handler(event), second = handler(event);
  assert.equal(calls, 1);
  finish({ ok: false, message: 'Try again' });
  await Promise.all([first, second]);
});

test('newsletter requires provider acknowledgement and describes fallback as a request', async () => {
  const run = runtime({ env: { RESEND_API_KEY: 'test-only' }, responses: [Response.json({}), Response.json({})] });
  const result = await run.load('components/gpt_subscribe.ts').subscribe({ email: contact.email });
  assert.equal(result.ok, false);
  const fallback = runtime({ env: { RESEND_API_KEY: 'test-only' }, responses: [Response.json({ name: 'restricted_api_key' }, { status: 401 }), Response.json({ id: 'mock-email' })] });
  const accepted = await fallback.load('components/gpt_subscribe.ts').subscribe({ email: contact.email });
  assert.equal(accepted.ok, true);
  assert.match(accepted.message, /request/i);
  assert.doesNotMatch(accepted.message, /on the list/);
});

test('all seven branches and every conditional service pass server validation', async () => {
  for (const path of ['trip', 'visa', 'campaign', 'tour', 'service', 'group', 'unsure']) {
    for (const service of path === 'service' ? ['Flights', 'Hotels and stays', 'Drivers and transfers', 'Guides and experiences', 'Reservations', 'On-trip support'] : [undefined]) {
      const run = runtime();
      const config = run.load('components/gpt_plan/gpt_planConfig.ts');
      const answers = answersFor(config, path, service ? { service } : {});
      for (const stage of [0, 1]) assert.deepEqual(config.validateFields(config.fieldsFor(path, stage, answers), answers), {}, `${path}/${service}/${stage}`);
      const result = await run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan({ path, answers, contact, context: {}, submissionId });
      assert.equal(result.status, 'failed', `${path}/${service}`);
      assert.match(result.message, /temporarily unavailable/);
    }
  }
});

test('malformed and missing qualification/contact answers are rejected before delivery', async () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const submit = run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan;
  const valid = { path: 'trip', answers: answersFor(config, 'trip'), contact, context: {}, submissionId };
  for (const key of ['destination', 'travellers', 'budget', 'travellerType', 'tripPurpose']) {
    assert.equal((await submit({ ...valid, answers: { ...valid.answers, [key]: '' } })).status, 'invalid', key);
  }
  for (const patch of [{ budget: 'fake' }, { destination: ['Atlantis'] }, { destination: ['Japan', 'Japan'] }, { travellers: '1.5' }, { support: ['fake'] }, { timing: '31 February 2027' }, { timing: '19 April 2027 to 12 April 2027' }]) {
    assert.equal((await submit({ ...valid, answers: { ...valid.answers, ...patch } })).status, 'invalid', JSON.stringify(patch));
  }
  for (const patch of [{ email: 'bad' }, { consent: '' }, { channel: 'fake' }, { channel: 'Phone', phone: '---' }]) {
    assert.equal((await submit({ ...valid, contact: { ...contact, ...patch } })).status, 'invalid');
  }
  assert.equal((await submit({ ...valid, company: 'bot' })).status, 'invalid');
  assert.equal((await submit({ ...valid, path: 'fake' })).status, 'invalid');
  const rejected = await submit({ ...valid, contact: { ...contact, email: 'bad' } });
  assert.equal(rejected.stage, 2);
  assert.ok(rejected.errors.email);
  assert.equal(run.sent.length, 0);
});

test('calendar changes do not revalidate stale values and expose errors on the focus target', () => {
  const run = runtime();
  const Component = run.load('components/gpt_plan/gpt_DateRangeField.tsx').default;
  let value = '', blurs = 0;
  const tree = run.render(Component, { id: 'dates', value, invalid: true, describedBy: 'date-error', change: v => { value = v; }, blur: () => { blurs++; } });
  const checkbox = find(tree, n => n.props?.id === 'dates');
  checkbox.props.onChange({ target: { checked: true } });
  assert.equal(value, 'Not decided yet');
  assert.equal(blurs, 0);
  assert.equal(checkbox.props['aria-invalid'], true);
  assert.equal(checkbox.props['aria-describedby'], 'date-error');
});

test('invalid numeric filter input reports an error instead of silently removing the budget', () => {
  const run = runtime();
  const catalogue = run.load('components/gpt_trips/gpt_tripCatalogue.ts');
  for (const min of ['-1', '1e6', 'abc', '1000000000000']) {
    assert.ok(catalogue.tripBudgetError({ ...catalogue.EMPTY_TRIP_FILTERS, min }), min);
  }
});

test('pending taps are locked, failed requests retain answers and retry the same enquiry', async () => {
  const ids = [];
  const run = runtime({ submitPlan: async ({ submissionId: id }) => {
    ids.push(id);
    const reference = `TN-${id.slice(0, 8).toUpperCase()}`;
    return ids.length === 1 ? { status: 'unconfirmed', reference, message: 'We could not confirm that your enquiry was sent.' }
      : { status: 'accepted', reference, qualified: true };
  } });
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const Component = run.load('components/gpt_plan/gpt_PlanFlow.tsx').default;
  const props = { context: { type: 'trip' }, deliveryAvailable: true };
  const oldWindow = globalThis.window, oldDocument = globalThis.document, oldRaf = globalThis.requestAnimationFrame;
  globalThis.window = { matchMedia: () => ({ matches: true }), innerHeight: 900, clearTimeout() {}, setTimeout() { return 1; } };
  globalThis.document = { getElementById: () => null };
  globalThis.requestAnimationFrame = () => 0;
  try {
    let tree = run.render(Component, props);
    const firstNotice = find(tree, node => node.type?.name === 'EnquiryPolicyNotice');
    assert.equal(Boolean(firstNotice.props.review), false);
    const policyLinks = nodes(firstNotice.type(firstNotice.props)).filter(node => node.type === 'a');
    assert.deepEqual(policyLinks.map(node => node.props.href), ['/privacy', '/terms']);
    assert.ok(policyLinks.every(node => node.props.target === '_blank'));

    const answers = answersFor(config, 'trip');
    for (const stage of [0, 1]) {
      for (const field of config.fieldsFor('trip', stage, answers)) {
        if (!answers[field.id]) continue;
        const fields = find(tree, n => n.type?.name === 'PlanFields');
        fields.props.change(field.id, answers[field.id]);
        tree = run.render(Component, props);
      }
      form(tree).props.onSubmit(event);
      tree = run.render(Component, props);
    }
    for (const [key, value] of Object.entries(contact)) {
      find(tree, n => n.type?.name === 'PlanContact').props.change(key, value);
      tree = run.render(Component, props);
    }
    form(tree).props.onSubmit(event);
    tree = run.render(Component, props);
    const reviewNotice = find(tree, node => node.type?.name === 'EnquiryPolicyNotice');
    assert.equal(reviewNotice.props.review, true);
    assert.ok(find(tree, node => node.props?.type === 'submit').props['aria-describedby'].includes('gpt_plan_policy_review'));
    form(tree).props.onSubmit(event);
    await new Promise(resolve => setImmediate(resolve));
    tree = run.render(Component, props);
    assert.equal(ids.length, 1);
    assert.match(text(tree), /Retry enquiry/);
    assert.match(text(find(tree, node => node.props?.role === "alert")), /Send details separately on WhatsApp.*email the team/);
    assert.doesNotMatch(text(tree), /Enquiry submitted/);
    assert.match(text(tree), /Test Traveller/);
    form(tree).props.onSubmit(event);
    await new Promise(resolve => setImmediate(resolve));
    tree = run.render(Component, props);
    assert.equal(ids.length, 2);
    assert.equal(ids[0], ids[1]);
    assert.match(text(tree), /Enquiry submitted/);
    form(tree).props.onSubmit(event);
    assert.equal(ids.length, 2);
  } finally {
    globalThis.window = oldWindow; globalThis.document = oldDocument; globalThis.requestAnimationFrame = oldRaf;
  }
});

test('campaign context cannot override edited destination choices in the handoff', () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const { campaigns } = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  const campaign = campaigns.find(c => c.countries.length > 1);
  const only = campaign.journey.find(c => c.kind === 'destination');
  const answers = answersFor(config, 'campaign', { campaign: campaign.title, timing: campaign.dateLabel, destination: [...campaign.countries] });
  const request = { path: 'campaign', answers, contact, context: { campaign: campaign.slug, destination: only.id } };
  assert.doesNotMatch(config.requestText(request), /I want .* only, not the full package/);
  request.answers.destination = ['Japan'];
  assert.doesNotMatch(config.requestText(request), /I am asking about the full journey/);
});

test('calendar restored from an expired date opens the current month, not an inescapable past month', () => {
  const run = runtime();
  const Component = run.load('components/gpt_plan/gpt_DateRangeField.tsx').default;
  const tree = run.render(Component, { id: 'dates', value: '1 January 2020', change() {}, blur() {} });
  const now = new Date();
  assert.match(text(tree), new RegExp(`${now.getFullYear()}`));
  assert.equal(find(tree, n => n.props?.['aria-label'] === 'Previous month').props.disabled, true);
});

test('newsletter stays disabled before hydration and provides a no-JavaScript email fallback', () => {
  const run = runtime();
  const Component = run.load('components/gpt_NewsletterField.tsx').default;
  const tree = run.render(Component);
  assert.equal(find(tree, n => n.type === 'button').props.disabled, true);
  assert.equal(find(tree, n => n.props?.name === 'email').props.readOnly, true);
  const fallback = find(tree, n => n.type === 'noscript');
  assert.ok(nodes(fallback).some(n => n.props?.href?.startsWith('mailto:')));
});

const reply = (body, status = 200) => Response.json(body, { status });
const calls = run => run.sent.map(call => `${call.method} ${call.url.replace('https://api.resend.com', '')}`);

test('newsletter contacts are created once, updated on repeat and fall back to the team', async () => {
  const env = { RESEND_API_KEY: 'test-only' };
  const path = '/contacts/traveller%40example.test';
  const fresh = runtime({ env, responses: [reply({ name: 'not_found' }, 404), reply({ id: 'c1' }, 201), reply({ data: [] }), reply({ id: 's1' }, 201), reply({ id: 's1' })] });
  assert.deepEqual(await fresh.load('components/gpt_subscribe.ts').subscribe({ email: '  Traveller@Example.test ' }), { ok: true, message: 'You are on the list. We will be in touch.' });
  assert.deepEqual(calls(fresh), [`GET ${path}`, 'POST /contacts', 'GET /segments', 'POST /segments', `POST ${path}/segments/s1`]);
  assert.equal(fresh.sent[1].email, contact.email);
  assert.equal(fresh.sent[1].unsubscribed, false);
  assert.equal(fresh.sent[3].name, 'Newsletter');
  assert.equal(fresh.afterWork.length, 1);
  await fresh.afterWork[0](); // No mocked reply left: a failed alert must stay contained.
  const alerted = runtime({ env, responses: [reply({ id: 'c1', unsubscribed: true }), reply({ id: 'c1' }), reply({ data: [{ id: 's1', name: 'Newsletter' }] }), reply({ id: 's1' }), reply({ id: 'mail' }), reply({ id: 'welcome' })] });
  assert.equal((await alerted.load('components/gpt_subscribe.ts').subscribe({ email: contact.email })).ok, true);
  await alerted.afterWork[0]();
  assert.deepEqual(alerted.sent[4].to, ['topnomadsclub@gmail.com', 'info@topnomads.club']);
  assert.match(alerted.sent[4].text, /traveller@example\.test signed up/);
  assert.deepEqual(alerted.sent[5].to, [contact.email]);
  assert.match(alerted.sent[5].subject, /on the Top Nomads list/);
  const already = runtime({ env, responses: [reply({ id: 'c1', unsubscribed: false }), reply({ id: 'c1' }), reply({ data: [{ id: 's1', name: 'Newsletter' }] }), reply({ id: 's1' })] });
  assert.equal((await already.load('components/gpt_subscribe.ts').subscribe({ email: contact.email })).ok, true);
  assert.equal(already.afterWork.length, 0);
  const repeat = runtime({ env, responses: [reply({ id: 'c1', unsubscribed: true }), reply({ id: 'c1' }), reply({ data: [{ id: 's1', name: 'Newsletter' }] }), reply({ id: 's1' })] });
  assert.equal((await repeat.load('components/gpt_subscribe.ts').subscribe({ email: 'TRAVELLER@example.test' })).ok, true);
  assert.deepEqual(calls(repeat), [`GET ${path}`, `PATCH ${path}`, 'GET /segments', `POST ${path}/segments/s1`]);
  assert.equal(repeat.sent[1].unsubscribed, false);
  const ungrouped = runtime({ env, responses: [reply({}, 404), reply({ id: 'c1' }, 201), reply({}, 500)] });
  assert.equal((await ungrouped.load('components/gpt_subscribe.ts').subscribe({ email: contact.email })).ok, true);
  const fallback = runtime({ env, responses: [reply({}, 503), reply({ id: 'mock-email' })] });
  const result = await fallback.load('components/gpt_subscribe.ts').subscribe({ email: contact.email });
  assert.equal(result.ok, true);
  assert.match(result.message, /request/);
  assert.deepEqual(calls(fallback), [`GET ${path}`, 'POST /emails']);
  const missing = runtime();
  const subscribe = missing.load('components/gpt_subscribe.ts').subscribe;
  for (const input of [null, [], { email: 'bad' }, { email: 'a@b..com' }, { email: contact.email, company: 'bot' }, { email: contact.email }]) {
    assert.equal((await subscribe(input)).ok, false);
  }
  assert.equal(missing.sent.length, 0);
});

test('enquiry emails join the same list without subscribing anyone or delaying the enquiry', async () => {
  const env = { RESEND_API_KEY: 'test-only' };
  const send = async responses => {
    const run = runtime({ env, responses });
    const config = run.load('components/gpt_plan/gpt_planConfig.ts');
    const result = await run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan({ path: 'trip', answers: answersFor(config, 'trip'), contact, context: {}, company: '', submissionId: '11ee1111-2222-4333-8444-555555555555' });
    assert.equal(result.status, 'accepted');
    assert.deepEqual(calls(run), ['POST /emails']);
    for (const work of run.afterWork) await work();
    return run;
  };
  const fresh = await send([reply({ id: 'mail' }), reply({}, 404), reply({ id: 'c1' }, 201), reply({ data: [{ id: 's2', name: 'Enquiries' }] }), reply({ id: 's2' }), reply({ id: 'receipt' })]);
  assert.deepEqual(fresh.sent[5].to, [contact.email]);
  assert.match(fresh.sent[5].subject, /TN-11EE1111/);
  assert.doesNotMatch(JSON.stringify(fresh.sent[5]), /Test Traveller|Japan/);
  const { url, method, ...created } = fresh.sent[2];
  assert.deepEqual(created, { email: contact.email, first_name: 'Test', last_name: 'Traveller', unsubscribed: true });
  const subscriber = await send([reply({ id: 'mail' }), reply({ id: 'c1', unsubscribed: false }), reply({ data: [{ id: 's2', name: 'Enquiries' }] }), reply({ id: 's2' })]);
  assert.ok(!calls(subscriber).some(call => call.startsWith('PATCH') || call === 'POST /contacts'));
  await send([reply({ id: 'mail' }), new Error('offline'), new Error('offline')]);
  const refused = runtime({ env, responses: [reply({}, 401)] });
  const config = refused.load('components/gpt_plan/gpt_planConfig.ts');
  await refused.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan({ path: 'trip', answers: answersFor(config, 'trip'), contact, context: {}, company: '', submissionId: '11ee1111-2222-4333-8444-555555555555' });
  assert.equal(refused.afterWork.length, 1, 'a refused enquiry must not tell the visitor it was received');
});

test('every campaign selection round-trips into the correct country and full versus single handoff', () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const sales = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  const requests = run.load('components/gpt_campaign_sales/gpt_campaignRequests.ts');
  for (const campaign of sales.campaigns.filter(item => item.kind !== "visa")) {
    for (const option of requests.campaignRequestOptions(campaign)) {
      const selected = sales.campaignFormContext(campaign, option.id);
      assert.ok(selected.destinations.length);
      const request = { path: 'campaign', answers: answersFor(config, 'campaign', { campaign: campaign.title, timing: campaign.dateLabel, destination: selected.destinations }), contact,
        context: { type: 'campaign', campaign: campaign.slug, destination: option.id } };
      const message = config.requestText(request);
      assert.match(message, new RegExp(option.kind === 'full' ? 'I am asking about the full journey' : 'only, not the full package'));
      for (const stage of [0, 1]) assert.deepEqual(config.validateFields(config.fieldsFor('campaign', stage, request.answers), request.answers), {});
    }
    assert.deepEqual(sales.campaignFormContext(campaign, 'nonexistent').destinations, campaign.countries);
  }
});

test('every campaign button opens its own trip and names the places it sells', () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const sales = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  const renamed = { zanzibar: 'Zanzibar', 'cancun-cabo': 'Cancún, Cabo San Lucas', 'valentines-dubai-qatar': 'Dubai, Qatar', 'wyd-seoul-2027': 'Seoul', 'seoul-qatar-retreat': 'Seoul, Qatar' };
  for (const campaign of sales.campaigns.filter(item => item.kind !== 'visa')) {
    const context = Object.fromEntries(new URL(sales.applyUrl(sales.campaignInterest(campaign), campaign), 'https://example.test').searchParams);
    assert.equal(config.resolveContext(context).campaign.title, campaign.title);
    const answers = config.campaignAnswers('campaign', answersFor(config, 'campaign', { campaign: campaign.title }), context);
    const expected = renamed[campaign.slug] ?? campaign.countries.join(', ');
    assert.equal(config.destinationLabel('campaign', answers, context), expected);
    assert.match(config.requestText({ path: 'campaign', answers, contact, context }), new RegExp(`^Destination: ${expected}$`, 'm'));
    for (const card of campaign.journey.filter(item => item.kind === 'destination'))
      assert.equal(config.destinationLabel('campaign', { ...answers, campaignSelection: card.id }, context), card.title);
  }
  assert.equal(config.destinationLabel('trip', { destination: ['Tanzania', 'Kenya'] }), 'Tanzania, Kenya');
});

test('qualification and per-process rate limits apply even when email is unavailable', async () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const submit = run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan;
  const request = { path: 'trip', answers: answersFor(config, 'trip', { budget: '$2k-$5k' }), contact, context: {}, submissionId };
  assert.equal((await submit({ ...request, answers: { ...request.answers, budget: '< $2k' } })).status, 'invalid');
  for (let i = 0; i < 5; i++) {
    const result = await submit(request);
    assert.equal(result.status, 'failed');
  }
  assert.equal((await submit(request)).status, 'invalid');
  assert.equal(run.sent.length, 0);
});

test('visa-only and tour-only requests skip the budget filter, other requests keep it', async () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const submit = run.load('components/gpt_plan/gpt_submitPlan.ts').submitPlan;
  const tourService = { service: 'Guides and experiences', serviceDetails: 'A guide' };
  for (const [path, patch, exempt] of [['visa', {}, true], ['tour', {}, true], ['service', tourService, true], ['service', { service: 'Flights', serviceDetails: 'A flight' }, false]]) {
    const answers = answersFor(config, path, patch);
    assert.equal(config.fieldsFor(path, 1, answers).some(field => field.id === 'budget'), !exempt, path);
    // A stale budget answer from another path must not block an exempt request.
    const result = await submit({ path, answers: { ...answers, budget: '< $2k' }, contact, context: {}, submissionId });
    assert.equal(result.status, exempt ? 'failed' : 'invalid', path);
  }
});

test('contact validation accepts pasted email whitespace and rejects malformed domains', () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  assert.deepEqual(config.validateContact({ ...contact, email: ` ${contact.email} ` }), {});
  for (const email of ['a@b..com', 'a@.example.com', 'a@example.com.']) assert.ok(config.validateContact({ ...contact, email }).email, email);
  assert.deepEqual(config.validateContact({ ...contact, channel: 'WhatsApp', phone: '+234 912 486 8201' }), {});
});

async function withFormEnvironment(check) {
  const previous = { window: globalThis.window, document: globalThis.document, requestAnimationFrame: globalThis.requestAnimationFrame };
  const timers = [];
  globalThis.window = { matchMedia: query => ({ matches: query.includes('reduced-motion') }), innerHeight: 900,
    clearTimeout() {}, setTimeout(fn) { timers.push(fn); return timers.length; } };
  globalThis.document = { getElementById: () => null };
  globalThis.requestAnimationFrame = () => 0;
  try { await check(() => timers.splice(0).forEach(fn => fn())); }
  finally { Object.assign(globalThis, previous); }
}
function mountFlow(run, context = {}) {
  const Component = run.load('components/gpt_plan/gpt_PlanFlow.tsx').default;
  const props = { context, deliveryAvailable: true };
  const render = () => run.render(Component, props);
  const fields = () => find(render(), n => n.type?.name === 'PlanFields').props;
  return { render, fields,
    next() { form(render()).props.onSubmit(event); },
    go(stage) { find(render(), n => n.type?.name === 'JourneyRibbon').props.go(stage); },
    change(key, value) { fields().change(key, value); },
    completeStage() {
      // Preserve every existing answer, especially prefilled destination arrays.
      for (const f of fields().fields) {
        const value = fields().answers[f.id];
        if (!f.required || (Array.isArray(value) ? value.length : value)) continue;
        const valueToSet = f.type === 'countries' ? ['Japan'] : f.type === 'checkboxes' ? [f.options[0]]
          : f.type === 'budget' ? '$2k-$5k' : f.type === 'select' ? f.options[0]
          : f.type === 'number' ? '2' : f.type === 'daterange' ? 'Not decided yet' : 'Test answer';
        fields().change(f.id, valueToSet);
      }
    },
    completeContact() {
      for (const [key, value] of Object.entries(contact)) find(render(), n => n.type?.name === 'PlanContact').props.change(key, value);
    },
  };
}

test('campaign flows preserve countries through Continue, Back/Edit, Review and the actual submission handler', async () => {
  const submitted = [];
  const run = runtime({ submitPlan: async input => { submitted.push(input); return { ok: true, reference: 'TN-MOCK1234', qualified: true, delivered: true }; } });
  const sales = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  const { campaignRequestOptions } = run.load('components/gpt_campaign_sales/gpt_campaignRequests.ts');
  await withFormEnvironment(async () => {
    for (const campaign of sales.campaigns.filter(item => item.kind !== "visa")) {
      const options = campaignRequestOptions(campaign);
      // Direct offer links, GET radio selections and manual campaign selection.
      for (const selection of [undefined, ...options.map(option => option.id), 'manual']) {
        run.reset();
        const context = selection === 'manual' ? {} : { type: 'campaign', campaign: campaign.slug, ...(selection ? { destination: selection } : {}) };
        const flow = mountFlow(run, context);
        if (selection === 'manual') {
          find(flow.render(), n => n.props?.name === 'path' && n.props.value === 'trip').props.onChange();
          flow.next();
          find(flow.render(), n => n.props?.name === 'path' && n.props.value === 'campaign').props.onChange();
          flow.next();
          flow.change('campaign', campaign.title);
        } else flow.next(); // Arrival -> Your trip.
        const expected = sales.campaignFormContext(campaign, selection === 'manual' ? undefined : selection).destinations;
        const assertCountries = label => assert.deepEqual(flow.fields().answers.destination, expected, `${campaign.slug}/${selection}/${label}`);
        assertCountries('start');
        flow.completeStage(); flow.next();
        assertCountries('What you need');
        assert.ok(!flow.fields().fields.some(field => field.id === 'destination'), 'A selected campaign must not ask where to go again');
        flow.completeStage(); flow.next();
        flow.completeContact();
        flow.go(0); assertCountries('Edit trip from Contact');
        flow.next(); assertCountries('Continue after Edit');
        flow.next(); flow.next(); // Contact -> Review.
        const review = text(flow.render());
        const single = campaign.journey.find(card => card.kind === 'destination' && card.id === selection);
        const places = single ? [single.title] : campaign.journey.filter(card => card.kind === 'destination').map(card => card.title);
        assert.ok(review.includes(`Destination ${places.join(', ')}`), `${campaign.slug}/${selection}: ${places} is missing from Review`);
        for (const country of expected) if (!places.includes(country)) assert.ok(!review.includes(country), `${campaign.slug}: Review shows ${country} instead of ${places}`);
        flow.next();
        await new Promise(resolve => setImmediate(resolve));
        const payload = submitted.at(-1);
        assert.equal(payload.answers.campaign, campaign.title);
        assert.deepEqual(payload.answers.destination, expected, 'The submitted countries must match the review');
      }
    }
  });
  assert.equal(submitted.length, sales.campaigns.filter(item => item.kind !== "visa").reduce((count, campaign) => count + campaignRequestOptions(campaign).length + 2, 0));
});

test('campaign countries stay fixed, and changing a campaign resets its scope including Mexico city-only selections', async () => {
  const submitted = [];
  const run = runtime({ submitPlan: async input => { submitted.push(input); return { ok: true, reference: 'TN-MOCK1234', qualified: true, delivered: true }; } });
  const sales = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  await withFormEnvironment(async () => {
    const mexico = sales.campaigns.find(campaign => campaign.slug === 'cancun-cabo');
    const only = mexico.journey.find(card => card.kind === 'destination');
    const flow = mountFlow(run, { type: 'campaign', campaign: mexico.slug, destination: only.id });
    flow.next(); flow.completeStage(); flow.next();
    assert.deepEqual(flow.fields().answers.destination, ['Mexico']);
    flow.change('destination', ['Japan', 'Ghana']);
    flow.completeStage(); flow.next(); flow.completeContact();
    flow.go(0); flow.next();
    assert.deepEqual(flow.fields().answers.destination, ['Mexico'], 'A fixed campaign must ignore stale unrelated countries');
    flow.go(0);
    find(flow.render(), n => n.props?.type === 'button' && text(n) === 'Change trip').props.onClick();
    flow.change('campaign', sales.campaigns[0].title);
    assert.deepEqual(flow.fields().answers.destination, sales.campaigns[0].countries);
    find(flow.render(), n => n.props?.type === 'button' && text(n) === 'Change trip').props.onClick();
    flow.change('campaign', mexico.title);
    assert.deepEqual(flow.fields().answers.destination, ['Mexico']);
    flow.next(); flow.completeStage(); flow.next(); flow.next(); flow.next();
    await new Promise(resolve => setImmediate(resolve));
    const payload = submitted.at(-1);
    assert.ok(payload);
    assert.equal(payload.context.destination, 'full-journey', 'Returning to Mexico after changing campaigns must not silently restore a city-only request');
    const config = run.load('components/gpt_plan/gpt_planConfig.ts');
    assert.match(config.requestText(payload), /I am asking about the full journey/);
    assert.doesNotMatch(config.requestText(payload), /only, not the full package/);
  });
});

test('request type selection stays on the current screen until Continue', async () => {
  const run = runtime();
  await withFormEnvironment(async () => {
    const flow = mountFlow(run, { type: 'trip' });
    find(flow.render(), n => n.props?.type === 'button' && /Change what I need/.test(text(n))).props.onClick();
    const radio = find(flow.render(), n => n.props?.name === 'path' && n.props.value === 'trip');
    radio.props.onChange();
    assert.match(text(flow.render()), /What would you like us to handle/);
    form(flow.render()).props.onSubmit(event);
    assert.match(text(flow.render()), /How would you like to travel/);
    form(flow.render()).props.onSubmit(event);
    assert.ok(flow.fields().fields.length);
  });
});

test('named packages derive their countries and omit the redundant destination question', () => {
  const run = runtime();
  const config = run.load('components/gpt_plan/gpt_planConfig.ts');
  const { campaigns } = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  for (const campaign of campaigns.filter(item => item.kind !== "visa")) {
    const stale = { campaign: campaign.title, destination: ['Mexico'], timing: 'stale date' };
    const fixed = config.campaignAnswers('campaign', stale, { campaign: campaign.slug });
    assert.deepEqual(fixed.destination, campaign.countries);
    assert.equal(fixed.timing, campaign.dateLabel);
    assert.ok(!config.fieldsFor('campaign', 1, fixed).some(field => field.id === 'destination'));
  }
  const custom = { destination: ['Japan', 'Ghana'] };
  assert.equal(config.campaignAnswers('trip', custom), custom);
  assert.ok(config.fieldsFor('campaign', 1, { campaign: 'Another campaign / ask the team' }).some(field => field.id === 'destination'));
});

test('the plan keeps campaign and tour context and scopes visa fields', () => {
  const run = runtime();
  const cfg = run.load('components/gpt_plan/gpt_planConfig.ts');
  const sales = run.load('components/gpt_campaign_sales/gpt_salesCampaigns.ts');
  for (const campaign of sales.campaigns.filter(c => !c.archived && c.kind !== 'visa')) {
    const a = cfg.campaignAnswers('campaign', {campaign: campaign.title});
    assert.equal(a.timing, campaign.dateLabel);
    assert.equal(a.tripPurpose, undefined);
    assert.ok(cfg.fieldsFor("campaign", 1, a).find(field => field.id === "tripPurpose")?.required);
    assert.deepEqual(Array.from(a.destination), Array.from(campaign.countries));
    assert.ok(!cfg.fieldsFor('campaign', 0, a).some(f => f.id === 'extraDays'));
  }
  const fair = new URL(sales.applyUrl('Canton Fair', sales.getCampaign('canton-fair-2027')), 'https://www.topnomads.com');
  assert.equal(fair.searchParams.get('campaign'), 'canton-fair-2027');
  assert.equal(fair.searchParams.get('type'), 'visa');
  for (const [phase,timing] of cfg.CANTON_PHASES) {
    const a = cfg.campaignAnswers('visa', {visaCampaign:'canton-fair-2027', phase});
    assert.ok(cfg.reviewGroups({path:'visa',answers:a,contact:{},context:{}})[0].rows.some(r=>r.value===timing));
    assert.equal(a.timing, timing);
    const fields = cfg.fieldsFor('visa',0,{...a, extend:cfg.CANTON_EXTEND});
    const dates=fields.find(f=>f.id==='extensionEnd').options;
    assert.equal(dates.length,14);
    const extra=cfg.campaignAnswers('visa',{...a,extend:cfg.CANTON_EXTEND,extensionEnd:dates[13],exploration:'Shanghai'});
    assert.equal(extra.extraDays,'14');
    // An end date from another phase, or a dropped extension, never survives.
    assert.equal(cfg.campaignAnswers('visa',{...extra,extensionEnd:'1 June 2027'}).extensionEnd,'');
    assert.equal(cfg.campaignAnswers('visa',{...extra,extend:'No, fair only'}).exploration,'');
    assert.equal(cfg.fieldsFor('visa',0,extra).find(f=>f.id==='exploration').required,true);
  }
  assert.equal(cfg.resolveContext({tour:'abuja'}).tourCity[3], 'Abuja Heritage & Art Trail');
  assert.equal(cfg.resolveContext({tour:'zanzibar-city'}).tourCity[3], 'Stone Town Stories & Spice Trail');
  assert.equal(cfg.resolveContext({tour:'ethiopia'}).unavailable,true);
  assert.equal(cfg.fieldsFor('visa',1,{visaScope:'Visa assistance only'}).some(f=>f.id==='budget'),false);
  assert.equal(cfg.fieldsFor('visa',1,{visaScope:'Add a complete trip package'}).some(f=>f.id==='budget'),true);
  assert.equal(cfg.fieldsFor('visa',1,{visaScope:'Select specific travel services'}).find(f=>f.id==='support').type,'checkboxes');
  assert.equal(cfg.fieldsFor('tour',1,{}).some(f=>f.id==='budget'),false);
  assert.equal(cfg.campaignAnswers('visa',{}).visaScope,'Visa assistance only');
  assert.equal(cfg.isBudgetExempt('visa',{visaScope:'Add a complete trip package'}),false);
  assert.deepEqual(Array.from(run.load('data/gpt_enquiryOptions.ts').APPLY_STAY_PREFERENCE.options).slice(0,3),['An Airbnb or holiday rental','A 4-star hotel','A 5-star hotel']);
});

test('visa dropdowns and driver time validate without guessing a purpose', () => {
  const run = runtime();
  const cfg = run.load('components/gpt_plan/gpt_planConfig.ts');
  const visa = answersFor(cfg, 'visa', { nationality: 'Nigeria', residence: 'Ghana', purpose: 'Study' });
  const fields = cfg.fieldsFor('visa', 0, visa);
  assert.deepEqual(cfg.validateFields(fields, visa), {});
  assert.ok(cfg.validateFields(fields, { ...visa, purpose: 'arbitrary option' }).purpose);
  const transfer = cfg.fieldsFor('service', 1, { service: 'Drivers and transfers', destination: ['Nigeria'] });
  assert.deepEqual(transfer.find(field => field.id === 'pickup').options, ['Abuja', 'Lagos']);
  const time = transfer.find(field => field.id === 'time');
  assert.deepEqual(cfg.validateFields([time], { time: '09:30' }), {});
  assert.ok(cfg.validateFields([time], { time: '25:00' }).time);
});
