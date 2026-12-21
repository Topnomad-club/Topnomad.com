const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');
const base = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(base, file), 'utf8');

function entries(source, variable, questionKey, answerKey) {
  const ast = ts.createSourceFile('gpt_content.ts', source, ts.ScriptTarget.Latest, true);
  let result;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === variable) {
      let value = node.initializer;
      while (ts.isAsExpression(value)) value = value.expression;
      result = value.elements.map(element => Object.fromEntries(element.properties.map(property => {
        assert.ok(ts.isStringLiteral(property.initializer));
        return [property.name.getText(ast), property.initializer.text];
      })));
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.ok(result, `found ${variable}`);
  return result.map(item => ({ question: item[questionKey], answer: item[answerKey] }));
}

const original = entries(read('../gpt_topnomad_site_v1/lib/content.ts'), 'FAQ', 'q', 'a');
const migrated = entries(read('data/gpt_faqs.ts'), 'gptFaqs', 'question', 'answer');

test('all six questions match the original site, in order', () => {
  assert.equal(migrated.length, 6);
  assert.deepEqual(migrated.map(item => item.question), original.map(item => item.question));
});

test('answers preserve source copy, removing only the obsolete site-wide pricing clause', () => {
  const normalized = original.map(item => ({
    ...item,
    answer: item.answer.replace(': nothing else on the site carries a set price.', '.'),
  }));
  assert.deepEqual(migrated, normalized);
  assert.ok(migrated.every(item => !/[\u2014]/.test(item.question + item.answer)));
});

test('production HTML places the complete FAQ between standard and closing', () => {
  const html = read('.next/server/app/index.html');
  const standard = html.indexOf('id="top-nomad-standard"');
  const faq = html.indexOf('id="faq"');
  const closing = html.indexOf('id="where-next"');
  assert.ok(standard >= 0 && faq > standard && closing > faq);
  const section = html.slice(faq, closing);
  assert.equal((section.match(/<details\b/g) || []).length, 6);
  assert.equal((section.match(/<summary\b/g) || []).length, 6);
  assert.equal((section.match(/name="gpt-home-faq"/g) || []).length, 6);
  assert.equal((section.match(/<details[^>]*\sopen=""/g) || []).length, 1);
  assert.ok(section.includes('aria-labelledby="gpt-faq-heading"'));
  assert.ok(!section.includes('data-closing-handoff'));
  assert.ok(!section.includes('Where next?'));
  assert.ok(!html.slice(standard, faq).includes('Where next?'));
  assert.equal((html.match(/id="top"/g) || []).length, 1);
  for (const item of migrated) {
    const escaped = text => text.replaceAll('&', '&amp;').replaceAll("'", '&#x27;').replaceAll('"', '&quot;');
    assert.ok(section.includes(escaped(item.question)), item.question);
    assert.ok(section.includes(escaped(item.answer)), item.question + ' server-rendered answer');
  }
});

test('FAQ has scoped mobile, keyboard and reduced-motion fallbacks; no scroll hold', () => {
  const css = read('components/gpt_FAQSection.module.css');
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.question:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(read('components/gpt_FAQSection.tsx'), /pin:\s*true|preventDefault/);
});
