# KHAYA — Database Design

> **Status: DESIGN (Phase 00), with the security-critical parts executed locally.**
> `supabase/design/baseline/0001_design_baseline.sql` (the schema in this document) and `supabase/design/migrations/0002a_security_corrections.sql` were loaded into a real **PostgreSQL 16.15** instance and exercised by `supabase/design/tests/` (138 assertions, plus a two-session concurrency test). That is **not** a Supabase project: Supabase Auth, PostgREST, Storage, pg_cron and real pgTAP were not available, so they are emulated by small stubs (`supabase/design/local-test/`). No production database exists. Sections 6.1, 8 (status model + transitions), 9.1 and the permission helpers in §4 below are the corrected, executed versions.

Related: `ARCHITECTURE.md`, `SECURITY-ARCHITECTURE.md`.

---

## 1. Conventions

| Rule | Detail |
|---|---|
| Naming | `snake_case`, plural table names, `id` primary key. |
| Keys | `uuid` default `gen_random_uuid()`. Human refs (`public_ref`, `order_no`) are separate unique columns. |
| Time | `timestamptz`, default `now()`. `created_at`, `updated_at` on mutable tables. |
| Money | `integer` **paise** (₹1,299.00 = 129900). Column names end `_paise`. Currency fixed to INR. |
| Text i18n | `jsonb` `{"en": "...", "ml": "..."}` for customer-visible catalogue and content text. |
| Soft delete | `deleted_at timestamptz` on catalogue tables. Hard delete only for ephemeral rows. |
| Enums | Postgres `CHECK` constraints on `text` rather than native enums (easier migrations). |
| Extensions | `pgcrypto`, `pg_trgm` (search), `pg_cron` (scheduled), `unaccent` optional. |
| RLS | Enabled on **every** table in `public`. No table without a policy except those deliberately deny-all. |

---

## 2. Entity relationship diagram

```mermaid
erDiagram
  profiles ||--o{ user_roles : has
  roles ||--o{ user_roles : grants
  roles ||--o{ role_permissions : includes
  permissions ||--o{ role_permissions : in

  categories ||--o{ categories : parent
  categories ||--o{ products : contains
  collections ||--o{ collection_products : lists
  products ||--o{ collection_products : in
  products ||--o{ product_colors : has
  product_colors ||--o{ product_variants : has
  product_colors ||--o{ product_images : shows
  products ||--o{ product_videos : has
  size_charts ||--o{ size_chart_rows : rows
  size_charts ||--o{ products : used_by
  product_variants ||--o{ inventory_movements : moves
  product_variants ||--o{ stock_reservations : reserved

  profiles ||--o{ wishlists : owns
  wishlists ||--o{ wishlist_items : holds
  profiles ||--o{ sales_enquiries : submits
  sales_enquiries ||--o{ enquiry_items : contains
  sales_enquiries ||--o{ enquiry_events : logs
  sales_enquiries }o--|| crm_leads : belongs
  crm_leads ||--o{ crm_notes : has
  crm_leads ||--o{ crm_tasks : has
  crm_leads ||--o{ whatsapp_threads : chats
  whatsapp_threads ||--o{ whatsapp_messages : holds

  sales_enquiries ||--o| orders : converts
  orders ||--o{ order_items : contains
  orders ||--o{ payments : paid_by
  orders ||--o{ shipments : shipped_in
  orders ||--o{ return_requests : returns
  return_requests ||--o{ return_items : lists
  coupons ||--o{ coupon_redemptions : used
  products ||--o{ reviews : reviewed
```

---

## 3. Extensions, helpers, triggers

```sql
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
-- pg_cron is enabled from the Supabase dashboard; jobs are scheduled behind an existence guard (0002a §3)

-- updated_at
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- generic audit trigger (writes to audit_logs; actor from auth.uid())
create or replace function public.fn_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs(actor_id, action, table_name, row_id, old_data, new_data)
  values (auth.uid(), tg_op, tg_table_name,
          coalesce((case when tg_op='DELETE' then old.id else new.id end)::uuid, null),
          case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end);
  return coalesce(new, old);
end $$;
```

Triggers applied:

