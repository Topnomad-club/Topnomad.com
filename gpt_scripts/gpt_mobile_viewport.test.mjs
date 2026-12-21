import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const ts = require('typescript');

function mount(initialWidth, initialHeight) {
  const styles = new Map(), listeners = new Map();
  const window = { innerWidth: initialWidth, addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener: key => listeners.delete(key) };
  let effect, height = initialHeight, measures = 0;
  const ref = { current: { getBoundingClientRect() { measures++; return { height }; } } };
  const react = { useRef: () => ref, useLayoutEffect: fn => { effect = fn; } };
  const code = ts.transpileModule(readFileSync(new URL('../components/gpt_MobileViewport.tsx', import.meta.url), 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText;
  const module = { exports: {} };
  const document = { documentElement: { style: { setProperty: (key, value) => styles.set(key, value), removeProperty: key => styles.delete(key) } } };
  vm.runInThisContext(`(function(require,module,exports,window,document){${code}\n})`)(
    id => id === 'react' ? react : require(id), module, module.exports, window, document,
  );
  module.exports.default();
  const cleanup = effect();
  return { styles, listeners, cleanup, get measures() { return measures; }, resize(width, newHeight) { window.innerWidth = width; height = newHeight; listeners.get('resize')(); } };
}

test('phone geometry ignores browser chrome and keyboard height changes', () => {
  const app = mount(390, 844);
  assert.equal(app.styles.get('--gpt-mobile-vh'), '8.44px');
  for (const height of [766, 844, 420, 844]) app.resize(390, height);
  assert.equal(app.measures, 1);
  assert.equal(app.styles.get('--gpt-mobile-vh'), '8.44px');
  app.cleanup();
  assert.equal(app.styles.size, 0);
  assert.equal(app.listeners.size, 0);
});

test('real width changes remeasure phones and restore CSS viewport units on desktop', () => {
  const app = mount(390, 844);
  app.resize(430, 932);
  assert.equal(app.styles.get('--gpt-mobile-vh'), '9.32px');
  app.resize(844, 390);
  assert.equal(app.styles.size, 0);
  app.resize(390, 844);
  assert.equal(app.styles.get('--gpt-mobile-vh'), '8.44px');
  app.cleanup();
});
