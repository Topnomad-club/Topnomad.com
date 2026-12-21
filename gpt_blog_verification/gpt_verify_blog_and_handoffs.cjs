const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const test = require('node:test');
const ts = require('typescript');
const base = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(base, file), 'utf8');
function load(file) {
  const source = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(source, { module, exports: module.exports });
  return module.exports;
}
function array(source, name) {
  const ast = ts.createSourceFile('gpt_entries.ts', source, ts.ScriptTarget.Latest, true);
  let result;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === name) {
      let value = node.initializer;
      while (ts.isAsExpression(value)) value = value.expression;
      result = value.elements.map(entry => Object.fromEntries(entry.properties.map(property =>
        [property.name.getText(ast), property.initializer.text])));
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return result;
}

test('all three previews retain the old copy and exact original image bytes', () => {
  const old = array(read('../gpt_topnomad_site_v1/lib/content.ts'), 'JOURNAL');
  const current = array(read('data/gpt_blogPosts.ts'), 'gptBlogPosts');
  assert.equal(current.length, 3);
  for (let index = 0; index < old.length; index++) {
    const { image: oldImage, ...oldCopy } = old[index];
    const { image: currentImage, ...currentCopy } = current[index];
    assert.deepEqual(currentCopy, oldCopy);
    const hash = file => createHash('sha256').update(fs.readFileSync(path.join(base, file))).digest('hex');
    assert.equal(hash(`../gpt_topnomad_site_v1/public${oldImage}`), hash(`public${currentImage}`));
    assert.ok(!/[\u2014]/.test(Object.values(currentCopy).join('')));
  }
});

test('production order puts campaigns after Africa and blog between FAQ and closing', () => {
  const source = read('app/page.tsx');
  const names = ['HeroAfricaExperience', 'CampaignSpotlightsSection', 'JourneyToursExperience', 'HumanReasonsSection',
    'HowTopNomadWorksSection', 'StandardRecognitionSection', 'FAQSection', 'BlogSection', 'ClosingInvitationSection'];
  const positions = names.map(name => source.indexOf(`<${name} />`));
  assert.ok(positions.every((position, index) => position >= 0 && (!index || position > positions[index - 1])));
  const html = read('.next/server/app/index.html');
  const ids = ['africa', 'campaign-spotlights', 'top-nomad-standard', 'faq', 'blog', 'where-next'];
  const htmlPositions = ids.map(id => html.indexOf(`id="${id}"`));
  assert.ok(htmlPositions.every((position, index) => position > 0 && (!index || position > htmlPositions[index - 1])));
  const blog = html.slice(htmlPositions[4], htmlPositions[5]);
  assert.equal((blog.match(/data-blog-real="true"/g) || []).length, 3);
  assert.equal((blog.match(/data-blog-clone="true"/g) || []).length, 2);
  assert.equal((blog.match(/\sinert=""/g) || []).length, 2);
  assert.ok(blog.includes('From the Blog'));
  assert.ok(blog.includes('Previous blog preview') && blog.includes('Next blog preview'));
  assert.ok(!/<a\b|Read more|View all posts/.test(blog), 'no fabricated article or archive destinations');
  assert.ok(blog.includes('q=78') && !blog.includes('q=75'), 'SSR image URLs use an allowed quality');
});

test('rotation cadence, both wrap directions and repeated complete cycles are finite', () => {
  const { BLOG_INTERVAL_MS, BLOG_MOVE_MS, blogStep } = load('components/gpt_blogInteraction.ts');
  assert.equal(BLOG_INTERVAL_MS, 3800);
  assert.ok(BLOG_MOVE_MS >= 450 && BLOG_MOVE_MS <= 750 && BLOG_MOVE_MS < BLOG_INTERVAL_MS);
  for (const direction of [1, -1]) {
    let index = 0;
    for (let iteration = 0; iteration < 90; iteration++) {
      const step = blogStep(index, direction, 3);
      assert.equal(step.logical, (index + direction + 3) % 3);
      assert.equal(step.to - step.from, direction, 'only ever move one slide, including the wrap');
      assert.ok(step.from >= 0 && step.from <= 3 && step.to >= 0 && step.to <= 3);
      index = step.logical;
    }
    assert.equal(index, 0);
  }
});

test('blog hydration uses a stable disabled snapshot without Firefox button restoration', () => {
  const source = read('components/gpt_BlogSection.tsx');
  assert.match(source, /\[enhanced, setEnhanced\] = useState\(false\)/);
  assert.match(source, /CONTROL_ATTRIBUTES = \{ type: "button", autoComplete: "off" \}/);
  assert.equal((source.match(/<button \{\.\.\.CONTROL_ATTRIBUTES\} disabled=\{!enhanced\}/g) || []).length, 2);
  assert.doesNotMatch(source, /Play automatic blog rotation|Pause automatic blog rotation|command\.current\("toggle"\)/);
  assert.doesNotMatch(read('components/gpt_BlogSection.module.css'), /button:nth-child\(2\)/);
  assert.doesNotMatch(source, /suppressHydrationWarning/);
  const html = read('.next/server/app/index.html');
  const blog = html.slice(html.indexOf('id="blog"'), html.indexOf('id="where-next"'));
  const controls = [...blog.matchAll(/<button\b[^>]*aria-controls="gpt-blog-track"[^>]*>/g)].map(match => match[0]);
  assert.equal(controls.length, 2);
  for (const control of controls) { assert.match(control, /autocomplete="off"/i); assert.match(control, /disabled=""/); }
});