| Trigger | Tables |
|---|---|
| `set_updated_at` (BEFORE UPDATE) | profiles, categories, collections, products, product_colors, product_variants, size_charts, sales_enquiries, crm_leads, crm_tasks, orders, payments, shipments, return_requests, coupons, reviews, banners, site_content, settings, wishlists |
| `fn_audit` (AFTER INSERT/UPDATE/DELETE) | roles, role_permissions, user_roles, products, product_variants, categories, collections, coupons, orders, payments, shipments, return_requests, banners, site_content, settings |
| `on_auth_user_created` → `handle_new_user()` | `auth.users` → inserts `profiles` + default `customer` role |
| `private.fn_guard_stock_columns` (BEFORE INSERT/UPDATE OF stock_on_hand) | `product_variants` — rejects any change to `stock_on_hand` unless `current_user = 'khaya_inventory'` (the owner of `private.apply_stock_movement`). It reads **no session setting**. Applies to every role, including `service_role` and the database owner. |
| `private.fn_movements_append_only` (BEFORE UPDATE/DELETE) | `inventory_movements` — append-only ledger |

---

## 4. Identity, roles, permissions

```sql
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

-- Executed and tested: supabase/design/migrations/0002a_security_corrections.sql, section 1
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
```

Permission codes (seed): `catalog.read_all`, `categories.write`, `collections.write`, `products.write`, `variants.write`, `media.write`, `sizecharts.write`, `inventory.read`, `inventory.adjust`, `reservations.manage`, `enquiries.read`, `enquiries.manage`, `crm.read`, `crm.write`, `customers.read`, `customers.write`, `orders.read`, `orders.create`, `orders.update`, `orders.cancel`, `payments.read`, `payments.verify`, `shipments.write`, `returns.read`, `returns.process`, `coupons.write`, `reviews.moderate`, `banners.write`, `content.write`, `settings.read`, `settings.write`, `whatsapp.settings`, `reports.read`, `reports.export`, `users.manage`, `roles.manage`, `audit.read`.

---

## 5. Catalogue

```sql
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
```

Effective price: `coalesce(variant.price_override_paise, product.base_price_paise)`. Only the server computes it for enquiries and orders.

---

## 6. Inventory

```sql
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
```

### 6.1 Stock functions (atomic, overselling-proof)

```sql
-- Executed and tested: supabase/design/migrations/0002a_security_corrections.sql, sections 0, 2 and 3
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
```

---

## 7. Wishlist

```sql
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
```

---

## 8. Enquiries, CRM, WhatsApp

```sql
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
  status text not null default 'created' check (status in   -- replaced by the WhatsApp status model in 0002a §4
    ('created','handoff_initiated','awaiting_customer_message','customer_message_verified_manual','customer_message_verified_webhook',
     'contacted','negotiating','awaiting_payment','converted_to_order','lost','expired')),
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
```

Transition guard:

```sql
-- Executed and tested: supabase/design/migrations/0002a_security_corrections.sql, section 4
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
```

---

## 9. Orders, payments, shipping, returns

```sql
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
```

### 9.1 Atomic conversion

```sql
-- Executed and tested: supabase/design/migrations/0002a_security_corrections.sql, section 5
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
```

Note: `fn_convert_enquiry` no longer sets any session flag. Stock changes only through `private.apply_stock_movement()` (see §6.1), which is owned by the `khaya_inventory` role, is not reachable through the API, and is verified by `supabase/design/tests/security_tests.sql` (D-series) and `tests/concurrency.sh`.

---

## 10. Commerce extras and content

```sql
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
```

Key `settings` rows (seed): `whatsapp.number` (public), `whatsapp.template.en`, `whatsapp.template.ml`, `whatsapp.cloud_api_enabled` (false), `reservation.hours` (24), `returns.window_days`, `shipping.flat_paise`, `shipping.free_above_paise`, `payment.upi_id` (public), `payment.bank_details`, `business.name`, `business.gstin`.

---

## 11. Indexes

```sql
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
```

Search vector maintained by trigger: `setweight(to_tsvector('simple', title->>'en'),'A') || setweight(to_tsvector('simple', coalesce(array_to_string(tags,' '),'')),'B')`. Malayalam search uses `ILIKE`/trigram on `title->>'ml'` (no built-in Malayalam text-search config); evaluate in Phase 06.

