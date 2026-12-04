-- =====================================================================================
-- KHAYA  0002a_security_corrections.sql          (Phase 00 design correction, applies after 0001 baseline)
--
-- Fixes the security defects found in the Phase 00 design review:
--   S1  fn_adjust_stock had a permission bypass controlled by a caller-settable setting (khaya.internal)
--   S2  has_permission(): super_admin branch ignored profiles.is_active; no MFA (aal2) enforcement;
--       granted to anon; NULL inputs were not handled explicitly
--   S3  get_my_permissions(): ignored is_active / MFA
--   S4  stock trigger relied on a session GUC (khaya.allow_stock_write) any caller could set
--   S5  fn_convert_enquiry mutated stock through the public entry point
--   S6  functions executable by anon/PUBLIC by default; SECURITY DEFINER search_path = public
--   S7  RLS enabled on only two tables in the baseline
--   S8  sent_to_whatsapp status implied a delivery that cannot be known  ->  explicit WhatsApp status model
--
-- Authorisation boundaries used here (never a caller-controlled setting):
--   * role GRANTs / REVOKEs           * function OWNERSHIP + current_user inside the trigger
--   * auth.uid() and the verified JWT claim `aal` set by Supabase Auth/PostgREST (not by SQL callers)
-- =====================================================================================

-- ------------------------------------------------------------------ 0. private schema + inventory role
create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon, authenticated, service_role;
alter default privileges in schema private revoke execute on functions from public;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'khaya_inventory') then
    create role khaya_inventory nologin noinherit;        -- owns the only code path allowed to change stock
  end if;
end $$;
grant khaya_inventory to current_user;                    -- lets the migration role assign ownership (PG16)

grant usage on schema public, private to khaya_inventory;
grant select, update on public.product_variants to khaya_inventory;
grant select on public.stock_reservations to khaya_inventory;
grant select, insert on public.inventory_movements to khaya_inventory;

-- the migration role itself must be able to reach private objects from its SECURITY DEFINER wrappers
grant usage on schema private to current_user;

create table if not exists private.security_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now());
insert into private.security_settings(key, value) values ('require_staff_mfa', 'true'::jsonb)
  on conflict (key) do nothing;
revoke all on private.security_settings from public, anon, authenticated, service_role;

-- ------------------------------------------------------------------ 1. access helpers
create or replace function private.mfa_required() returns boolean
language sql stable security definer set search_path = '' as $$
  -- fail closed: a missing/invalid setting means MFA IS required
  select coalesce((select (value #>> '{}')::boolean from private.security_settings where key = 'require_staff_mfa'), true);
$$;

create or replace function private.access_state()
returns table (uid uuid, is_active boolean, mfa_ok boolean)
language sql stable security definer set search_path = '' as $$
  select u.uid,
         coalesce(pr.is_active, false),                               -- missing profile  => inactive
         coalesce(auth.jwt() ->> 'aal', '') = 'aal2'                  -- null/absent claim => not MFA
    from (select auth.uid() as uid) u
    left join public.profiles pr on pr.id = u.uid;
$$;

-- Roles currently usable by the caller: caller must be signed in AND active; staff roles additionally need aal2.
create or replace function private.effective_roles()
returns table (role_id uuid, role_code text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.code
    from private.access_state() st
    join public.user_roles ur on ur.user_id = st.uid
    join public.roles r       on r.id = ur.role_id
   where st.uid is not null
     and st.is_active
     and (not r.is_staff or st.mfa_ok or not private.mfa_required());
$$;

create or replace function public.has_permission(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select true
      from private.effective_roles() er
     where p is not null
       and ( exists (select 1 from public.role_permissions rp
                       join public.permissions pm on pm.id = rp.permission_id
                      where rp.role_id = er.role_id and pm.code = p)
          or ( er.role_code = 'super_admin'                      -- same active + MFA gate as every other role
               and exists (select 1 from public.permissions pm2 where pm2.code = p)) )
     limit 1
  ), false);                                                      -- never returns NULL
$$;

create or replace function public.get_my_permissions() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct x.code order by x.code), '{}'::text[])
    from (
      select pm.code from private.effective_roles() er
        join public.role_permissions rp on rp.role_id = er.role_id
        join public.permissions pm on pm.id = rp.permission_id
      union
      select pm.code from private.effective_roles() er
        cross join public.permissions pm where er.role_code = 'super_admin'
    ) x;
$$;

-- UI hint only (menus, "enrol MFA" prompts). Authorisation is always enforced again in the database.
create or replace function public.get_my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'signed_in',   st.uid is not null,
    'is_active',   st.is_active,
    'aal',         coalesce(auth.jwt() ->> 'aal', ''),
    'mfa_required_for_staff', private.mfa_required(),
    'has_staff_role', exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
                               where ur.user_id = st.uid and r.is_staff),
    'needs_mfa_step_up', st.is_active and not st.mfa_ok and private.mfa_required()
                         and exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
                                      where ur.user_id = st.uid and r.is_staff),
    'roles',       coalesce((select jsonb_agg(role_code order by role_code) from private.effective_roles()), '[]'::jsonb),
    'permissions', to_jsonb(public.get_my_permissions()))
  from private.access_state() st;