test('loader mark declares its real intrinsic ratio and retains proportional CSS sizing', () => {
  const image = fs.readFileSync(path.join(base, 'public/brand/gpt_mark_white.png'));
  const width = image.readUInt32BE(16);
  const height = image.readUInt32BE(20);
  const hero = read('components/gpt_Hero.tsx');
  const loader = hero.match(/<Image\s+className="gpt-loader-mark"[\s\S]*?\/>/)[0];
  assert.match(loader, new RegExp(`width=\\{${width}\\}`));
  assert.match(loader, new RegExp(`height=\\{${height}\\}`));
  assert.match(loader, /sizes="44px"/);
  assert.match(loader, /quality=\{78\}/);
  const rule = read('app/globals.css').match(/\.gpt-loader-mark \{([^}]+)\}/)[1];
  assert.match(rule, /width: 2\.75rem/); assert.match(rule, /height: auto/);
});

test('every pause condition independently prevents autoplay', () => {
  const { blogCanAutoplay } = load('components/gpt_blogInteraction.ts');
  const running = { reduced: false, enhanced: true, visible: true, documentVisible: true,
    hovered: false, focused: false, paused: false };
  assert.equal(blogCanAutoplay(running), true);
  for (const key of Object.keys(running)) assert.equal(blogCanAutoplay({ ...running, [key]: !running[key] }), false, key);
  const source = read('components/gpt_BlogSection.tsx');
  for (const hook of ['IntersectionObserver', 'ResizeObserver', 'visibilitychange', 'focusin', 'focusout', 'pointercancel']) assert.ok(source.includes(hook));
  assert.match(source, /clearInterval\(timer\)/);
  assert.match(source, /if \(!ready \|\| animation \|\| motion\.matches\) return/);
  assert.match(source, /quality=\{78\}/, 'explicit allowed image quality; Next default 75 is not in this project allowlist');
  assert.match(read('next.config.ts'), /qualities: \[[^\]]*78/);
});

test('mobile, reduced motion and no-JavaScript layouts preserve all real content', () => {
  const css = read('components/gpt_BlogSection.module.css');
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /\.slide \{ flex-basis: 91%; grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.viewport \{ overflow-x: auto/);
  assert.match(css, /\.slide\[data-blog-clone\] \{ display: none/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.track \{ display: grid; gap: 44px; transform: none !important/);
  assert.match(css, /\.controls button:focus-visible/);
  assert.match(css, /width: 46px; height: 46px/);
});

test('handoff consumes first, changes outgoing content only while covered, releases and reverses', () => {
  const { sectionHandoffState } = load('components/gpt_sectionHandoffState.ts');
  assert.equal(sectionHandoffState(0).active, false);
  assert.equal(sectionHandoffState(1).active, false);
  for (let index = 0; index <= 100; index++) {
    const state = sectionHandoffState(index / 100);
    if (state.outgoingOpacity > 0 && state.outgoingOpacity < 1) {
      assert.equal(state.cover, 1);
      assert.equal(state.coverOpacity, 1);
      assert.ok(state.shaderProgress >= 1.25);
    }
    for (const key of ['cover', 'coverOpacity', 'outgoingOpacity']) assert.ok(state[key] >= 0 && state[key] <= 1);
    assert.deepEqual(sectionHandoffState(index / 100), state, 'no forward-only state preventing reverse scroll');
  }
  assert.equal(sectionHandoffState(-2).outgoingOpacity, 1);
  assert.equal(sectionHandoffState(2).coverOpacity, 0);
  const source = read('components/gpt_SectionHandoffs.tsx');
  assert.match(source, /outgoing: "\.gpt-hr", incoming: "\.gpt-process"/);
  assert.match(source, /outgoing: "#top-nomad-standard", incoming: "#faq"/);
  assert.match(source, /createHeroDestructionRenderer\(canvas/);
  assert.match(source, /continuous: false/);
  assert.match(source, /webglcontextlost/);
  assert.match(source, /createPortal/);
  assert.match(source, /prefers-reduced-motion: no-preference/);
  assert.doesNotMatch(source, /pin:|wheel|touchmove|getAll\(/);
});

test('the service promise is dark ink without the white-on-cream shadow', () => {
  const css = read('app/globals.css');
  const rule = css.match(/\.gpt-jt-root\[data-motion="on"\] \.gpt-acts-promise \{([^}]+)\}/)[1];
  assert.match(rule, /color: var\(--gpt-ink\)/);
  assert.match(rule, /text-shadow: none/);
});
