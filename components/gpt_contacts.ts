/** Every email given to the site lands in one Resend contact list. Resend keys
 * contacts by address, so a returning person is updated, never added twice. */
const API = "https://api.resend.com";
const SEGMENTS = { newsletter: "Newsletter", enquiry: "Enquiries" } as const;
export type ContactSource = keyof typeof SEGMENTS;

const segmentIds = new Map<string, string>();
const text = (value: unknown) => typeof value === "string" ? value : "";

/** "new" when this added or resubscribed someone, "known" when nothing changed,
 * null when Resend did not confirm. Never logs the address. */
export async function saveContact(source: ContactSource, address: string, name = ""): Promise<"new" | "known" | null> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  let outcome: "new" | "known" = "new";
  const email = address.trim().toLowerCase();
  const signal = AbortSignal.timeout(9000);
  const call = async (method: string, path: string, body?: object) => {
    const response = await fetch(API + path, {
      method, cache: "no-store", signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json().catch(() => null) as Record<string, unknown> | null;
    return { status: response.status, ok: response.ok, id: text(data?.id), error: text(data?.name), data };
  };
  const failed = (step: string, result: { status: number; error: string }) =>
    console.error(`Contact ${step} failed: HTTP ${result.status} ${/^[a-z_]{1,64}$/.test(result.error) ? result.error : ""}`.trim());
  const path = `/contacts/${encodeURIComponent(email)}`;

  try {
    const existing = await call("GET", path);
    if (existing.ok && existing.id) {
      if (source === "enquiry" || existing.data?.unsubscribed === false) outcome = "known";
      // Signing up is a fresh opt-in. An enquiry never changes someone's choice.
      if (source === "newsletter") {
        const updated = await call("PATCH", path, { unsubscribed: false });
        if (!updated.ok) { failed("update", updated); return null; }
      }
    } else if (existing.status === 404) {
      const [first, ...rest] = name.trim().split(/\s+/);
      const created = await call("POST", "/contacts", {
        email, ...(first ? { first_name: first } : {}), ...(rest.length ? { last_name: rest.join(" ") } : {}),
        // The privacy policy promises that an enquiry does not subscribe anyone.
        unsubscribed: source !== "newsletter",
      });
      if (!created.ok || !created.id) { failed("creation", created); return null; }
    } else { failed("lookup", existing); return null; }
  } catch {
    console.error("Contact could not be saved: Resend did not respond.");
    return null;
  }

  // Grouping is a convenience. The address is already safe if this part fails.
  try {
    const segment = SEGMENTS[source];
    let id = segmentIds.get(segment);
    if (!id) {
      const list = await call("GET", "/segments");
      if (!list.ok) { failed("segment lookup", list); return outcome; }
      const rows = Array.isArray(list.data?.data) ? list.data.data as { id?: unknown; name?: unknown }[] : [];
      id = text(rows.find(row => row.name === segment)?.id) || (await call("POST", "/segments", { name: segment })).id;
      if (id) segmentIds.set(segment, id);
    }
    const added = id ? await call("POST", `${path}/segments/${id}`) : { ok: false, status: 0, error: "" };
    if (!added.ok) { segmentIds.delete(segment); failed("segment", added); }
  } catch { console.error("Contact saved, but Resend did not confirm its segment."); }
  return outcome;
}