$$;

-- ------------------------------------------------------------------ 2. stock: direct writes impossible
create or replace function private.fn_guard_stock_columns() returns trigger
language plpgsql set search_path = '' as $$      -- SECURITY INVOKER on purpose: current_user is the effective caller
begin
  if tg_op = 'INSERT' then
    if new.stock_on_hand <> 0 and current_user <> 'khaya_inventory' then
      raise exception 'direct_stock_write_forbidden: create variants at 0 and receive stock with fn_adjust_stock'
        using errcode = '42501';
    end if;
  elsif new.stock_on_hand is distinct from old.stock_on_hand and current_user <> 'khaya_inventory' then
    raise exception 'direct_stock_write_forbidden' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_stock on public.product_variants;
create trigger trg_guard_stock before insert or update of stock_on_hand on public.product_variants
  for each row execute function private.fn_guard_stock_columns();

-- ledger is append-only and written only by the inventory role
create or replace function private.fn_movements_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'inventory_movements is append-only' using errcode = '42501'; end $$;
drop trigger if exists trg_movements_append_only on public.inventory_movements;
create trigger trg_movements_append_only before update or delete on public.inventory_movements
  for each row execute function private.fn_movements_append_only();
revoke insert, update, delete, truncate on public.inventory_movements from public, anon, authenticated, service_role;

-- The ONLY stock mutation path. Owned by khaya_inventory. Not reachable through the API (private schema).
create or replace function private.apply_stock_movement(
  p_variant uuid, p_delta int, p_reason text, p_ref_type text, p_ref_id uuid,
  p_note text, p_actor uuid, p_ignore_enquiry uuid default null)
returns int language plpgsql security definer set search_path = '' as $$
declare v_stock int; v_reserved int; v_new int;
begin
  if p_variant is null or p_delta is null or p_delta = 0 then raise exception 'invalid_movement' using errcode = '22023'; end if;
  if p_reason is null or p_reason not in
     ('purchase','sale','return_restock','adjustment','damage','correction','order_cancel_restock') then
    raise exception 'invalid_reason' using errcode = '22023'; end if;
  if (p_reason in ('purchase','return_restock','order_cancel_restock') and p_delta < 0)
  or (p_reason in ('sale','damage') and p_delta > 0) then
    raise exception 'reason_sign_mismatch' using errcode = '22023'; end if;

  select stock_on_hand into v_stock from public.product_variants where id = p_variant for update;   -- row lock
  if not found then raise exception 'variant_not_found' using errcode = 'P0002'; end if;

  v_new := v_stock + p_delta;
  if v_new < 0 then raise exception 'insufficient_stock' using errcode = '23514'; end if;

  if p_delta < 0 then       -- stock may not drop below units promised to OTHER enquiries
    select coalesce(sum(qty), 0) into v_reserved from public.stock_reservations
     where variant_id = p_variant and status = 'active' and expires_at > now()
       and enquiry_id is distinct from p_ignore_enquiry;
    if v_new < v_reserved then raise exception 'stock_reserved_by_other_enquiries' using errcode = '23514'; end if;
  end if;

  update public.product_variants set stock_on_hand = v_new, updated_at = now() where id = p_variant;
  insert into public.inventory_movements(variant_id, delta, reason, ref_type, ref_id, balance_after, note, created_by)
  values (p_variant, p_delta, p_reason, p_ref_type, p_ref_id, v_new, p_note, p_actor);
  return v_new;
