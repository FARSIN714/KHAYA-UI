-- KHAYA design baseline (as originally documented in DATABASE-DESIGN.md, pre-correction). Apply 0002a after this.
-- pg_cron is optional locally; the schedule lives in 0002a behind a guard.
-- ==== b00
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
-- pg_cron enabled in Supabase dashboard; scheduling handled in 0002a (guarded)

-- updated_at
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- generic audit trigger (writes to audit_logs; actor from auth.uid())
create or replace function public.fn_audit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs(actor_id, action, table_name, row_id, old_data, new_data)
  values (auth.uid(), tg_op, tg_table_name,
          coalesce((case when tg_op='DELETE' then old.id else new.id end)::uuid, null),
          case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end);
  return coalesce(new, old);
end $$;
-- ==== b01
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  phone_e164    text unique check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email         text,
  preferred_lang text not null default 'en' check (preferred_lang in ('en','ml')),
  default_address jsonb,
  marketing_opt_in boolean not null default false,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table roles (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,   -- customer, sales_agent, ...
  label       text not null,
  is_staff    boolean not null default false,
  is_system   boolean not null default true
);

create table permissions (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,   -- 'products.write'
  description text
);

create table role_permissions (
  role_id       uuid not null references roles(id) on delete cascade,
  permission_id uuid not null references permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table user_roles (
  user_id    uuid not null references profiles(id) on delete cascade,
  role_id    uuid not null references roles(id) on delete restrict,
  granted_by uuid references profiles(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create or replace function public.has_permission(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from user_roles ur
    join role_permissions rp on rp.role_id = ur.role_id
    join permissions pm      on pm.id = rp.permission_id
    join profiles pr         on pr.id = ur.user_id and pr.is_active
    where ur.user_id = auth.uid() and pm.code = p
  ) or exists (   -- super_admin bypass
    select 1 from user_roles ur join roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and r.code = 'super_admin'
  );
$$;
revoke all on function public.has_permission(text) from public;
grant execute on function public.has_permission(text) to anon, authenticated;

create or replace function public.get_my_permissions() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct pm.code), '{}')
  from user_roles ur
  join role_permissions rp on rp.role_id = ur.role_id
  join permissions pm on pm.id = rp.permission_id
  where ur.user_id = auth.uid();
$$;
-- ==== b02
create table size_charts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null default 'cm' check (unit in ('cm','in')),
  notes jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table size_chart_rows (
  id uuid primary key default gen_random_uuid(),
  size_chart_id uuid not null references size_charts(id) on delete cascade,
  size_label text not null,          -- XS, S, M, L, XL
  bust numeric(5,1), waist numeric(5,1), hip numeric(5,1), length numeric(5,1),
  extra jsonb,
  sort_order int not null default 0,
  unique (size_chart_id, size_label)
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references categories(id) on delete restrict,
  slug text not null unique,
  name jsonb not null,               -- {"en":"Dresses","ml":"..."}
  description jsonb,
  image_path text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  seo jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);

create table collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name jsonb not null,
  description jsonb,
  cover_path text,
  starts_at timestamptz, ends_at timestamptz,
  is_active boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid not null references categories(id),
  size_chart_id uuid references size_charts(id),
  title jsonb not null,
  short_description jsonb,
  description jsonb,
  fabric text, care text, fit text,
  base_price_paise integer not null check (base_price_paise >= 0),
  compare_at_paise integer check (compare_at_paise is null or compare_at_paise >= base_price_paise),
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','active','archived')),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  seo jsonb,
  search_vector tsvector,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table collection_products (
  collection_id uuid references collections(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, product_id)
);

create table product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name jsonb not null,
  hex text check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color_id uuid not null references product_colors(id) on delete cascade,
  size_label text not null,
  sku text not null unique,
  price_override_paise integer check (price_override_paise is null or price_override_paise >= 0),
  stock_on_hand integer not null default 0 check (stock_on_hand >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  max_qty_per_order integer not null default 5 check (max_qty_per_order > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (color_id, size_label)
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color_id uuid references product_colors(id) on delete set null,
  storage_path text not null,
  alt jsonb,
  width int, height int,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create unique index uq_product_primary_image on product_images(product_id) where is_primary;

create table product_videos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  storage_path text not null,
  poster_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
-- ==== b03
create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants(id),
  delta integer not null check (delta <> 0),
  reason text not null check (reason in
    ('purchase','sale','return_restock','adjustment','damage','correction','order_cancel_restock')),
  ref_type text, ref_id uuid,
  balance_after integer not null check (balance_after >= 0),
  note text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table stock_reservations (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null,          -- FK added after sales_enquiries exists
  variant_id uuid not null references product_variants(id),
  qty integer not null check (qty > 0),
  status text not null default 'active' check (status in ('active','released','consumed','expired')),
  expires_at timestamptz not null,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  released_at timestamptz
);
-- ==== b04
create or replace function public.fn_adjust_stock(
  p_variant uuid, p_delta int, p_reason text, p_ref_type text default null,
  p_ref_id uuid default null, p_note text default null
) returns int
language plpgsql security definer set search_path = public as $$
declare v_new int;
begin
  if not (has_permission('inventory.adjust') or current_setting('khaya.internal', true) = 'on') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  perform set_config('khaya.allow_stock_write', 'on', true);
  update product_variants set stock_on_hand = stock_on_hand + p_delta
   where id = p_variant returning stock_on_hand into v_new;   -- CHECK >= 0 rejects negatives
  if v_new is null then raise exception 'variant_not_found'; end if;
  insert into inventory_movements(variant_id, delta, reason, ref_type, ref_id, balance_after, note, created_by)
  values (p_variant, p_delta, p_reason, p_ref_type, p_ref_id, v_new, p_note, auth.uid());
  return v_new;
end $$;

create or replace function public.fn_reserve_stock(p_enquiry uuid, p_hours int default 24)
returns void language plpgsql security definer set search_path = public as $$
declare r record; v_avail int;
begin
  if not has_permission('reservations.manage') then raise exception 'forbidden' using errcode='42501'; end if;
  for r in
    select ei.variant_id, ei.qty
      from enquiry_items ei where ei.enquiry_id = p_enquiry order by ei.variant_id   -- stable lock order
  loop
    perform 1 from product_variants where id = r.variant_id for update;
    select pv.stock_on_hand - coalesce(sum(sr.qty) filter (where sr.status='active'),0)
      into v_avail
      from product_variants pv left join stock_reservations sr on sr.variant_id = pv.id
     where pv.id = r.variant_id group by pv.stock_on_hand;
    if v_avail < r.qty then raise exception 'insufficient_stock:%', r.variant_id; end if;
    insert into stock_reservations(enquiry_id, variant_id, qty, expires_at, created_by)
    values (p_enquiry, r.variant_id, r.qty, now() + make_interval(hours => p_hours), auth.uid());
  end loop;
end $$;

create or replace function public.fn_release_expired() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update stock_reservations set status='expired', released_at=now()
   where status='active' and expires_at < now();
  get diagnostics n = row_count; return n;
end $$;

-- (cron schedule moved to 0002a, guarded)
-- ==== b05
create table wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table wishlist_items (
  wishlist_id uuid references wishlists(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  color_id uuid references product_colors(id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);
-- ==== b06
create sequence enquiry_seq_2026;  -- one sequence per year, created by migration or by next_public_ref

create table crm_leads (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete set null,
  full_name text, phone_e164 text not null,
  email text, city text, pincode text,
  source text not null default 'website' check (source in ('website','instagram','walk_in','referral','whatsapp_direct','other')),
  stage text not null default 'new' check (stage in ('new','contacted','qualified','customer','lost')),
  assigned_to uuid references profiles(id),
  lost_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (phone_e164)
);

create table sales_enquiries (
  id uuid primary key default gen_random_uuid(),
  public_ref text not null unique,                     -- KH-2026-000123
  lead_id uuid references crm_leads(id),
  profile_id uuid references profiles(id) on delete set null,   -- null for guests
  guest_name text, guest_phone_e164 text, guest_email text,
  city text, pincode text, notes text,
  status text not null default 'draft' check (status in
    ('draft','sent_to_whatsapp','contacted','negotiating','awaiting_payment',
     'payment_verified','converted_to_order','lost','expired')),
  assigned_to uuid references profiles(id),
  subtotal_paise integer not null check (subtotal_paise >= 0),
  discount_paise integer not null default 0 check (discount_paise >= 0),
  total_paise integer not null check (total_paise >= 0),
  coupon_code text,
  wa_url text,
  idempotency_key text not null,
  client_ip_hash text, user_agent_hash text,
  lost_reason text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (idempotency_key)
);

alter table stock_reservations
  add constraint fk_res_enquiry foreign key (enquiry_id) references sales_enquiries(id) on delete cascade;

create table enquiry_items (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references sales_enquiries(id) on delete cascade,
  variant_id uuid not null references product_variants(id),
  product_id uuid not null references products(id),
  title_snapshot text not null, colour_snapshot text not null, size_snapshot text not null, sku_snapshot text not null,
  unit_price_paise integer not null check (unit_price_paise >= 0),
  qty integer not null check (qty between 1 and 20),
  line_total_paise integer not null check (line_total_paise >= 0)
);

create table enquiry_events (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references sales_enquiries(id) on delete cascade,
  from_status text, to_status text, note text,
  actor_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table crm_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references crm_leads(id) on delete cascade,
  enquiry_id uuid references sales_enquiries(id) on delete set null,
  body text not null check (length(body) <= 4000),
  author_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table crm_tasks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references crm_leads(id) on delete cascade,
  enquiry_id uuid references sales_enquiries(id) on delete set null,
  title text not null, due_at timestamptz,
  status text not null default 'open' check (status in ('open','done','cancelled')),
  assigned_to uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- WhatsApp Cloud API (optional; tables exist, features disabled by default)
create table whatsapp_threads (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references crm_leads(id) on delete set null,
  wa_id text not null unique,                    -- customer's WhatsApp id (phone)
  last_message_at timestamptz,
  window_expires_at timestamptz,                 -- 24-hour customer-service window
  created_at timestamptz not null default now()
);
create table whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references whatsapp_threads(id) on delete cascade,
  wamid text unique,                             -- Meta message id (dedupe)
  direction text not null check (direction in ('in','out')),
  msg_type text not null,
  body text,
  status text check (status in ('queued','sent','delivered','read','failed')),
  payload jsonb,
  created_at timestamptz not null default now()
);
-- ==== b07
create table enquiry_transitions (from_status text, to_status text, primary key (from_status, to_status));
insert into enquiry_transitions values
 ('draft','sent_to_whatsapp'),('sent_to_whatsapp','contacted'),('contacted','negotiating'),
 ('negotiating','awaiting_payment'),('awaiting_payment','payment_verified'),
 ('payment_verified','converted_to_order'),
 ('draft','expired'),('sent_to_whatsapp','expired'),('contacted','expired'),
 ('sent_to_whatsapp','lost'),('contacted','lost'),('negotiating','lost'),('awaiting_payment','lost');

create or replace function public.fn_enquiry_transition(p_id uuid, p_to text, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_from text;
begin
  if not has_permission('enquiries.manage') then raise exception 'forbidden' using errcode='42501'; end if;
  select status into v_from from sales_enquiries where id = p_id for update;
  if not exists (select 1 from enquiry_transitions where from_status=v_from and to_status=p_to)
    then raise exception 'invalid_transition:% -> %', v_from, p_to; end if;
  update sales_enquiries set status = p_to where id = p_id;
  insert into enquiry_events(enquiry_id, from_status, to_status, note, actor_id) values (p_id, v_from, p_to, p_note, auth.uid());
end $$;
-- ==== b08
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,                    -- KHO-2026-000045
  enquiry_id uuid unique references sales_enquiries(id),
  profile_id uuid references profiles(id) on delete set null,
  customer_name text not null, customer_phone_e164 text not null, customer_email text,
  shipping_address jsonb not null,
  status text not null default 'confirmed' check (status in
    ('confirmed','packed','shipped','delivered','cancelled','return_requested','returned')),
  payment_method text not null check (payment_method in ('upi_manual','bank_transfer','cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending','partial','paid','refunded','cod_pending','cod_collected')),
  subtotal_paise integer not null check (subtotal_paise >= 0),
  discount_paise integer not null default 0,
  shipping_paise integer not null default 0,
  total_paise integer not null check (total_paise >= 0),
  coupon_code text,
  created_by uuid references profiles(id),
  cancelled_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid not null references product_variants(id),
  title_snapshot text not null, colour_snapshot text not null, size_snapshot text not null, sku_snapshot text not null,
  image_path_snapshot text,
  unit_price_paise integer not null, qty integer not null check (qty > 0),
  line_total_paise integer not null
);
create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  method text not null check (method in ('upi_manual','bank_transfer','cod')),
  amount_paise integer not null check (amount_paise > 0),
  reference text,                                      -- UTR / transaction id
  proof_path text,                                     -- private bucket path
  status text not null default 'pending' check (status in ('pending','submitted','verified','rejected','refunded')),
  verified_by uuid references profiles(id), verified_at timestamptz,
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_payment_reference on payments(method, reference) where reference is not null and status <> 'rejected';

create table shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  carrier text, tracking_no text, tracking_url text,
  status text not null default 'packed' check (status in ('packed','dispatched','in_transit','out_for_delivery','delivered','failed')),
  dispatched_at timestamptz, delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table return_requests (
  id uuid primary key default gen_random_uuid(),
  return_no text not null unique,
  order_id uuid not null references orders(id),
  profile_id uuid references profiles(id),
  reason text not null, details text, photo_paths text[] default '{}',
  status text not null default 'requested' check (status in ('requested','approved','rejected','received','refunded','closed')),
  resolution text check (resolution in ('refund','exchange','store_credit')),
  handled_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table return_items (
  id uuid primary key default gen_random_uuid(),
  return_id uuid not null references return_requests(id) on delete cascade,
  order_item_id uuid not null references order_items(id),
  qty integer not null check (qty > 0),
  restock boolean not null default false
);
-- ==== b09
create or replace function public.fn_convert_enquiry(p_enquiry uuid, p_method text, p_address jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_order uuid; v_enq sales_enquiries; r record; v_new int;
begin
  if not has_permission('orders.create') then raise exception 'forbidden' using errcode='42501'; end if;
  select * into v_enq from sales_enquiries where id = p_enquiry for update;
  if v_enq.status not in ('payment_verified','awaiting_payment') and p_method <> 'cod'
    then raise exception 'enquiry_not_ready'; end if;
  if exists (select 1 from orders where enquiry_id = p_enquiry) then raise exception 'already_converted'; end if;

  insert into orders(order_no, enquiry_id, profile_id, customer_name, customer_phone_e164, shipping_address,
                     payment_method, subtotal_paise, discount_paise, total_paise, created_by)
  values (next_public_ref('KHO'), p_enquiry, v_enq.profile_id, coalesce(v_enq.guest_name,'Customer'),
          coalesce(v_enq.guest_phone_e164,''), p_address, p_method,
          v_enq.subtotal_paise, v_enq.discount_paise, v_enq.total_paise, auth.uid())
  returning id into v_order;

  for r in select * from enquiry_items where enquiry_id = p_enquiry order by variant_id loop
    perform set_config('khaya.internal','on',true);
    v_new := fn_adjust_stock(r.variant_id, -r.qty, 'sale', 'order', v_order);
    insert into order_items(order_id, variant_id, title_snapshot, colour_snapshot, size_snapshot, sku_snapshot,
                            unit_price_paise, qty, line_total_paise)
    values (v_order, r.variant_id, r.title_snapshot, r.colour_snapshot, r.size_snapshot, r.sku_snapshot,
            r.unit_price_paise, r.qty, r.line_total_paise);
  end loop;

  update stock_reservations set status='consumed', released_at=now() where enquiry_id=p_enquiry and status='active';
  update sales_enquiries set status='converted_to_order' where id = p_enquiry;
  insert into enquiry_events(enquiry_id, from_status, to_status, actor_id) values (p_enquiry, v_enq.status, 'converted_to_order', auth.uid());
  return v_order;
end $$;
-- ==== b10
create table coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  kind text not null check (kind in ('percent','fixed')),
  value integer not null check (value > 0),
  min_subtotal_paise integer not null default 0,
  max_discount_paise integer,
  usage_limit integer, per_customer_limit integer default 1,
  starts_at timestamptz, ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references coupons(id),
  order_id uuid not null references orders(id) on delete cascade,
  profile_id uuid references profiles(id),
  discount_paise integer not null,
  created_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);
create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  order_item_id uuid references order_items(id),
  rating int not null check (rating between 1 and 5),
  title text, body text check (length(body) <= 2000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (product_id, profile_id)
);
create table banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null,                 -- 'hero','strip','category'
  title jsonb, subtitle jsonb, cta_label jsonb, cta_url text,
  image_path text not null, image_path_mobile text,
  starts_at timestamptz, ends_at timestamptz,
  sort_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table site_content (
  key text primary key,                    -- 'home.story','policy.returns'
  content jsonb not null,                  -- {"en":{...},"ml":{...}}
  is_published boolean not null default true,
  updated_by uuid references profiles(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table settings (
  key text primary key,                    -- 'whatsapp.number','whatsapp.template_en',...
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references profiles(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  kind text not null, title text not null, body text, link text,
  read_at timestamptz, created_at timestamptz not null default now()
);
create table audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid, action text not null, table_name text, row_id uuid,
  old_data jsonb, new_data jsonb, ip_hash text,
  created_at timestamptz not null default now()
);
create table idempotency_keys (
  key text primary key,
  scope text not null,                     -- 'create-enquiry'
  response jsonb, request_hash text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '48 hours'
);
-- ==== b11
create index ix_products_category      on products(category_id) where deleted_at is null;
create index ix_products_status        on products(status, is_featured, created_at desc);
create index ix_products_tags          on products using gin(tags);
create index ix_products_search        on products using gin(search_vector);
create index ix_products_title_trgm    on products using gin ((title->>'en') gin_trgm_ops);
create index ix_categories_parent      on categories(parent_id, sort_order);
create index ix_variants_product       on product_variants(product_id);
create index ix_variants_color         on product_variants(color_id);
create index ix_images_product         on product_images(product_id, sort_order);
create index ix_colpro_product         on collection_products(product_id);
create index ix_movements_variant      on inventory_movements(variant_id, created_at desc);
create index ix_resv_active            on stock_reservations(variant_id) where status = 'active';
create index ix_resv_expiry            on stock_reservations(expires_at) where status = 'active';
create index ix_enq_status             on sales_enquiries(status, created_at desc);
create index ix_enq_assigned           on sales_enquiries(assigned_to, status);
create index ix_enq_lead               on sales_enquiries(lead_id);
create index ix_enq_profile            on sales_enquiries(profile_id);
create index ix_enqitems_enq           on enquiry_items(enquiry_id);
create index ix_leads_assigned         on crm_leads(assigned_to, stage);
create index ix_tasks_due              on crm_tasks(assigned_to, due_at) where status = 'open';
create index ix_orders_profile         on orders(profile_id, created_at desc);
create index ix_orders_status          on orders(status, created_at desc);
create index ix_payments_order         on payments(order_id);
create index ix_shipments_order        on shipments(order_id);
create index ix_returns_order          on return_requests(order_id);
create index ix_reviews_product        on reviews(product_id) where status = 'approved';
create index ix_audit_table_time       on audit_logs(table_name, created_at desc);
create index ix_wa_msgs_thread         on whatsapp_messages(thread_id, created_at);
create index ix_idem_expiry            on idempotency_keys(expires_at);
-- ==== b12
-- Public catalogue card feed (security_invoker so RLS of caller applies)
create view v_product_cards with (security_invoker = true) as
select p.id, p.slug, p.title, p.category_id, p.base_price_paise, p.compare_at_paise,
       p.is_new_arrival, p.is_featured,
       (select storage_path from product_images i where i.product_id=p.id and i.is_primary limit 1) as primary_image,
       (select storage_path from product_images i where i.product_id=p.id and not i.is_primary order by sort_order limit 1) as hover_image,
       (select jsonb_agg(jsonb_build_object('id',c.id,'hex',c.hex,'name',c.name) order by c.sort_order)
          from product_colors c where c.product_id=p.id and c.is_active) as colors
from products p
where p.status='active' and p.deleted_at is null;

-- Availability bands; exact stock hidden from public
create view v_variant_availability as
select v.id as variant_id, v.product_id, v.color_id, v.size_label, v.is_active,
       greatest(v.stock_on_hand - coalesce(r.reserved,0), 0) as available,
       case when v.stock_on_hand - coalesce(r.reserved,0) <= 0 then 'sold_out'
            when v.stock_on_hand - coalesce(r.reserved,0) <= v.low_stock_threshold then 'low'
            else 'in_stock' end as band
from product_variants v
left join (select variant_id, sum(qty) reserved from stock_reservations where status='active' group by variant_id) r
       on r.variant_id = v.id;
-- Public role gets 'band' only through a restricted view v_variant_public (omits 'available').

create view v_admin_dashboard_kpis with (security_invoker = true) as
select (select count(*) from sales_enquiries where created_at >= date_trunc('day', now())) as enquiries_today,
       (select count(*) from sales_enquiries where status in ('sent_to_whatsapp','contacted','negotiating')) as open_enquiries,
       (select count(*) from orders where created_at >= date_trunc('month', now())) as orders_month,
       (select coalesce(sum(total_paise),0) from orders where status <> 'cancelled' and created_at >= date_trunc('month', now())) as revenue_month_paise;
-- ==== b13
alter table products enable row level security;
create policy products_public_read on products for select to anon, authenticated
  using (status = 'active' and deleted_at is null);
create policy products_staff_all on products for all to authenticated
  using (has_permission('products.write')) with check (has_permission('products.write'));

alter table orders enable row level security;
create policy orders_owner_read on orders for select to authenticated using (profile_id = auth.uid());
create policy orders_staff_read on orders for select to authenticated using (has_permission('orders.read'));
-- no insert/update/delete policies for clients: writes only via SECURITY DEFINER functions
