import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  campaigns,
  campaignBalanceLabel,
  campaignDeposit,
  campaignWhatsappUrl,
  formatNaira,
  getCampaign,
} from "../../lib/gpt_campaigns.ts";
import { deckPoses } from "./gpt_deckMotion.ts";

const campaign = campaigns[0];
const root = new URL("../../", import.meta.url);
const source = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

test("campaign lookup rejects unknown campaigns instead of inventing content", () => {
  assert.equal(getCampaign(campaign.slug), campaign);
  assert.equal(getCampaign("not-a-real-trip"), undefined);
  assert.equal(getCampaign("toString"), undefined);
});

test("offer uses the current per-person price and the Offers-tab terms, not the old December ones", () => {
  // Terms from the founder's Sales Pipeline sheet, Offers tab (30 Nov 2026): no deposit, full payment by 31 Dec 2026.
  assert.equal(formatNaira(campaign.price), "₦6,500,000");
  assert.equal(campaignDeposit(campaign), null);
  assert.equal(campaignBalanceLabel(campaign), "31 December 2026");
  assert.match(campaign.refundNote ?? "", /refunded except the visa fee and the processing fee/);
  assert.equal(campaign.journey.filter(card => card.kind === "destination").reduce((total, card) => total + card.days, 0), campaign.days);
  assert.equal(campaign.days, 11);
});

test("one genuine WhatsApp destination with safely encoded campaign identity", () => {
  const url = new URL(campaignWhatsappUrl(campaign));
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/2349124868201");
  assert.ok(url.searchParams.get("text").includes(campaign.title));
});

test("every declared photograph exists locally; copy contains no em dashes", () => {
  for (const item of campaigns) {
    assert.ok(!JSON.stringify(item).includes("—"));
    for (const image of [item.hero, ...item.journey.map((card) => card.image).filter(Boolean)]) {
      assert.ok(existsSync(fileURLToPath(new URL(`public${image.src}`, root))), image.src);
    }
  }
});

test("deck starts honestly with one visible card, not a fabricated future stack", () => {
  for (const mobile of [false, true]) {
    const poses = deckPoses(0, 3, mobile);
    assert.deepEqual(poses.map((pose) => pose.visible), [true, false, false]);
    assert.equal(poses[0].scale, 1);
    assert.ok(poses[1].xPercent > -50);
    assert.ok(poses[2].xPercent < -50);
  }
});

test("next card settles level and the previous card recedes", () => {
  const poses = deckPoses(.5, 3, false);
  near(poses[1].xPercent, -50);
  near(poses[1].rotation, 0);
  near(poses[0].scale, .965);
  near(poses[0].yPercent, -54);
  assert.equal(poses[2].visible, false);
});

test("mobile keeps the same deal but with less lateral travel and rotation", () => {
  const desktop = deckPoses(.12, 3, false);
  const mobile = deckPoses(.12, 3, true);
  assert.ok(Math.abs(mobile[1].xPercent + 50) < Math.abs(desktop[1].xPercent + 50));
  assert.ok(Math.abs(mobile[1].rotation) < Math.abs(desktop[1].rotation));
  assert.ok(mobile[0].scale <= desktop[0].scale && mobile[0].scale >= .965);
});

test("touch cards have a finite settled reading interval without extra scroll", () => {
  assert.deepEqual(deckPoses(.4, 3, true), deckPoses(.49, 3, true));
  assert.deepEqual(deckPoses(.9, 3, true), deckPoses(1, 3, true));
  near(deckPoses(.4, 3, true)[1].rotation, 0);
  for (let index = 0; index < 3; index++) {
    const before = deckPoses(.5 - 1e-11, 3, true)[index];
    const after = deckPoses(.5 + 1e-11, 3, true)[index];
    near(before.xPercent, after.xPercent);
    near(before.yPercent, after.yPercent);
    near(before.scale, after.scale);
  }
});

test("phone framing preserves safe areas, price hierarchy and readable text fallback", () => {
  const css = source("gpt_CampaignSalesPage.module.css");
  const motion = source("gpt_CampaignMotion.tsx");
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
  assert.ok(css.includes('.price strong { width: 100%;'));
  assert.ok(motion.includes('card.scrollHeight <= card.clientHeight + 1'));
  assert.ok(motion.includes('if (!copyFits) deck.removeAttribute("data-stack-mode")'));
});