end $$;
alter function private.apply_stock_movement(uuid,int,text,text,uuid,text,uuid,uuid) owner to khaya_inventory;
revoke all on function private.apply_stock_movement(uuid,int,text,text,uuid,text,uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function private.apply_stock_movement(uuid,int,text,text,uuid,text,uuid,uuid) to current_user;

-- Remove the vulnerable 6-argument public function entirely (not just replace it).
drop function if exists public.fn_adjust_stock(uuid, int, text, text, uuid, text);

-- Authorised public entry point for MANUAL adjustments. Authorisation is has_permission() only.
create or replace function public.fn_adjust_stock(p_variant uuid, p_delta int, p_reason text, p_note text default null)
returns int language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('inventory.adjust') then
    raise exception 'forbidden' using errcode = '42501'; end if;
  if p_reason is null or p_reason not in ('purchase','adjustment','damage','correction') then
    raise exception 'reason_not_allowed_for_manual_adjustment' using errcode = '22023'; end if;
  if p_reason in ('adjustment','damage','correction') and length(btrim(coalesce(p_note,''))) < 3 then
    raise exception 'note_required' using errcode = '22023'; end if;
  return private.apply_stock_movement(p_variant, p_delta, p_reason, 'manual', null, p_note, auth.uid());
end $$;
revoke all on function public.fn_adjust_stock(uuid,int,text,text) from public, anon, service_role;
grant execute on function public.fn_adjust_stock(uuid,int,text,text) to authenticated;

-- ------------------------------------------------------------------ 3. reservations
create or replace function public.fn_reserve_stock(p_enquiry uuid, p_hours int default 24)
returns void language plpgsql security definer set search_path = '' as $$
declare r record; v_avail int; v_status text;
begin
  if not public.has_permission('reservations.manage') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_hours is null or p_hours < 1 or p_hours > 168 then raise exception 'invalid_hours' using errcode = '22023'; end if;
  select status into v_status from public.sales_enquiries where id = p_enquiry for update;
  if v_status is null then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if v_status in ('converted_to_order','lost','expired') then raise exception 'enquiry_closed' using errcode = '22023'; end if;
  if exists (select 1 from public.stock_reservations where enquiry_id = p_enquiry and status = 'active') then
    raise exception 'already_reserved' using errcode = '23505'; end if;
  for r in select ei.variant_id, ei.qty from public.enquiry_items ei where ei.enquiry_id = p_enquiry order by ei.variant_id loop
    perform 1 from public.product_variants where id = r.variant_id for update;          -- stable lock order
    select pv.stock_on_hand - coalesce((select sum(sr.qty) from public.stock_reservations sr
                                         where sr.variant_id = pv.id and sr.status = 'active' and sr.expires_at > now()), 0)
      into v_avail from public.product_variants pv where pv.id = r.variant_id;
    if v_avail < r.qty then raise exception 'insufficient_stock:%', r.variant_id using errcode = '23514'; end if;
    insert into public.stock_reservations(enquiry_id, variant_id, qty, expires_at, created_by)
    values (p_enquiry, r.variant_id, r.qty, now() + make_interval(hours => p_hours), auth.uid());
  end loop;
end $$;
revoke all on function public.fn_reserve_stock(uuid,int) from public, anon, service_role;
grant execute on function public.fn_reserve_stock(uuid,int) to authenticated;

create or replace function public.fn_release_expired() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.stock_reservations set status = 'expired', released_at = now()
   where status = 'active' and expires_at < now();
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.fn_release_expired() from public, anon, authenticated;
grant execute on function public.fn_release_expired() to service_role;

do $$ begin     -- schedule only where pg_cron exists (Supabase: enable the extension first)
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('khaya-release-reservations', '*/15 * * * *', 'select public.fn_release_expired();');
  else
    raise notice 'pg_cron not installed: reservation-expiry job NOT scheduled';
  end if;
end $$;

-- ------------------------------------------------------------------ 4. WhatsApp status model (replaces sent_to_whatsapp)
-- Opening a wa.me link proves only that the customer's browser was asked to open WhatsApp.
-- Receipt of the customer's message is a separate, evidenced state.
alter table public.sales_enquiries drop constraint if exists sales_enquiries_status_check;
update public.sales_enquiries set status = case status
    when 'draft' then 'created'
    when 'sent_to_whatsapp' then 'handoff_initiated'
    when 'payment_verified' then 'awaiting_payment'   -- payment verification now lives on payments, not on the enquiry
    else status end;
alter table public.sales_enquiries alter column status set default 'created';
alter table public.sales_enquiries add constraint sales_enquiries_status_check check (status in (
  'created',                          -- enquiry stored server-side, nothing opened yet
  'handoff_initiated',                -- customer's device was asked to open wa.me (NOT proof a message was sent)
  'awaiting_customer_message',        -- we are waiting for the customer's WhatsApp message to arrive
  'customer_message_verified_manual', -- an agent saw the message in WhatsApp Business and recorded it (note required)
  'customer_message_verified_webhook',-- the official Meta Cloud API webhook delivered the message (optional integration)
  'contacted', 'negotiating', 'awaiting_payment',
  'converted_to_order', 'lost', 'expired'));
alter table public.sales_enquiries
  add column if not exists whatsapp_handoff_at timestamptz,
  add column if not exists whatsapp_verified_at timestamptz,
  add column if not exists whatsapp_verified_by uuid references public.profiles(id),
  add column if not exists whatsapp_verification_source text check (whatsapp_verification_source in ('manual','webhook')),
  add column if not exists whatsapp_message_id text;
create unique index if not exists uq_enquiry_wa_message on public.sales_enquiries(whatsapp_message_id) where whatsapp_message_id is not null;
alter table public.sales_enquiries add constraint chk_wa_verified_consistent check (
  (whatsapp_verified_at is null and whatsapp_verification_source is null)
  or (whatsapp_verified_at is not null and whatsapp_verification_source is not null));

delete from public.enquiry_transitions;
insert into public.enquiry_transitions(from_status, to_status) values
  ('created','handoff_initiated'),
  ('handoff_initiated','awaiting_customer_message'),
  ('created','customer_message_verified_manual'),('handoff_initiated','customer_message_verified_manual'),('awaiting_customer_message','customer_message_verified_manual'),
  ('created','customer_message_verified_webhook'),('handoff_initiated','customer_message_verified_webhook'),('awaiting_customer_message','customer_message_verified_webhook'),
  ('created','contacted'),('handoff_initiated','contacted'),('awaiting_customer_message','contacted'),       -- agent reached out first
  ('customer_message_verified_manual','contacted'),('customer_message_verified_webhook','contacted'),
  ('customer_message_verified_manual','negotiating'),('customer_message_verified_webhook','negotiating'),
  ('contacted','negotiating'),('negotiating','awaiting_payment'),('contacted','awaiting_payment'),
  ('awaiting_payment','converted_to_order'),
  ('contacted','converted_to_order'),('negotiating','converted_to_order'),   -- COD only; fn_convert_enquiry enforces the method rule
  ('created','expired'),('handoff_initiated','expired'),('awaiting_customer_message','expired'),
  ('created','lost'),('handoff_initiated','lost'),('awaiting_customer_message','lost'),
  ('customer_message_verified_manual','lost'),('customer_message_verified_webhook','lost'),
  ('contacted','lost'),('negotiating','lost'),('awaiting_payment','lost'),
  ('lost','contacted'),('expired','contacted');          -- reopen

-- generic staff transition. Verified-* and converted_to_order can NOT be reached here.
create or replace function public.fn_enquiry_transition(p_id uuid, p_to text, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_from text;
begin
  if not public.has_permission('enquiries.manage') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_to is null or p_to in ('customer_message_verified_manual','customer_message_verified_webhook','converted_to_order') then
    raise exception 'transition_requires_dedicated_function:%', p_to using errcode = '42501'; end if;
  select status into v_from from public.sales_enquiries where id = p_id for update;
  if v_from is null then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if not exists (select 1 from public.enquiry_transitions where from_status = v_from and to_status = p_to) then
    raise exception 'invalid_transition:% -> %', v_from, p_to using errcode = '22023'; end if;
  update public.sales_enquiries set status = p_to,
         expires_at = case when p_to in ('lost','expired') then now() else expires_at end where id = p_id;
  insert into public.enquiry_events(enquiry_id, from_status, to_status, note, actor_id) values (p_id, v_from, p_to, p_note, auth.uid());
end $$;
revoke all on function public.fn_enquiry_transition(uuid,text,text) from public, anon, service_role;
grant execute on function public.fn_enquiry_transition(uuid,text,text) to authenticated;

-- Edge Function (service role) records that the customer's device was sent to wa.me. Nothing more.
create or replace function public.fn_enquiry_mark_handoff(p_public_ref text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_status text;
begin
  select id, status into v_id, v_status from public.sales_enquiries where public_ref = p_public_ref for update;
  if v_id is null then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if v_status <> 'created' then return; end if;          -- idempotent: repeat taps never regress or duplicate
  update public.sales_enquiries set status = 'handoff_initiated', whatsapp_handoff_at = now() where id = v_id;
  insert into public.enquiry_events(enquiry_id, from_status, to_status, note)
  values (v_id, 'created', 'handoff_initiated', 'wa.me link opened on customer device; message delivery NOT confirmed');
end $$;
revoke all on function public.fn_enquiry_mark_handoff(text) from public, anon, authenticated;
grant execute on function public.fn_enquiry_mark_handoff(text) to service_role;

-- Agent confirms they saw the customer's message in the WhatsApp Business app.
create or replace function public.fn_enquiry_verify_manual(p_id uuid, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_from text;
begin
  if not public.has_permission('enquiries.manage') then raise exception 'forbidden' using errcode = '42501'; end if;
  if length(btrim(coalesce(p_note,''))) < 3 then raise exception 'note_required' using errcode = '22023'; end if;
  select status into v_from from public.sales_enquiries where id = p_id for update;
  if v_from is null then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if not exists (select 1 from public.enquiry_transitions where from_status = v_from and to_status = 'customer_message_verified_manual') then
    raise exception 'invalid_transition:% -> customer_message_verified_manual', v_from using errcode = '22023'; end if;
  update public.sales_enquiries set status = 'customer_message_verified_manual', whatsapp_verified_at = now(),
         whatsapp_verified_by = auth.uid(), whatsapp_verification_source = 'manual' where id = p_id;
  insert into public.enquiry_events(enquiry_id, from_status, to_status, note, actor_id)
  values (p_id, v_from, 'customer_message_verified_manual', p_note, auth.uid());
end $$;
revoke all on function public.fn_enquiry_verify_manual(uuid,text) from public, anon, service_role;
grant execute on function public.fn_enquiry_verify_manual(uuid,text) to authenticated;

-- Official Meta webhook (Edge Function with service role, optional integration, disabled by default).
create or replace function public.fn_enquiry_verify_webhook(p_public_ref text, p_wa_message_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_from text;
begin
  if length(btrim(coalesce(p_wa_message_id,''))) < 5 then raise exception 'message_id_required' using errcode = '22023'; end if;
  select id, status into v_id, v_from from public.sales_enquiries where public_ref = p_public_ref for update;
  if v_id is null then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if exists (select 1 from public.sales_enquiries where whatsapp_message_id = p_wa_message_id) then return; end if;  -- webhook retries
  if not exists (select 1 from public.enquiry_transitions where from_status = v_from and to_status = 'customer_message_verified_webhook') then
    return; end if;                                                      -- already further along; ignore quietly
  update public.sales_enquiries set status = 'customer_message_verified_webhook', whatsapp_verified_at = now(),
         whatsapp_verification_source = 'webhook', whatsapp_message_id = p_wa_message_id where id = v_id;
  insert into public.enquiry_events(enquiry_id, from_status, to_status, note)
  values (v_id, v_from, 'customer_message_verified_webhook', 'Meta Cloud API webhook message ' || p_wa_message_id);
end $$;
revoke all on function public.fn_enquiry_verify_webhook(text,text) from public, anon, authenticated;
grant execute on function public.fn_enquiry_verify_webhook(text,text) to service_role;

-- ------------------------------------------------------------------ 5. order conversion (stock only via private function)
create sequence if not exists private.public_ref_seq;
create or replace function private.next_public_ref(p_prefix text) returns text
language sql volatile security definer set search_path = '' as $$
  select p_prefix || '-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('private.public_ref_seq')::text, 6, '0');
$$;
revoke all on function private.next_public_ref(text) from public, anon, authenticated, service_role;
grant execute on function private.next_public_ref(text) to current_user;

create or replace function public.fn_convert_enquiry(p_enquiry uuid, p_method text, p_address jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_order uuid; v_enq public.sales_enquiries; r record;
begin
  if not public.has_permission('orders.create') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_method is null or p_method not in ('upi_manual','bank_transfer','cod') then raise exception 'invalid_method' using errcode = '22023'; end if;
  if p_address is null or jsonb_typeof(p_address) <> 'object' or p_address = '{}'::jsonb then raise exception 'address_required' using errcode = '22023'; end if;

  select * into v_enq from public.sales_enquiries where id = p_enquiry for update;       -- serialises concurrent confirmations
  if not found then raise exception 'enquiry_not_found' using errcode = 'P0002'; end if;
  if v_enq.status = 'converted_to_order' or exists (select 1 from public.orders where enquiry_id = p_enquiry) then
    raise exception 'already_converted' using errcode = '23505'; end if;
  if not exists (select 1 from public.enquiry_transitions where from_status = v_enq.status and to_status = 'converted_to_order')
     or (p_method <> 'cod' and v_enq.status <> 'awaiting_payment') then
    raise exception 'enquiry_not_ready:%', v_enq.status using errcode = '22023'; end if;
  if not exists (select 1 from public.enquiry_items where enquiry_id = p_enquiry) then raise exception 'empty_enquiry' using errcode = '22023'; end if;

  insert into public.orders(order_no, enquiry_id, profile_id, customer_name, customer_phone_e164, shipping_address,
                            payment_method, payment_status, subtotal_paise, discount_paise, total_paise, created_by)
  values (private.next_public_ref('KHO'), p_enquiry, v_enq.profile_id, coalesce(v_enq.guest_name, 'Customer'),
          coalesce(v_enq.guest_phone_e164, ''), p_address, p_method,
          case when p_method = 'cod' then 'cod_pending' else 'pending' end,
          v_enq.subtotal_paise, v_enq.discount_paise, v_enq.total_paise, auth.uid())
  returning id into v_order;

  update public.stock_reservations set status = 'consumed', released_at = now() where enquiry_id = p_enquiry and status = 'active';

  for r in select ei.* from public.enquiry_items ei
            join public.product_variants pv on pv.id = ei.variant_id and pv.is_active
           where ei.enquiry_id = p_enquiry order by ei.variant_id loop            -- stable lock order, no deadlocks
    perform private.apply_stock_movement(r.variant_id, -r.qty, 'sale', 'order', v_order, null, auth.uid(), p_enquiry);
    insert into public.order_items(order_id, variant_id, title_snapshot, colour_snapshot, size_snapshot, sku_snapshot,
                                   unit_price_paise, qty, line_total_paise)
    values (v_order, r.variant_id, r.title_snapshot, r.colour_snapshot, r.size_snapshot, r.sku_snapshot,
            r.unit_price_paise, r.qty, r.line_total_paise);
  end loop;
  if (select count(*) from public.order_items where order_id = v_order) <> (select count(*) from public.enquiry_items where enquiry_id = p_enquiry) then
    raise exception 'inactive_variant_in_enquiry' using errcode = '22023'; end if;   -- rolls the whole conversion back

  update public.sales_enquiries set status = 'converted_to_order' where id = p_enquiry;
  insert into public.enquiry_events(enquiry_id, from_status, to_status, actor_id)
  values (p_enquiry, v_enq.status, 'converted_to_order', auth.uid());
  return v_order;
end $$;
revoke all on function public.fn_convert_enquiry(uuid,text,jsonb) from public, anon, service_role;
grant execute on function public.fn_convert_enquiry(uuid,text,jsonb) to authenticated;

-- ------------------------------------------------------------------ 6. grants + search_path review of remaining baseline functions
alter function public.fn_audit() set search_path = '';
revoke all on function public.has_permission(text), public.get_my_permissions(), public.get_my_access() from public, anon, service_role;
grant execute on function public.has_permission(text), public.get_my_permissions(), public.get_my_access() to authenticated;
-- schema-level default privileges cannot remove the global PUBLIC EXECUTE default, so close every private function explicitly
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p where p.pronamespace = 'private'::regnamespace loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f.sig);
  end loop;
end $$;
revoke all on function public.fn_audit() from public, anon, authenticated, service_role;       -- trigger function, never an RPC
revoke all on function public.set_updated_at() from public, anon, authenticated, service_role;

-- the inventory role is subject to RLS like everyone else, so it gets narrowly scoped policies (no BYPASSRLS)
create policy inventory_role_variants on public.product_variants for all to khaya_inventory using (true) with check (true);
create policy inventory_role_reservations on public.stock_reservations for select to khaya_inventory using (true);
create policy inventory_role_movements on public.inventory_movements for all to khaya_inventory using (true) with check (true);

-- ------------------------------------------------------------------ 7. RLS everywhere (deny by default) + the policies the tests rely on
do $$ declare t record; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and c.relkind = 'r' loop
    execute format('alter table public.%I enable row level security', t.relname);
  end loop;
end $$;

-- Customers must never read exact stock. RLS filters ROWS, so hide the COLUMNS with column privileges.
revoke select on public.product_variants from anon, authenticated;
grant select (id, product_id, color_id, size_label, sku, price_override_paise, max_qty_per_order, is_active, created_at, updated_at)
  on public.product_variants to anon, authenticated;
-- v_variant_availability exposes the exact `available` number and runs with the view owner's rights: close it,
-- and give the storefront a band-only view instead (the design's v_variant_public).
revoke all on public.v_variant_availability from public, anon, authenticated;
create or replace view public.v_variant_public as
  select variant_id, product_id, color_id, size_label, band from public.v_variant_availability where is_active;
grant select on public.v_variant_public to anon, authenticated;
-- Staff read stock through this function (inventory.read + active + MFA), never with SELECT on the table.
create or replace function public.fn_stock_levels(p_variants uuid[] default null)
returns table (variant_id uuid, sku text, stock_on_hand int, reserved int, available int, low_stock_threshold int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.has_permission('inventory.read') then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select pv.id, pv.sku, pv.stock_on_hand,
           coalesce((select sum(sr.qty)::int from public.stock_reservations sr
                      where sr.variant_id = pv.id and sr.status = 'active' and sr.expires_at > now()), 0),
           pv.stock_on_hand - coalesce((select sum(sr.qty)::int from public.stock_reservations sr
                      where sr.variant_id = pv.id and sr.status = 'active' and sr.expires_at > now()), 0),
           pv.low_stock_threshold
      from public.product_variants pv where p_variants is null or pv.id = any (p_variants) order by pv.sku;
end $$;
revoke all on function public.fn_stock_levels(uuid[]) from public, anon, service_role;
grant execute on function public.fn_stock_levels(uuid[]) to authenticated;

create policy variants_public_read on public.product_variants for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product_id and p.status = 'active' and p.deleted_at is null));
create policy variants_staff_all on public.product_variants for all to authenticated
  using (public.has_permission('products.write')) with check (public.has_permission('products.write'));
create policy movements_staff_read on public.inventory_movements for select to authenticated using (public.has_permission('inventory.read'));
create policy reservations_staff_read on public.stock_reservations for select to authenticated using (public.has_permission('reservations.manage'));
create policy enquiries_staff_read on public.sales_enquiries for select to authenticated using (public.has_permission('enquiries.read'));
create policy enquiry_items_staff_read on public.enquiry_items for select to authenticated using (public.has_permission('enquiries.read'));
create policy order_items_staff_read on public.order_items for select to authenticated using (public.has_permission('orders.read'));

-- Remaining per-table policies (customers, wishlists, reviews, CMS, audit_logs ...) are specified in
-- SECURITY-ARCHITECTURE.md §RLS matrix and are created table-by-table in the Phase 01+ migrations.
-- Until a policy exists the table is closed to anon/authenticated.
