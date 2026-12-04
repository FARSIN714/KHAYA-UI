# KHAYA — Security Architecture

> **Status: DESIGN (Phase 00). No control described here is implemented or tested yet.**
> Nothing in this document is a claim of compliance or a test result. A penetration test and a legal review are scheduled for Phase 16.

Related: `ARCHITECTURE.md`, `DATABASE-DESIGN.md`.

---

## 1. Principles

1. **The browser is untrusted.** Prices, quantities, stock, roles, ownership and status transitions are decided on the server.
2. **Authorization lives in the database.** Row Level Security plus `SECURITY DEFINER` functions. UI hiding is cosmetic.
3. **Least privilege.** Anon can only read published catalogue and call two public Edge Functions. Customers see only their rows. Staff get permissions by role, not blanket access.
4. **Secrets never ship to the browser.** Only the Supabase URL and anon key are public by design.
5. **Deny by default.** RLS on every table. A table with no policy is inaccessible to clients.
6. **Everything sensitive is logged.** Role changes, payment verification, price changes, status changes, settings edits.
7. **Money and stock mutate in one transaction, one function.**
8. **Opening WhatsApp is not proof of sale.**

---

## 2. Authentication architecture

### 2.1 Methods

| Method | Status | Notes |
|---|---|---|
| Email + password | Planned Phase 02 | Min length 10, breached-password check where Supabase plan supports it. |
| Magic link | Planned Phase 02 | Redirect URLs allow-listed per environment. |
| Phone OTP | Decision pending | Needs an SMS provider; India DLT registration requirements apply. |
| Social login (Google) | Optional, later | |
| Guest | Always | No account needed to browse, wishlist (local), bag (local), enquire. |

### 2.2 Session handling

- `supabase-js` stores the session in `localStorage` by default. Because the site runs a strict CSP and self-hosted scripts, XSS exposure is minimised, but a stored session remains reachable by script; this is accepted for customers and mitigated for admins by short JWT lifetime (1 h), refresh-token rotation and reuse detection (Supabase settings), and CSP.
- Admin sessions: separate login page, `aal2` (MFA/TOTP) **required** for every staff role (see §8).
- Logout calls `signOut({ scope: 'global' })` for admins on password change or suspected compromise.

### 2.3 Account lifecycle

```
sign up ─► auth.users ─(trigger)─► profiles + user_roles(customer)
staff created by admin-user-management Edge Function (service role) ─► user_roles(staff role)
disable ─► profiles.is_active=false  (has_permission returns false; RLS ownership policies also check is_active)
```

- No self-service role elevation. `user_roles` has no client write policy.
- First `super_admin` is created by a one-time SQL migration run by the owner, not by the app.

---

## 3. Authorization model

- **Roles → permissions** in tables (`roles`, `permissions`, `role_permissions`, `user_roles`).
- `has_permission(text)` is `SECURITY DEFINER`, `STABLE`, `search_path = ''`, keyed on `auth.uid()`. It denies unless the profile is **active** (normal *and* super_admin path), and for staff roles the verified JWT claim `aal` is `aal2` (switch `private.security_settings.require_staff_mfa`, fails closed). It never returns NULL and is not executable by `anon`. Code: `supabase/design/migrations/0002a_security_corrections.sql` §1.
- **JWT claims are not trusted for authorization.** A custom claim (e.g. `app_role`) may be added later purely for UI convenience; policies never read it.
- The browser calls `get_my_permissions()` to decide which admin sections to render.
- Permission checks occur in three places: RLS policies, SQL functions, Edge Functions (which call `has_permission` through a user-scoped client, never through the service-role client).

---

## 4. Role and permission matrix (design)

`●` = granted. Blank = not granted. `super_admin` holds every permission through `has_permission`, but only while active and (for staff) at `aal2`.

