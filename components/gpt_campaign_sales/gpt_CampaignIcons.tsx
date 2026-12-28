import type { CampaignService } from "./gpt_salesCampaigns";

// Tabler outline paths (MIT, Paweł Kuna). See gpt_IconLicense.md.
// Monochrome only. Labels in the surrounding HTML carry the accessible names.
export function CampaignIcon({ name }: { name: CampaignService | "whatsapp" }) {
  if (name === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m8.4 7.6 1.2 2-1 1.1c.8 1.6 1.9 2.7 3.5 3.5l1.1-1 2 1.2c.5.3.5.7.2 1.2-.5.8-1.4 1.1-2.4.8-3.4-1-6.1-3.7-7.1-7.1-.3-1 .1-1.8.8-2.4.6-.3 1-.1 1.7.7Z" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {name === "flights" && <>
        <path d="M14.5 6.5l3 -2.9a2.05 2.05 0 0 1 2.9 2.9l-2.9 3l2.5 7.5l-2.5 2.55l-3.5 -6.55l-3 3v3l-2 2l-1.5 -4.5l-4.5 -1.5l2 -2h3l3 -3l-6.5 -3.5l2.5 -2.5l7.5 2.5" />
      </>}
      {name === "visas" && <>
        <path d="M2 7a2 2 0 0 1 2 -2h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2l0 -10" />
        <path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M9 12h-7M15 12h7" />
      </>}
      {name === "hotels" && <>
        <path d="M5 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M22 17v-3h-20M2 8v9M12 14h10v-2a3 3 0 0 0 -3 -3h-7v5" />
      </>}
      {name === "tours" && <>
        <path d="M3 20h18l-6.921 -14.612a2.3 2.3 0 0 0 -4.158 0l-6.921 14.612M7.5 11l2 2.5l2.5 -2.5l2 3l2.5 -2" />
      </>}
      {name === "transfers" && <>
        <path d="M4 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M16 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 17h-2v-11a1 1 0 0 1 1 -1h14a5 7 0 0 1 5 7v5h-2m-4 0h-8M16 5l1.5 7l4.5 0M2 10l15 0M7 5l0 5M12 5l0 5" />
      </>}
      {name === "registration" && <><path d="M7 5H5v16h14V5h-2M8 3h8v4H8zM8 13l3 3 5-6" /></>}
    </svg>
  );
}