---

## 12. Views

```sql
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
       (select count(*) from sales_enquiries where status in ('created','handoff_initiated','awaiting_customer_message','customer_message_verified_manual','customer_message_verified_webhook','contacted','negotiating','awaiting_payment')) as open_enquiries   -- ENQUIRY count; never a sales or revenue figure,
       (select count(*) from orders where created_at >= date_trunc('month', now())) as orders_month,
       (select coalesce(sum(total_paise),0) from orders where status <> 'cancelled' and created_at >= date_trunc('month', now())) as revenue_month_paise;
```

Further reporting views (`v_sales_by_day`, `v_top_products`, `v_funnel_enquiry_to_order`, `v_low_stock`) are specified in Phase 13.

---

## 13. RLS policy examples (summary; full treatment in SECURITY-ARCHITECTURE.md)

```sql
alter table products enable row level security;
create policy products_public_read on products for select to anon, authenticated
  using (status = 'active' and deleted_at is null);
create policy products_staff_all on products for all to authenticated
  using (has_permission('products.write')) with check (has_permission('products.write'));

alter table orders enable row level security;
create policy orders_owner_read on orders for select to authenticated using (profile_id = auth.uid());
create policy orders_staff_read on orders for select to authenticated using (has_permission('orders.read'));
-- no insert/update/delete policies for clients: writes only via SECURITY DEFINER functions
```

Tables with **no** client write policy (writes only through functions/Edge Functions): `inventory_movements`, `stock_reservations`, `orders`, `order_items`, `payments` (customer may only `submit` proof via function), `enquiry_events`, `audit_logs`, `idempotency_keys`, `coupon_redemptions`, `whatsapp_*`.

---

## 14. Seed data plan

| File | Content |
|---|---|
| `seed/001_roles_permissions.sql` | 9 roles, all permission codes, role→permission matrix. |
| `seed/002_settings.sql` | Defaults listed in §10. WhatsApp number is a placeholder to be replaced. |
| `seed/003_site_content.sql` | Policy page stubs (English; Malayalam to be written by a native speaker). |
| `seed/010_demo_catalogue.sql` | **DEMO ONLY**: ~12 products, flagged `tags @> '{demo}'`, never applied to production. |

---

## 15. Migration plan

| Migration | Contents | Phase |
|---|---|---|
| 0001_foundation | extensions, helpers, `settings`, `audit_logs`, `idempotency_keys` | 01 |
| 0002_auth_roles | profiles, roles, permissions, user_roles, `has_permission`, signup trigger, RLS | 02 |
| 0003_categories_collections | categories, collections, collection_products, storage buckets | 03 |
| 0004_products_variants | products, colours, variants, images, videos, size charts, search | 04 |
| 0005_wishlist | wishlists, wishlist_items | 07 |
| 0006_enquiries | sales_enquiries, enquiry_items, events, idempotency, `next_public_ref` | 08 |
| 0007_crm_whatsapp | crm_leads/notes/tasks, whatsapp tables, transition function | 09 |
| 0008_orders_payments | orders, items, payments, coupons, redemptions, `fn_convert_enquiry` | 10 |
| 0009_inventory | movements, reservations, stock functions, cron | 11 |
| 0010_shipments_returns | shipments, returns | 11 |
| 0011_customer | notifications, reviews | 12 |
| 0012_reports_views | reporting views | 13 |
| 0013_content | banners, site_content | 14 |

Rules: each migration is idempotent where practical, includes its own RLS, has a pgTAP test file, and is never edited after merge.

---

## 16. Data retention

| Data | Retention (proposed, confirm with counsel) |
|---|---|
| Guest enquiries with no conversion | 24 months then anonymise phone/name |
| Orders and payments | Per accounting/tax requirement (commonly 6–8 years in India; confirm with accountant) |
| Payment proofs | Delete 90 days after verification unless the order is disputed |
| `audit_logs` | 24 months online, then archive |
| `idempotency_keys` | 48 hours (cron cleanup) |
| `whatsapp_messages` | Only if Cloud API enabled; 12 months |
