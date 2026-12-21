import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";

const folder = dirname(fileURLToPath(import.meta.url));
const app = resolve(folder, "../..");
const require = createRequire(import.meta.url);
const ts = require("typescript");

function setup(responses, env = { RESEND_API_KEY: "test-only" }) {
  const loaded = new Map();
  const sent = [];
  const fetch = async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    const response = responses[sent.length];
    sent.push(JSON.parse(options.body));
    if (!response || response instanceof Error) throw response ?? new Error("Unexpected email attempt");
    return response;
  };

  function load(file) {
    if (loaded.has(file)) return loaded.get(file);
    const module = { exports: {} };
    const code = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
    } }).outputText;
    function localRequire(name) {
      if (name === "next/headers") return { headers: async () => new Headers({ "x-forwarded-for": "192.0.2.1" }) };
      if (name.startsWith("@/")) return load(resolve(app, name.slice(2) + ".ts"));
      if (name.startsWith(".")) return load(resolve(dirname(file), name + ".ts"));
      return require(name);
    }
    vm.runInThisContext(`(function (require, module, exports, process, fetch, console) { ${code}\n })`, { filename: file })(
      localRequire, module, module.exports, { env }, fetch, { error() {} },
    );
    loaded.set(file, module.exports);
    return module.exports;
  }
  const { fieldsFor } = load(resolve(folder, "gpt_planConfig.ts"));
  const { submitPlan } = load(resolve(folder, "gpt_submitPlan.ts"));
  const answers = {};
  for (const stage of [0, 1]) {
    for (const field of fieldsFor("trip", stage, answers)) {
      if (!field.required || answers[field.id]) continue;
      if (field.type === "countries") answers[field.id] = ["Japan"];
      else if (field.type === "checkboxes") answers[field.id] = [field.options[0]];
      else if (field.type === "select") answers[field.id] = field.options[0];
      else if (field.type === "budget") answers[field.id] = "$2k-$5k";
      else if (field.type === "number") answers[field.id] = "2";
      else answers[field.id] = "Not decided yet";
    }
  }
  const request = {
    path: "trip", answers, company: "", context: {},
    contact: { name: "Test Traveller", email: "traveller@example.test", channel: "Email", consent: "yes" },
  };
  return { submitPlan, request, sent };
}

const accepted = () => Response.json({ id: "mock-resend-id" });
const rejected = () => Response.json({ message: "Mock rejection" }, { status: 403 });

test("v2 notifies the v1 team inbox with the verified-domain sender and traveller Reply-To", async () => {
  const app = setup([accepted()]);
  const result = await app.submitPlan(app.request);
  assert.equal(result.delivered, true);
  assert.equal(app.sent.length, 1);
  assert.equal(app.sent[0].from, "Top Nomads enquiries <info@topnomads.club>");
  assert.deepEqual(app.sent[0].to, ["topnomadsclub@gmail.com"]);
  assert.equal(app.sent[0].reply_to, "traveller@example.test");
  assert.match(app.sent[0].text, /Qualification: Qualified/);
});

test("an acknowledged fallback carries the same reference and respects the configured inbox", async () => {
  const app = setup([rejected(), accepted()], { RESEND_API_KEY: "test-only", TOP_NOMAD_FORMS_RECIPIENT: "ops@example.test" });
  const result = await app.submitPlan(app.request);
  assert.equal(result.delivered, true);
  assert.equal(app.sent.length, 2);
  for (const message of app.sent) {
    assert.deepEqual(message.to, ["ops@example.test"]);
    assert.ok(message.subject.includes(result.reference));
    assert.match(message.text, /traveller@example.test/);
  }
  assert.equal(app.sent[1].from, "Top Nomads system <info@topnomads.club>");
});

test("missing keys and unacknowledged notifications preserve qualification without claiming delivery", async () => {
  const missing = setup([], {});
  const missingResult = await missing.submitPlan(missing.request);
  assert.equal(missingResult.delivered, false);
  assert.equal(missing.sent.length, 0);
  const failed = setup([new Error("Mock timeout"), Response.json({})]);
  const failedResult = await failed.submitPlan(failed.request);
  assert.equal(failedResult.delivered, false);
  assert.equal(failedResult.qualified, true);
  assert.match(failedResult.whatsappUrl, /^https:\/\/wa\.me\//);
  assert.equal(failed.sent.length, 2);
});