| Permission | customer | sales_agent | catalog_manager | inventory_manager | fulfillment_staff | content_editor | admin |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| catalog.read_all (drafts, archived) | | ● | ● | ● | | ● | ● |
| categories.write / collections.write | | | ● | | | | ● |
| products.write / variants.write / media.write / sizecharts.write | | | ● | | | | ● |
| inventory.read | | ● | ● | ● | ● | | ● |
| inventory.adjust | | | | ● | | | ● |
| reservations.manage | | ● | | ● | | | ● |
| enquiries.read / enquiries.manage | | ● | | | | | ● |
| crm.read / crm.write | | ● | | | | | ● |
| customers.read | | ● | | | ● | | ● |
| customers.write | | | | | | | ● |
| orders.read | own only (RLS) | ● | | ● | ● | | ● |
| orders.create | | ● | | | | | ● |
| orders.update | | | | | ● | | ● |
| orders.cancel | | | | | | | ● |
| payments.read | | ● | | | | | ● |
| payments.verify | | | | | | | ● |
| shipments.write | | | | | ● | | ● |
| returns.read / returns.process | own request | | | | ● | | ● |
| coupons.write | | | | | | | ● |
| reviews.moderate | | | | | | ● | ● |
| banners.write / content.write | | | | | | ● | ● |
| settings.read | | | | | | | ● |
| settings.write / whatsapp.settings | | | | | | | ● |
| reports.read / reports.export | | | | | | | ● |
| users.manage | | | | | | | ● (cannot grant super_admin) |
| roles.manage / audit.read | | | | | | | `super_admin` only |

Separation-of-duties rule (proposed): the person who creates a payment record should not be the only person who verifies it. In a one- or two-person business this is relaxed, but `verified_by` is always recorded and audit-logged.

---

## 5. Row Level Security policies

All policies below are design examples. Each will have a pgTAP test proving allow and deny behaviour in Phase 02+.

### 5.1 Public catalogue (anon + authenticated)

```sql
create policy categories_public_read on categories for select to anon, authenticated
  using (is_active and deleted_at is null);
create policy collections_public_read on collections for select to anon, authenticated
  using (is_active and deleted_at is null and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()));
create policy products_public_read on products for select to anon, authenticated
  using (status = 'active' and deleted_at is null);
create policy colors_public_read on product_colors for select to anon, authenticated
  using (is_active and exists (select 1 from products p where p.id = product_id and p.status='active' and p.deleted_at is null));
create policy variants_public_read on product_variants for select to anon, authenticated
  using (is_active and exists (select 1 from products p where p.id = product_id and p.status='active' and p.deleted_at is null));
```

Concern: `product_variants` exposes `stock_on_hand` to anon. Mitigation: revoke column select on `stock_on_hand` from `anon` and `authenticated`, grant select on the other columns, and expose availability via `v_variant_public` (band only).

```sql
revoke select on product_variants from anon, authenticated;
grant select (id, product_id, color_id, size_label, sku, price_override_paise, max_qty_per_order, is_active)
  on product_variants to anon, authenticated;
```

Staff with `inventory.read` read stock through a function or a view guarded by `has_permission`.

### 5.2 Staff catalogue writes

```sql
create policy products_staff_write on products for all to authenticated
  using (has_permission('products.write')) with check (has_permission('products.write'));
create policy products_staff_read_all on products for select to authenticated
  using (has_permission('catalog.read_all'));
```

### 5.3 Customer-owned data

```sql
create policy profiles_self_read on profiles for select to authenticated using (id = auth.uid());
create policy profiles_self_update on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- is_active and any role column are not client-writable: column-level grant
revoke update on profiles from authenticated;
grant update (full_name, phone_e164, preferred_lang, default_address, marketing_opt_in) on profiles to authenticated;

create policy wishlist_owner on wishlists for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy wishlist_items_owner on wishlist_items for all to authenticated
  using (exists (select 1 from wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (exists (select 1 from wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

create policy enquiries_owner_read on sales_enquiries for select to authenticated using (profile_id = auth.uid());
create policy orders_owner_read on orders for select to authenticated using (profile_id = auth.uid());
create policy order_items_owner_read on order_items for select to authenticated
  using (exists (select 1 from orders o where o.id = order_id and o.profile_id = auth.uid()));
create policy shipments_owner_read on shipments for select to authenticated
  using (exists (select 1 from orders o where o.id = order_id and o.profile_id = auth.uid()));
create policy returns_owner_read on return_requests for select to authenticated using (profile_id = auth.uid());
create policy reviews_public_read on reviews for select to anon, authenticated using (status = 'approved');
create policy reviews_owner_insert on reviews for insert to authenticated
  with check (profile_id = auth.uid() and status = 'pending');
```