test("forward and backward scroll give exactly the same pose at the same progress", () => {
  const samples = [0, .05, .149, .15, .3, .499999, .5, .500001, .8, 1];
  const forward = samples.map((progress) => deckPoses(progress, 3, true));
  const reverse = samples.slice().reverse().map((progress) => deckPoses(progress, 3, true)).reverse();
  assert.deepEqual(forward, reverse);
  for (let index = 0; index < 3; index++) {
    const before = deckPoses(.5 - 1e-11, 3, false)[index];
    const after = deckPoses(.5 + 1e-11, 3, false)[index];
    near(before.xPercent, after.xPercent);
    near(before.yPercent, after.yPercent);
    near(before.rotation, after.rotation);
    near(before.scale, after.scale);
  }
});

test("final pose exposes the complete stack and data-driven card counts work", () => {
  for (const count of [2, 3, 4, 5]) {
    const poses = deckPoses(1, count, false);
    assert.equal(poses.length, count);
    assert.ok(poses.every((pose) => pose.visible));
    near(poses.at(-1).scale, 1);
    near(poses.at(-1).xPercent, -50);
    near(poses.at(-1).rotation, 0);
  }
  assert.deepEqual(deckPoses(0, 0, false), []);
  assert.equal(deckPoses(.5, 1, true)[0].scale, 1);
  assert.deepEqual(deckPoses(-2, 3, false), deckPoses(0, 3, false));
  assert.deepEqual(deckPoses(3, 3, false), deckPoses(1, 3, false));
});

test("icons are monochrome SVG and the template has compact navigation and footer without image-inspection exits", () => {
  const icons = source("gpt_CampaignIcons.tsx");
  const fills = [...icons.matchAll(/(?:stroke|fill)="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(fills.every((fill) => fill === "none" || fill === "currentColor"));
  const page = source("gpt_CampaignSalesPage.tsx");
  assert.ok(/<nav\b/.test(page));
  assert.ok(page.includes("<CampaignBackLink"));
  assert.ok(page.includes("<Footer"));
  assert.ok(!/gallery/i.test(page));
  assert.ok(!/NewsletterPopup|CampaignGallery|Carousel/.test(page));
  assert.ok(page.includes("gpt-mobile-arrow"));
  assert.ok(page.includes("gpt-desktop-arrow"));
  assert.ok(!page.includes("—"));
});

test("static CSS is readable and stacking is an opt-in enhancement", () => {
  const css = source("gpt_CampaignSalesPage.module.css");
  const motion = source("gpt_CampaignMotion.tsx");
  assert.ok(css.includes('[data-stack-mode="active"]'));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));
  assert.ok(motion.includes("if (reduced) return"));
  assert.ok(motion.includes("cards.length > 1 && enoughHeight"));
  assert.ok(!motion.includes("ScrollTrigger.getAll"));
  assert.ok(!motion.includes("preventDefault"));
  assert.ok(!/transition:\s*all/.test(css));
});

test("chapter handoffs use canonical masks and only the journey is pinned", () => {
  const motion = source("gpt_CampaignMotion.tsx");
  const page = source("gpt_CampaignSalesPage.tsx");
  assert.ok(motion.includes('mask: "lines"'));
  assert.ok(motion.includes('autoSplit: true'));
  assert.ok(motion.includes('[data-campaign-hero-scene]'));
  assert.ok(motion.includes('[data-campaign-diagram]'));
  assert.equal((motion.match(/pin: true/g) || []).length, 1);
  assert.ok(page.includes('id="gpt-journey-heading" data-campaign-display'));
  assert.ok(page.includes('id="gpt-handled-heading" data-campaign-display'));
});

test("hero fits ordinary desktop viewport heights and diagram hover is pointer gated", () => {
  const css = source("gpt_CampaignSalesPage.module.css");
  assert.ok(!css.includes("max(700px"));
  assert.ok(css.includes("min-height: 100svh"));
  assert.ok(!css.includes("--campaign-frame-gap"));
  assert.ok(css.includes("min(8.8vw, 14svh)"));
  assert.ok(css.includes(".serviceTile:hover"));
  assert.ok(css.includes("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"));
});

test("zoomed laptop deck and compact offer retain their intended hierarchy", () => {
  const css = source("gpt_CampaignSalesPage.module.css");
  const motion = source("gpt_CampaignMotion.tsx");
  assert.ok(motion.includes('enoughHeight: "(min-height: 480px)"'));
  assert.ok(css.includes('(max-height: 680px)'));
  assert.ok(css.includes('.offerDestinations { grid-row: 1 / 3; }'));
  assert.ok(!css.includes('.offerAction { grid-column: 1 / 3;'));
  assert.ok(!css.includes('z-index: -1'));
  assert.ok(motion.includes('refreshPriority: 1'));
});
