# Next Phase: 01 Project Foundation

**Do not start until the owner accepts Phase 00.**

Scope (from `DEVELOPMENT-ROADMAP.md`): repository and folder structure, Netlify config with security headers, Supabase dev project and migrations, token CSS and base layout, JS core, CI lint, `.env` handling; the image pipeline (`sharp` derivatives, Storage buckets, `KHP` enabled, manifest validation) with representative photography; port the security migration and tests into the real migration set.

Before starting, the owner provides or confirms:
1. Supabase and Netlify accounts and the GitHub repository.
2. Representative photographs: one hero, one category tile and one product (front, back, detail, model) per the manifest.
3. WhatsApp Business number, UPI ID and bank details for configuration (not committed).
4. Answers on the open items in `PROJECT-STATUS.md`.

First tasks: run `tests/security_tests.sql` with real pgTAP via `supabase test db`; replace the local stub schema with the real Supabase one; fix any differences. Exit: preview deploys on Netlify, migration applies to an empty database, security tests pass on Supabase.
Carry forward: Lighthouse performance work (icon subsetting, minified bundles, self-hosted fonts) is measured from the first real build, not assumed.