Guests have no database identity, so they can read nothing about their enquiry directly; they receive `public_ref` and the WhatsApp link in the function response. (Order tracking by guests is a later option using a signed one-time token; not in scope now.)

### 5.4 Staff operational data

```sql
create policy enquiries_staff_read on sales_enquiries for select to authenticated using (has_permission('enquiries.read'));
create policy enquiry_items_staff_read on enquiry_items for select to authenticated using (has_permission('enquiries.read'));
create policy leads_staff on crm_leads for all to authenticated
  using (has_permission('crm.read')) with check (has_permission('crm.write'));
create policy notes_staff on crm_notes for all to authenticated
  using (has_permission('crm.read')) with check (has_permission('crm.write') and author_id = auth.uid());
create policy orders_staff_read on orders for select to authenticated using (has_permission('orders.read'));
create policy payments_staff_read on payments for select to authenticated using (has_permission('payments.read'));
create policy movements_staff_read on inventory_movements for select to authenticated using (has_permission('inventory.read'));
create policy audit_super_read on audit_logs for select to authenticated using (has_permission('audit.read'));
```

Optional hardening: agents see only enquiries assigned to them or unassigned (`assigned_to = auth.uid() or assigned_to is null or has_permission('enquiries.manage_all')`).

### 5.5 Tables with no client write path

`inventory_movements`, `stock_reservations`, `orders`, `order_items`, `payments`, `enquiry_items`, `enquiry_events`, `audit_logs`, `idempotency_keys`, `coupon_redemptions`, `whatsapp_threads`, `whatsapp_messages`, `user_roles`, `role_permissions`: no `INSERT/UPDATE/DELETE` policy for `anon` or `authenticated`. Writes happen inside `SECURITY DEFINER` functions or Edge Functions with service role after authorization.

### 5.6 Settings

```sql
create policy settings_public_read on settings for select to anon, authenticated using (is_public);
create policy settings_staff_read  on settings for select to authenticated using (has_permission('settings.read'));
create policy settings_staff_write on settings for all to authenticated
  using (has_permission('settings.write')) with check (has_permission('settings.write'));
```

Secrets (Meta tokens, UPI beneficiary details if sensitive) never live in `settings`; they live in Supabase secrets.

### 5.7 SECURITY DEFINER rules

- Always `set search_path = public` (or empty with schema-qualified names).
- `revoke all … from public` then grant explicitly.
- First statement checks permission or ownership.
- No dynamic SQL built from user input.
- Reviewed in every PR that adds or changes one.

---

## 6. Storage security

| Bucket | Select | Insert/Update/Delete |
|---|---|---|
| `product-media` | Public | `has_permission('media.write')` |
| `site-media` | Public | `has_permission('content.write')` |
| `payment-proofs` | Staff with `payments.read`, via signed URL (60 s). Uploader (by `owner = auth.uid()` metadata) | Signed upload URL from `signed-upload-url` function only |
| `customer-docs` | Owner and staff with `returns.read` | Owner, restricted to own folder `{auth.uid()}/…` |

```sql
create policy proofs_staff_read on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and has_permission('payments.read'));
create policy docs_owner_rw on storage.objects for all to authenticated
  using (bucket_id = 'customer-docs' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'customer-docs' and (storage.foldername(name))[1] = auth.uid()::text);
```

Controls: MIME allow-list (JPEG, PNG, WebP, PDF for proofs), max size (5 MB proofs, 10 MB product images), randomised UUID filenames, no user-supplied path segments, EXIF stripped on product images at upload time, content-disposition `attachment` for proofs.

