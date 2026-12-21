async (page) => {
  const cases = GPT_CASES;
  const results = [], errors = [], posts = [];
  const onError = error => errors.push(error.message);
  page.on('pageerror', onError);
  const guard = async route => {
    const request = route.request();
    if (request.method() !== 'GET' && request.method() !== 'HEAD') {
      posts.push(request.url()); await route.abort();
    } else if (/wa\.me|api\.resend\.com/.test(request.url())) await route.abort();
    else await route.continue();
  };
  await page.route('**/*', guard);
  // Suppress only navigation prompts between isolated scenarios.
  const suppressLeavePrompt = () => addEventListener('beforeunload', event => event.stopImmediatePropagation(), { capture: true });
  await page.addInitScript(suppressLeavePrompt);
  await page.evaluate(suppressLeavePrompt);
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const settled = () => page.waitForFunction(() => document.querySelector('main form')?.getAttribute('aria-busy') === 'false');
  const next = async () => { await settled(); await page.getByRole('button', { name: 'Continue', exact: true }).click(); };
  const countries = () => page.locator('ul[aria-label="Selected countries"] button').allTextContents().then(values => values.map(value => value.trim()));
  for (const item of cases) {
    await page.goto(`http://127.0.0.1:3188/campaigns/${item.slug}`);
    if (item.selection) {
      await page.locator(`input[name="destination"][value="${item.selection}"]`).check();
      await page.getByRole('button', { name: 'Discuss the trip', exact: true }).click();
    } else await page.locator(`#gpt-sales-request-offer-${item.slug}`).click();
    await page.getByRole('button', { name: 'Continue with this', exact: true }).click();
    await page.locator('#gpt_plan_departure').selectOption('Nigeria');
    await page.locator('#gpt_plan_travellers').fill('2');
    await next();
    await page.locator('#gpt_plan_budget').waitFor(); await settled();
    const initial = await countries();
    assert(JSON.stringify(initial) === JSON.stringify(item.countries), `${item.slug}: wrong initial countries ${initial}`);
    const expected = item.editCountries || item.countries;
    if (item.editCountries) {
      for (const country of initial) await page.getByRole('button', { name: `Remove ${country}`, exact: true }).click();
      for (const country of expected) await page.locator('#gpt_plan_destination').selectOption(country);
    }
    await page.locator('#gpt_plan_travellerType').selectOption({ index: 1 });
    await page.locator('#gpt_plan_tripPurpose').selectOption({ index: 1 });
    await page.locator('#gpt_plan_budget').selectOption('$2k-$5k');
    await next();
    await page.locator('#gpt_plan_name').fill('Test Traveller');
    await page.locator('#gpt_plan_email').fill('traveller@example.test');
    await page.locator('#gpt_plan_consent').check();
    await next();
    await page.getByRole('heading', { name: 'Review your request.', exact: true }).waitFor(); await settled();
    const review = await page.locator('main form').innerText();
    assert(review.includes(expected.join(', ')), `${item.slug}: Review lost countries`);
    await page.getByRole('button', { name: 'Edit your journey', exact: true }).click();
    await page.locator('#gpt_plan_departure').waitFor(); await settled();
    assert(await page.locator('#gpt_plan_departure').inputValue() === 'Nigeria', 'Departure changed on Edit');
    if (item.switchCampaign) {
      await page.locator('#gpt_plan_campaign').selectOption({ label: 'Thailand, Malaysia & Singapore' });
      await page.locator('#gpt_plan_campaign').selectOption({ label: 'Cancún & Cabo San Lucas' });
    }
    await next(); await page.locator('#gpt_plan_budget').waitFor(); await settled();
    assert(JSON.stringify(await countries()) === JSON.stringify(expected), `${item.slug}: countries changed after Edit/Continue`);
    await next(); await page.locator('#gpt_plan_name').waitFor(); await settled();
    assert(await page.locator('#gpt_plan_email').inputValue() === 'traveller@example.test', 'Contact was cleared');
    await next(); await page.getByRole('heading', { name: 'Review your request.', exact: true }).waitFor(); await settled();
    assert((await page.locator('main form').innerText()).includes(expected.join(', ')), 'Second review changed countries');
    if (item.switchCampaign) assert((await page.locator('main form').innerText()).includes('full-journey'), 'Old city-only context survived campaign change');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow');
    if (item.blockSend) {
      await page.getByRole('button', { name: 'Send request', exact: true }).click();
      await page.getByRole('alert').filter({ hasText: 'We could not confirm delivery' }).waitFor();
      assert(await page.getByRole('button', { name: 'Send request', exact: true }).isEnabled(), 'Failed send cannot retry');
      assert((await page.locator('main form').innerText()).includes(expected.join(', ')), 'Failed send lost countries');
    }
    results.push({ slug: item.slug, selection: item.selection || 'full-journey', countries: initial, reviewedCountries: expected, explicitCountryEdit: Boolean(item.editCountries), campaignSwitch: Boolean(item.switchCampaign), width: page.viewportSize().width, status: 'passed' });

  }
  page.off('pageerror', onError);
  // Keep the route guard active for the entire owned browser session.
  assert(errors.length === 0, JSON.stringify(errors));
  return { results, blockedPosts: posts.length, pageErrors: errors };
}
