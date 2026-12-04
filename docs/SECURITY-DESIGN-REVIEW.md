# KHAYA — Security Design Review (Phase 00 final correction)

Scope: the database authorisation design in `DATABASE-DESIGN.md` / `SECURITY-ARCHITECTURE.md` before any Phase 01 migration exists.
Method: the design SQL was loaded into **real PostgreSQL 16.15**, attacked, corrected, and re-tested. Files: `supabase/design/`.

## What was and was not run

| Item | Status |
|---|---|
| Baseline design SQL (`baseline/0001_design_baseline.sql`) loaded into PostgreSQL 16.15 | **Executed** |
| `migrations/0002a_security_corrections.sql` applied on top | **Executed** (no errors; pg_cron not installed locally, job creation skipped by its guard) |
| `tests/security_tests.sql`, 151 assertions | **Executed: 151 run, 0 failed** |
| `tests/concurrency.sh`, two real concurrent sessions, two scenarios | **Executed: PASS** |
| `tests/vuln_demo_baseline.sql` (the original flaw) | **Executed**: an ordinary customer added 1000 units of stock through the original `fn_adjust_stock` |
| Real **pgTAP** | **Not run.** The extension was not available. Tests use pgTAP syntax and run under `tests/pgtap_shim.sql`. Run the same file with `supabase test db` once a project exists. |
| Real **Supabase** (Auth, PostgREST, `auth.jwt()` claims, Storage, pg_cron, role/ownership rules of the hosted `postgres` role) | **Not run.** `local-test/00_supabase_stubs.sql` emulates `auth.uid()`, `auth.jwt()`, the API roles and Supabase's default "grant everything to anon/authenticated/service_role". Behaviour on hosted Supabase must be re-verified in Phase 01. |

## Findings and corrections

| # | Finding (original design) | Correction | Proven by |
|---|---|---|---|
| S1 | `fn_adjust_stock` skipped its permission check when `current_setting('khaya.internal') = 'on'`. Any caller can set that. Demonstrated exploit. | Setting removed everywhere. Manual path `fn_adjust_stock(variant, delta, reason, note)` authorises only with `has_permission('inventory.adjust')`. The 6-argument version is **dropped**. Internal callers use `private.apply_stock_movement`, in a schema the API roles cannot enter, owned by role `khaya_inventory`, with `EXECUTE` revoked from everyone but the migration role. | B1–B11, B29–B32, E16–E20, `vuln_demo_baseline.sql` |
| S2 | `has_permission`: super_admin branch ignored `is_active`; no MFA; granted to `anon`; NULL handling implicit. | Single path: caller must be signed in, profile **active**, staff roles need `aal2`, `super_admin` uses the same gates and only for permissions that exist. Returns `false`, never NULL. Revoked from `anon`. | A1–A17, A25–A26, F1–F2 |
| S3 | `get_my_permissions` ignored active/MFA. Role helpers absent. | Rewritten on `private.effective_roles()`. New `get_my_access()` (UI hint only). | A18–A24 |
| S4 | Stock trigger trusted a session GUC `khaya.allow_stock_write`. | Trigger allows a change only when `current_user = 'khaya_inventory'` (function ownership, not a setting). Applies to `service_role` and the DB owner too. Ledger is append-only; inserts are revoked from API roles. Variants can only be created at 0 stock. | B4, B23–B28, B33–B35 |
| S5 | `fn_convert_enquiry` bypassed authorisation through the flag. | Checks `orders.create`, locks the enquiry row, rejects wrong status/method/duplicate, consumes the enquiry's own reservations, calls `private.apply_stock_movement` in stable variant order, all-or-nothing. | D1–D25, concurrency.sh |
| S6 | Functions executable by `anon`/`PUBLIC` by default; `search_path = public`. | Every function `REVOKE`d from PUBLIC; explicit allow-lists asserted in tests; all `SECURITY DEFINER` functions use `search_path = ''` and qualified names. | E11–E15 |
| S7 | RLS enabled on 2 tables only. | RLS enabled on every public table (deny by default) plus the policies needed now; the rest arrive per table in Phase 01+. Test fails if any table lacks RLS. | E1–E10 |
| S8 | `stock_on_hand` readable by customers through RLS-visible rows; `v_variant_availability` leaked the exact number. | Column privileges hide stock; `fn_stock_levels()` for staff; band-only `v_variant_public`. | G1–G7 + G3b–G3d |
| S9 | `sent_to_whatsapp` implied delivery. | New status model, dedicated verification functions, see below. | C1–C25 |

## Reviewed and found acceptable (with conditions)
* `fn_reserve_stock`: rewritten with the same checks; cannot double-reserve; stock cannot be adjusted below stock reserved for other enquiries (B36–B41).
* `fn_release_expired`: service role only.
* Staff MFA relies on the `aal` claim in the JWT that PostgREST sets from the **verified** token. This is sound only if clients never receive a direct Postgres connection (they must not).

## Known limitations / residual risks
1. A database superuser (Supabase `postgres`/SQL editor) can still `ALTER TABLE … DISABLE TRIGGER` or set `session_replication_role = replica`; break-glass use must be audited. Direct stock edits in the SQL editor fail by design.
2. `GRANT khaya_inventory TO postgres` and `ALTER FUNCTION … OWNER TO khaya_inventory` are required; hosted Supabase permits this for `postgres` in migrations in principle but **it was not verified**.
3. Admin UI must never `select *` from `product_variants` (column privilege error by design): use `fn_stock_levels`.
4. Not yet covered by tests: remaining RLS policies (customers, wishlists, reviews, CMS, audit), `payments` verification flow, Storage policies, Edge Functions, rate limiting, TRUNCATE by privileged roles, return restock and order-cancel restock functions (to be written in Phase 10 with their own tests).
5. Order cancellation/restock and payment verification functions do not exist yet.

## WhatsApp status model (S9)
`created → handoff_initiated → awaiting_customer_message → customer_message_verified_manual | customer_message_verified_webhook → contacted → negotiating → awaiting_payment → converted_to_order`; `lost` and `expired` from any open state. `created/handoff/awaiting → contacted` is allowed (agent reaches out first).
* `handoff_initiated` is set by the service role only (`fn_enquiry_mark_handoff`) and sets no verification fields.
* Manual verification requires `enquiries.manage`, a note, and records who/when (`fn_enquiry_verify_manual`).
* Webhook verification is service-role only, idempotent on the WhatsApp message id (`fn_enquiry_verify_webhook`); the Cloud API integration is optional and disabled by default.
* The generic transition function cannot reach either verified state or `converted_to_order`.
* `payment_verified` is no longer an enquiry status; it belongs to `payments`.

## How to rerun
```
export PGHOST=<socket dir> PGPORT=<port> PGUSER=postgres
supabase/design/tests/run.sh          # 151 assertions
supabase/design/tests/concurrency.sh  # two-session checks
```