Guest payment-proof upload: Phase 10 decision. Preferred approach is for staff to upload on the customer's behalf from WhatsApp, or for the customer to receive a signed one-time upload link tied to the enquiry. No anonymous upload to a bucket.

---

## 7. Edge Function security

| Control | Implementation |
|---|---|
| Authentication | Staff functions: verify JWT with an **anon-key, user-scoped client** and call `has_permission`. Service-role client created only after authorization passes. |
| Input validation | Strict schema validation (hand-written or a small Deno schema lib). Reject unknown fields. Length, range and format checks (phone E.164, PIN 6 digits, qty 1–20). |
| Price integrity | `create-enquiry` and `validate-bag` ignore any client price. They load variants and compute totals. |
| CORS | Allow-list of production, staging and Netlify preview origins. No `*`. |
| Idempotency | `Idempotency-Key` header (UUID generated at bag submit). Stored with request hash; replays return the original response; same key with different body → 409. |
| Rate limiting | See §8. |
| Error handling | No stack traces or SQL errors returned. Stable codes. |
| Logging | Structured; no full phone numbers (last 4 digits), no tokens, no payment references. |
| Cron-triggered | Require `x-cron-secret` header matching secret; constant-time compare. |
| Webhook | Verify `X-Hub-Signature-256` HMAC with the Meta app secret over the **raw** body; reject mismatches; dedupe on `wamid`; respond 200 quickly. Disabled unless `whatsapp.cloud_api_enabled` is true. |
| Dependencies | Pin versions and import-map hashes. |

---

## 8. Abuse prevention and rate limiting

| Surface | Limit (initial proposal; tune with real traffic) | Mechanism |
|---|---|---|
| `create-enquiry` | 5 per IP per 10 min, 20 per IP per day, 3 per phone per hour | Table-based counter in Postgres keyed on a salted hash of IP and phone; returns 429 with `Retry-After`. |
| `validate-bag` | 60 per IP per 10 min | Same. |
| Login / signup | Supabase Auth built-in limits; tighten in dashboard | |
| Magic link / OTP | Supabase limits; OTP cost cap if SMS enabled | |
| Admin login | 5 failed attempts → temporary lock (Auth config + Netlify/WAF if available) | |
| Honeypot | Hidden form field `website`; non-empty → silently accept and drop (return a fake success without creating data) | |
| Turnstile/hCaptcha | Optional, enabled when abuse observed | Verified server-side in `create-enquiry` |
| Duplicate submissions | Idempotency key plus a 2-minute duplicate-fingerprint check (same phone + same items) | |

Stored IPs are hashed with a rotating salt (`client_ip_hash`); raw IPs are not persisted.

### 8.1 Admin hardening

- MFA (TOTP) mandatory for all staff; **enforced in the database** by `has_permission()` / `get_my_permissions()` via the `aal2` claim (tested: staff without MFA, with MFA, missing claim). The admin UI uses `get_my_access().needs_mfa_step_up` only to prompt enrolment/step-up.
- Admin pages under `/admin/` carry `X-Robots-Tag: noindex` and `Cache-Control: no-store`.
- Staff accounts created only by `admin-user-management`; no public sign-up path to staff roles.
- Minimum two `super_admin` accounts, stored credentials in a password manager; break-glass procedure documented in Phase 16.
- Idle timeout in admin UI (30 min) plus short JWT lifetime.
- Destructive actions (delete product, cancel order, role change) require typed confirmation and are audit-logged.
- IP allow-listing for admin is **optional** and not planned by default (staff use mobile networks).
- Supabase dashboard access limited to owners; Netlify and GitHub accounts use MFA; GitHub branch protection on `main`.

---

## 9. Frontend security

`_headers` (design; exact values finalised in Phase 01 and tested):

