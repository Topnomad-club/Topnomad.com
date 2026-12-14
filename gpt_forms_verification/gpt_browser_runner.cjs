const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cases = process.argv.includes('--editing') ? [
  { slug: 'thailand-malaysia-singapore', countries: ['Thailand', 'Malaysia', 'Singapore'], editCountries: ['Japan', 'Ghana'] },
  { slug: 'cancun-cabo-san-lucas', selection: 'cancun', countries: ['Mexico'], switchCampaign: true },
] : [
  { slug: 'thailand-malaysia-singapore', countries: ['Thailand', 'Malaysia', 'Singapore'], blockSend: true },
  { slug: 'thailand-cambodia-vietnam', countries: ['Thailand', 'Cambodia', 'Vietnam'] },
  { slug: 'cancun-cabo-san-lucas', countries: ['Mexico'] },
  { slug: 'zanzibar', countries: ['Tanzania'] },
  { slug: 'egypt', countries: ['Egypt'] },
  { slug: 'morocco', countries: ['Morocco'] },
  { slug: 'thailand-malaysia-singapore', selection: 'malaysia', countries: ['Malaysia'] },
  { slug: 'thailand-cambodia-vietnam', selection: 'cambodia', countries: ['Cambodia'] },
  { slug: 'cancun-cabo-san-lucas', selection: 'cancun', countries: ['Mexico'] },
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const width of [1440, 390]) {
      for (const item of cases) {
        const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, isMobile: width === 390, hasTouch: width === 390 });
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        page.on('dialog', dialog => dialog.accept());
        const source = fs.readFileSync(path.join(__dirname, 'gpt_browser_flow.js'), 'utf8').replace('GPT_CASES', JSON.stringify([item]));
        const flow = vm.runInThisContext('(' + source + ')');
        try {
          const result = await flow(page);
          report.push(result);
          console.log(JSON.stringify(result));
        } catch (error) {
          report.push({ width, slug: item.slug, selection: item.selection, status: 'failed', error: error.message });
          throw error;
        } finally {
          fs.writeFileSync(path.join(__dirname, process.argv.includes('--editing') ? 'gpt_browser_editing_report.json' : 'gpt_browser_report.json'), JSON.stringify(report, null, 2));
          await context.close();
        }
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
