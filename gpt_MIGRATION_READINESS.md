# Topnomad.com repository separation

The current website has been copied to the independent topnomad_com folder and the Topnomad-club/Topnomad.com repository. Its canonical origin is https://www.topnomads.com. The existing club project remains in ../topnomad_club with its original Git remote.

The previous migration notes below are historical. Production deployment, DNS and Vercel project linking for topnomads.com still need verification. Existing info@topnomads.club email senders and recipients are retained until a new verified sender is supplied.

# Top Nomads v2 migration readiness

## Local application swap

On 10 December 2026, v2 moved from `site_v2/` into the active `topnomad-site/` path. The complete original v1 repository is archived in `gpt_topnomad_site_v1/` at commit `ba2f25f`.

## Vercel access

The public domain is served by Vercel. The authorized CLI identity was `majiboye44-2551`. Its only accessible scope was `majiboye44-gmailcoms-projects`. The project's list contained no Top Nomads deployment, and Vercel refused access to `topnomads.club` and its `www` deployment in that scope. The live `/plan` returned 404 while `/enquire` redirected, consistent with v1 still serving the domain. The owning account or team could not be identified from that access.

The v1 repository was inspected read-only and was clean. The v2 source is local and has no linked project or Git repository in this workspace. No preview was uploaded and the production aliases were untouched.

## Forms and email

| Capability | v1 | v2 |
| --- | --- | --- |
| Qualification intake | `/apply` and an API route | `/plan` and a Server Action. Old `/apply` and `/enquire` links preserve their context |
| Credential | `RESEND_API_KEY` | `RESEND_API_KEY` |
| Sender and recipient | `info@topnomads.club` and `topnomadsclub@gmail.com` | Same addresses by default, with `TOP_NOMAD_FORMS_RECIPIENT` available as a server-side override |
| Reply-To | Traveller email | Traveller email |
| Backup notification | Resend alert with the original enquiry | Plain-text Resend fallback with the validated enquiry and the same reference |
| Newsletter | Inline form emails the team for manual opt-in handling | Explicit email-app request and social link, as designed in v2 |

Mocked tests verify primary acceptance, fallback acceptance, both notifications failing, and a missing credential. v2 proceeds with qualified WhatsApp handoff when email fails and reports the failed notification separately. No emails or WhatsApp messages were sent. The real key and inbox delivery are still unverified.

## Production gate

1. Have the owner grant access to the Vercel team or project that currently serves `topnomads.club`. Confirm the current production deployment before creating a v2 preview.
2. Confirm `RESEND_API_KEY` in the preview and production environments without sharing its value. Verify the sender domain in Resend. Preserve the existing GA4 measurement ID if the live project uses one. [Vercel environment variables](https://vercel.com/docs/environment-variables) · [Resend send API](https://resend.com/docs/api-reference/emails/send-email)
3. Run one approved test enquiry from the v2 preview and verify the Resend acknowledgement and team inbox. Confirm whether any external integrations still post directly to v1's JSON endpoints.
4. Promote the approved v2 deployment only after those checks and keep the existing production deployment available for rollback.