```
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self';
    script-src 'self';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https://<project>.supabase.co;
    media-src 'self' https://<project>.supabase.co;
    font-src 'self';
    connect-src 'self' https://<project>.supabase.co wss://<project>.supabase.co;
    frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
/admin/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

Notes:
- Self-hosting all libraries and fonts allows `script-src 'self'` with no CDN and no inline scripts. `style-src 'unsafe-inline'` is a known concession for GSAP inline styles and Bootstrap components; revisit with nonces or hashes in Phase 15.
- Turnstile (if enabled) requires adding its script origin to `script-src` and `frame-src`.
- **XSS:** all dynamic text is inserted with `.text()` or escaped templates. Rich text from `site_content` is sanitised (allow-list tags) before `.html()`; the sanitiser is a small in-house function with unit tests. Never `eval`, never inline event handlers.
- **Open redirects:** `?next=` parameters accept only same-origin relative paths.
- **WhatsApp URL:** the phone number comes from `settings`, validated to digits only; the message is `encodeURIComponent`-encoded and built server-side.
- **Clickjacking:** `frame-ancestors 'none'`.
- **Subresource integrity:** not needed for self-hosted files; used if any CDN is ever added.
- **Dependency hygiene:** `npm audit` / GitHub Dependabot on the vendor manifest; pinned versions recorded in `docs/VENDOR.md` (to be created in Phase 01).

---

## 10. Threat model (OWASP-style)

| # | Threat | Example | Primary controls | Residual risk / note |
|---|---|---|---|---|
| A01 | Broken access control | Customer reads another's order by changing an id | RLS ownership policies; no client write on sensitive tables; pgTAP deny tests | Misconfigured policy is the main risk; tests are mandatory |
| A01 | Privilege escalation | Customer inserts into `user_roles` | No policy; column-level grants on `profiles` | |
| A02 | Cryptographic failures | Secrets in repo; unencrypted transport | HTTPS/HSTS; secrets in Supabase; secret scanning in CI | Supabase manages at-rest encryption |
| A03 | Injection | SQL injection via filters | PostgREST parameterisation; no dynamic SQL; `ILIKE` input escaped | |
| A03 | XSS | Malicious product name or customer note shown in admin CRM | Escaping, sanitiser, CSP | Customer notes are the highest-risk field; always render as text |
| A04 | Insecure design | Trusting client price | Server recompute and snapshot | |
| A04 | Business-logic abuse | Hoarding stock with fake enquiries | Reservations only by staff at `awaiting_payment`; enquiries do not reserve stock | Spam enquiries still cost staff time → rate limits, captcha |
| A04 | Overselling | Two staff convert simultaneous enquiries | `FOR UPDATE` locks, `CHECK stock_on_hand >= 0`, single-transaction function | Must be proven with concurrent test in Phase 11 |
| A05 | Security misconfiguration | RLS disabled on a new table | CI check: fail if any `public` table lacks RLS (query `pg_tables.rowsecurity`) | |
| A06 | Vulnerable components | Outdated jQuery/Bootstrap | Pinned manifest, Dependabot | |
| A07 | Auth failures | Credential stuffing on admin | MFA, rate limits, breached-password check, short JWT | |
| A07 | Account takeover through magic-link redirect | Open redirect allow-list wrong | Strict redirect URL allow-list per env | |
| A08 | Data integrity failures | Tampered idempotency replay | Request hash comparison | |
| A09 | Logging failures | No trail of who verified a payment | `audit_logs` triggers; function logs | Log retention limits per plan |
| A10 | SSRF | Edge Function fetches user URLs | Functions never fetch user-supplied URLs | |
| — | Scraping | Competitor scrapes catalogue/stock | Public data is public; stock exact counts hidden; rate limits at Netlify if needed | Accepted |
| — | Spam / DoS | Bot floods `create-enquiry` | Rate limit, honeypot, captcha, Supabase plan limits | Large DDoS is handled at platform level |
| — | Payment fraud | Fake UPI screenshot | Staff verify against actual bank/UPI statement, not the screenshot; unique reference constraint | Manual process; human discipline required |
| — | Insider misuse | Staff exports customer list | Least-privilege roles, `reports.export` restricted, audit logs | |

---

## 11. WhatsApp-specific risks

| Risk | Control |
|---|---|
| Customer edits the pre-filled message before sending, changing items or prices | Message includes `public_ref`; staff confirm against the stored enquiry, never the chat text. Prices in the chat are indicative. |
| A user spoofs another person's number in the form | The form number is only a contact hint; staff confirm identity in chat. No account access is granted via WhatsApp. |
| Impersonation: scammers pose as KHAYA | Publish the official number on the site and in policies; payment details shown only by staff from `settings`; advise customers to pay only to the listed UPI/bank details. |
| Phishing links sent from staff accounts | Staff guidance; WhatsApp Business verified profile when eligible. |
| Meta Cloud API token leak | Token only in Supabase secrets; function-level access; rotate on staff departure; feature off by default. |
| Webhook forgery | HMAC verification, verify-token handshake, dedupe by `wamid`. |
| 24-hour customer-service window and template rules | If Cloud API is enabled, outbound free-form messages only within the window; otherwise approved templates. Compliance with Meta's commercial/opt-in policy is the business owner's responsibility. |
| Personal data in chats | WhatsApp is a third-party platform; privacy notice must say so. Staff should not ask for card numbers or OTPs in chat. |
| Shared staff phone / lost device | Use WhatsApp Business multi-device with per-staff access; remove linked devices on departure. |
| Spam enquiries with real-looking numbers | Rate limiting per phone; manual lost/spam status; block list table (Phase 09 option). |
| Unsolicited marketing | Only message customers who initiated contact or opted in (`marketing_opt_in`). |

---

## 12. Payment security (manual methods)

- No card data is ever collected, stored or processed. No gateway integration means PCI scope is minimal. Do not accept card details over WhatsApp.
- UPI/bank details shown to customers come from `settings` and are edited only by `settings.write`; every change is audit-logged and triggers a notification to super admins.
- Verification workflow: customer pays → staff check the **bank or UPI app statement** for matching amount and UTR → mark `verified` with `reference`. A unique index on `(method, reference)` blocks reuse of one UTR across orders.
- COD: collected amount recorded by fulfilment staff at delivery; reconciled by admin.
- Refunds are manual outbound transfers; recorded as `payments.status = 'refunded'` with note and reference.

---

## 13. Data privacy

This section lists design considerations, **not legal advice. Consult counsel** before launch, in particular regarding India's Digital Personal Data Protection Act, 2023 (DPDP Act) and the rules made under it, consumer-protection e-commerce rules, and GST invoicing requirements.

Design intentions:

| Topic | Intention |
|---|---|
| Data minimisation | Collect name, phone, optional email, delivery city/PIN. Address only at order time. |
| Notice and consent | Clear privacy notice (English and Malayalam) at the enquiry form and sign-up; separate unticked marketing opt-in. |
| Purpose limitation | Customer data used for fulfilling enquiries/orders and support; marketing only with opt-in. |
| Access and correction | Customer dashboard shows and edits profile; export-my-data and delete-my-account request flow (Phase 12). |
| Erasure | Account deletion anonymises `profiles`, leaves order records required for tax with minimal identifiers. |
| Retention | See `DATABASE-DESIGN.md` §16; to be confirmed by counsel and accountant. |
| Children | The site is not directed to children; no age-targeted features. |
| Processors | Supabase, Netlify, Meta/WhatsApp, (optional) Cloudflare Turnstile. List them in the privacy policy. Check data-residency and cross-border-transfer implications. |
| Breach response | Documented procedure: contain, assess, notify the authority and affected users as required by law. Draft in Phase 16. |
| Grievance contact | Name and email published on the contact/policy page. |
| Logging | Hash IPs; avoid storing full phone numbers in logs. |

---

## 14. Backup, recovery and continuity

| Item | Plan |
|---|---|
| Database backups | Supabase daily backups. **Point-in-Time Recovery** requires a paid add-on; recommended for production before taking real orders. Verify the actual plan features at setup. |
| Restore drill | Restore to a scratch project at least once before launch and after major schema changes (Phase 16). Record the result honestly in `PROJECT-STATUS.md`. |
| Storage backups | Product images are reproducible from originals kept outside Supabase (owner's drive). Payment proofs are covered by retention policy. Periodic export script (Phase 16). |
| Code | GitHub is the source of truth; protected `main`; tagged releases. |
| Migrations | Forward-only; test on staging first; a failed migration is fixed forward. |
| Secrets | Recorded in the owner's password manager; rotation checklist in Phase 16. |
| Targets (proposed) | RPO ≤ 24 h without PITR (≤ minutes with PITR); RTO ≤ 4 h. Targets are goals, not demonstrated. |

---

## 15. Logging, monitoring and incident response

- **Audit logs** (`audit_logs`): who, what, when, old/new values for sensitive tables. Append-only: no update/delete policy; only `super_admin` can read.
- **Edge Function logs**: structured JSON; request id; outcome code.
- **Alerts** (Phase 16): spike in `create-enquiry` 429s or failures; repeated admin login failures; `fn_adjust_stock` errors; webhook signature failures.
- **Incident steps**: (1) disable affected feature via `settings` flag or function disable; (2) revoke sessions and rotate keys; (3) preserve logs; (4) assess data exposure; (5) notify as legally required; (6) post-incident review.

---

## 16. Secrets handling

| Secret | Location | Never in |
|---|---|---|
| Supabase URL, anon key | `config.js` (public by design) | — |
| Service-role key | Supabase Edge Function environment only | Browser, repo, Netlify env exposed to build output |
| DB password | Password manager; CLI use only | Repo |
| `CRON_SECRET` | Supabase secrets | Repo |
| `META_WHATSAPP_TOKEN`, `META_APP_SECRET`, `META_VERIFY_TOKEN` | Supabase secrets | Repo, `settings` table |
| `TURNSTILE_SECRET` | Supabase secrets | Browser |
| Netlify/GitHub tokens | CI secret store | Repo |

CI includes secret scanning (e.g. gitleaks) and a check that the built `public/` contains no string matching service-role JWT patterns.

---

## 17. Security verification plan

| Check | When | Method |
|---|---|---|
| RLS enabled on all public tables | Every CI run | SQL query on `pg_tables` |
| Allow/deny tests per policy | Each phase | pgTAP |
| Concurrent stock test (overselling) | Phase 11 (design-level run done in Phase 00) | `supabase/design/tests/concurrency.sh`: two real psql sessions; executed on local PostgreSQL 16 |
| Idempotency and rate-limit tests | Phase 08 | Deno tests |
| XSS payload tests in notes/names | Phase 09, 15 | Manual plus unit tests on the sanitiser |
| Header and CSP review | Phase 01, 16 | Browser devtools, securityheaders-style scan |
| Dependency audit | CI weekly | Dependabot / npm audit |
| Penetration test or independent review | Phase 16 | External reviewer recommended; results recorded only when actually done |

Executed so far (Phase 00, local PostgreSQL 16.15 with stubbed Supabase objects, shim instead of real pgTAP): `supabase/design/tests/security_tests.sql` (151 assertions) and `tests/concurrency.sh`. Everything else in the table has **not** been run.

---

## 18. Pre-launch security checklist (to complete in Phase 16)

- [ ] RLS enabled and tested on every table.
- [ ] Anon cannot read `stock_on_hand`, drafts, orders, enquiries, settings that are non-public.
- [ ] Service-role key absent from all browser bundles and git history.
- [ ] MFA enforced for all staff accounts.
- [ ] At least two `super_admin` accounts.
- [ ] CSP and security headers live; admin `noindex, no-store`.
- [ ] Rate limits and honeypot active on `create-enquiry`.
- [ ] Webhook disabled or signature-verified.
- [ ] Storage buckets private/public as specified; proofs unreachable without signed URL.
- [ ] Backups confirmed; restore drill recorded.
- [ ] Privacy policy, terms, return policy reviewed by counsel.
- [ ] Incident contact and procedure documented.
