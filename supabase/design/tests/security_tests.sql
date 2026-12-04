-- KHAYA security tests for 0002a_security_corrections.sql      (pgTAP syntax; runs under the local shim too)
-- Everything happens in one transaction that is rolled back at the end.
begin;
set search_path = tests, public;
select plan(151);

-- ---------------------------------------------------------------- helpers
create function tests.as_anon()  returns void language sql as $$
  select set_config('request.jwt.claim.sub', '', true), set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('role', 'anon', true) $$;
create function tests.as_user(p_uid uuid, p_aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claim.sub', p_uid::text, true),
         set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated', 'aal', p_aal)::text, true),
         set_config('role', 'authenticated', true) $$;
create function tests.as_service() returns void language sql as $$
  select set_config('request.jwt.claim.sub', '', true), set_config('request.jwt.claims', '{"role":"service_role"}', true), set_config('role', 'service_role', true) $$;
create function tests.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claim.sub', '', true), set_config('request.jwt.claims', '', true) $$;
create function tests.stock(p uuid) returns int language sql as $$ select stock_on_hand from public.product_variants where id = p $$;

-- ---------------------------------------------------------------- fixtures (as superuser)
\set cust    '''00000000-0000-0000-0000-0000000000c1'''
\set plain   '''00000000-0000-0000-0000-0000000000c2'''
\set admin   '''00000000-0000-0000-0000-0000000000a1'''
\set adminoff '''00000000-0000-0000-0000-0000000000a2'''
\set sup     '''00000000-0000-0000-0000-0000000000b1'''
\set supoff  '''00000000-0000-0000-0000-0000000000b2'''
\set viewer  '''00000000-0000-0000-0000-0000000000d1'''
\set noprof  '''00000000-0000-0000-0000-0000000000e1'''

insert into auth.users(id, email) select x, x::text || '@khaya.test' from unnest(array[:cust, :plain, :admin, :adminoff, :sup, :supoff, :viewer, :noprof]::uuid[]) x;
insert into public.profiles(id, is_active) values (:cust, true), (:plain, true), (:admin, true), (:adminoff, false),
                                                  (:sup, true), (:supoff, false), (:viewer, true);          -- :noprof has NO profile row
insert into public.permissions(code) values ('inventory.adjust'),('inventory.read'),('orders.create'),('orders.read'),
  ('enquiries.manage'),('enquiries.read'),('reservations.manage'),('products.write');
insert into public.roles(code, label, is_staff) values ('customer','Customer',false),('inventory_admin','Inventory admin',true),
  ('super_admin','Super admin',true),('viewer','Order viewer',true);
insert into public.role_permissions select r.id, p.id from public.roles r, public.permissions p
 where r.code = 'inventory_admin' and p.code in ('inventory.adjust','inventory.read','orders.create','orders.read','enquiries.manage','enquiries.read','reservations.manage');
insert into public.role_permissions select r.id, p.id from public.roles r, public.permissions p where r.code = 'viewer' and p.code = 'orders.read';
insert into public.user_roles(user_id, role_id) select u, r.id from (values (:cust::uuid,'customer'),(:admin,'inventory_admin'),(:adminoff,'inventory_admin'),
  (:sup,'super_admin'),(:supoff,'super_admin'),(:viewer,'viewer')) v(u, c) join public.roles r on r.code = v.c;

insert into public.categories(id, slug, name) values ('10000000-0000-0000-0000-000000000001','dresses','{"en":"Dresses"}');
insert into public.products(id, slug, category_id, title, base_price_paise, status)
  values ('20000000-0000-0000-0000-000000000001','wrap-dress','10000000-0000-0000-0000-000000000001','{"en":"Wrap dress"}', 349900, 'active'),
         ('20000000-0000-0000-0000-000000000002','draft-top','10000000-0000-0000-0000-000000000001','{"en":"Draft top"}', 99900, 'draft');
insert into public.product_colors(id, product_id, name, hex) values ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','{"en":"Burgundy"}','#65090F');
insert into public.product_variants(id, product_id, color_id, size_label, sku) values
  ('40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','S','WD-BUR-S'),
  ('40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','M','WD-BUR-M'),
  ('40000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','L','WD-BUR-L');
select private.apply_stock_movement('40000000-0000-0000-0000-000000000001', 5, 'purchase', 'seed', null, 'fixture', null);
select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 5, 'purchase', 'seed', null, 'fixture', null);
select private.apply_stock_movement('40000000-0000-0000-0000-000000000003', 1, 'purchase', 'seed', null, 'fixture', null);

-- enquiries: e1 awaiting_payment (S x2), e2 created, e3 negotiating (M x1, COD), e4 awaiting_payment wants 9 x S (more than stock), e5 awaiting_payment (L x1) for concurrency-style check
insert into public.sales_enquiries(id, public_ref, status, subtotal_paise, total_paise, idempotency_key, guest_name, guest_phone_e164) values
 ('50000000-0000-0000-0000-000000000001','KH-T-1','awaiting_payment',699800,699800,'k1','Asha','+919800000001'),
 ('50000000-0000-0000-0000-000000000002','KH-T-2','created',349900,349900,'k2','Bina','+919800000002'),
 ('50000000-0000-0000-0000-000000000003','KH-T-3','negotiating',349900,349900,'k3','Cini','+919800000003'),
 ('50000000-0000-0000-0000-000000000004','KH-T-4','awaiting_payment',3149100,3149100,'k4','Dia','+919800000004'),
 ('50000000-0000-0000-0000-000000000005','KH-T-5','awaiting_payment',349900,349900,'k5','Esha','+919800000005');
insert into public.enquiry_items(enquiry_id, variant_id, product_id, title_snapshot, colour_snapshot, size_snapshot, sku_snapshot, unit_price_paise, qty, line_total_paise) values
 ('50000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Wrap dress','Burgundy','S','WD-BUR-S',349900,2,699800),
 ('50000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','Wrap dress','Burgundy','M','WD-BUR-M',349900,1,349900),
 ('50000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','Wrap dress','Burgundy','M','WD-BUR-M',349900,1,349900),
 ('50000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Wrap dress','Burgundy','S','WD-BUR-S',349900,9,3149100),
 ('50000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000001','Wrap dress','Burgundy','L','WD-BUR-L',349900,1,349900);

-- ================================================================ A. has_permission(): who gets in
select tests.as_anon();
select throws_ok($$select public.has_permission('inventory.adjust')$$, '42501', null, 'A1 anonymous cannot even execute has_permission');

select tests.as_user(:cust, 'aal1');
select is(public.has_permission('inventory.adjust'), false, 'A2 ordinary customer denied');
select tests.as_user(:plain, 'aal1');
select is(public.has_permission('inventory.adjust'), false, 'A3 authenticated user with no role denied');
select tests.as_user(:viewer, 'aal2');
select is(public.has_permission('inventory.adjust'), false, 'A4 staff with MFA but WITHOUT the permission denied');
select is(public.has_permission('orders.read'), true, 'A5 staff with MFA and the permission allowed');
select tests.as_user(:admin, 'aal2');
select is(public.has_permission('inventory.adjust'), true, 'A6 active admin with MFA allowed');
select is(public.has_permission(null), false, 'A7 NULL permission code returns false (not NULL)');
select is(public.has_permission('no.such.permission'), false, 'A8 unknown permission code returns false');
select tests.as_user(:admin, 'aal1');
select is(public.has_permission('inventory.adjust'), false, 'A9 staff WITHOUT MFA (aal1) denied');
select tests.as_user(:admin, null);
select is(public.has_permission('inventory.adjust'), false, 'A10 missing aal claim treated as no MFA');
select tests.as_user(:adminoff, 'aal2');
select is(public.has_permission('inventory.adjust'), false, 'A11 INACTIVE admin with MFA denied');
select tests.as_user(:noprof, 'aal2');
select is(public.has_permission('inventory.adjust'), false, 'A12 authenticated JWT whose profile row does not exist is denied');
select tests.as_user(:sup, 'aal2');
select is(public.has_permission('inventory.adjust'), true, 'A13 active super admin with MFA allowed');
select is(public.has_permission('no.such.permission'), false, 'A14 super admin does not pass for permissions that do not exist');
select tests.as_user(:sup, 'aal1');
select is(public.has_permission('inventory.adjust'), false, 'A15 active super admin WITHOUT MFA denied');
select tests.as_user(:supoff, 'aal2');
select is(public.has_permission('inventory.adjust'), false, 'A16 INACTIVE super admin with MFA denied (old bypass)');
select tests.as_user(:supoff, 'aal1');
select is(public.has_permission('products.write'), false, 'A17 inactive super admin without MFA denied');

-- get_my_permissions / get_my_access
select tests.as_user(:sup, 'aal2');
select is(cardinality(public.get_my_permissions()), 8, 'A18 super admin with MFA lists every permission');
select tests.as_user(:supoff, 'aal2');
select is(cardinality(public.get_my_permissions()), 0, 'A19 inactive super admin lists none');
select tests.as_user(:admin, 'aal1');
select is(cardinality(public.get_my_permissions()), 0, 'A20 admin without MFA lists none');
select is((public.get_my_access() ->> 'needs_mfa_step_up')::boolean, true, 'A21 get_my_access tells the UI to ask for MFA step-up');
select tests.as_user(:admin, 'aal2');
select is(cardinality(public.get_my_permissions()), 7, 'A22 admin with MFA lists exactly its role permissions');
select tests.as_user(:cust, 'aal1');
select is(cardinality(public.get_my_permissions()), 0, 'A23 customer lists none');
select tests.as_anon();
select throws_ok($$select public.get_my_permissions()$$, '42501', null, 'A24 anonymous cannot execute get_my_permissions');

-- MFA switch fails closed
select tests.reset();
update private.security_settings set value = 'false'::jsonb where key = 'require_staff_mfa';
select tests.as_user(:admin, 'aal1');
select is(public.has_permission('inventory.adjust'), true, 'A25 with the MFA requirement switched OFF an aal1 admin passes (dev/test only)');
select tests.reset();
delete from private.security_settings where key = 'require_staff_mfa';
select tests.as_user(:admin, 'aal1');
select is(public.has_permission('inventory.adjust'), false, 'A26 missing MFA setting fails CLOSED (MFA still required)');
select tests.reset();
insert into private.security_settings values ('require_staff_mfa', 'true'::jsonb);

-- ================================================================ B. stock mutation
select tests.as_anon();
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', null, 'B1 anonymous cannot execute fn_adjust_stock');
select tests.as_user(:cust, 'aal1');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B2 ordinary customer is forbidden');
-- the old bypass: a caller-controlled setting must be useless
select set_config('khaya.internal', 'on', true), set_config('khaya.allow_stock_write', 'on', true);
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B3 setting khaya.internal=on does NOT bypass authorisation');
select lives_ok($$update public.product_variants set stock_on_hand = 999 where id = '40000000-0000-0000-0000-000000000002'$$, 'B4 customer UPDATE is silently filtered by RLS (0 rows) even with khaya.allow_stock_write=on');
select tests.as_user(:plain, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B5 unauthorised authenticated user is forbidden');
select tests.as_user(:viewer, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B6 staff lacking inventory.adjust is forbidden');
select tests.as_user(:admin, 'aal1');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B7 admin without MFA is forbidden');
select tests.as_user(:adminoff, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B8 inactive admin is forbidden');
select tests.as_user(:supoff, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'B9 inactive super admin is forbidden');
select tests.as_service();
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', null, 'B10 service_role has no execute on fn_adjust_stock');
select tests.reset();
select is(tests.stock('40000000-0000-0000-0000-000000000002'), 5, 'B11 stock untouched by every unauthorised attempt above');

-- authorised
select tests.as_user(:admin, 'aal2');
select is(public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 3, 'purchase', 'PO-17'), 8, 'B12 authorised admin receives stock; new balance returned');
select is(public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', -1, 'damage', 'torn seam'), 7, 'B13 authorised damage write-off');
select tests.reset();
select is((select count(*)::int from public.inventory_movements where variant_id = '40000000-0000-0000-0000-000000000002' and created_by = :admin::uuid), 2, 'B14 movements are attributed to auth.uid() of the caller');
select is((select balance_after from public.inventory_movements where variant_id = '40000000-0000-0000-0000-000000000002' and delta = -1 and reason = 'damage'), 7, 'B15 ledger balance_after matches stock');
select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'sale', 'sneaky')$$, '22023', 'reason_not_allowed_for_manual_adjustment', 'B16 manual path cannot book a "sale"');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'adjustment', '')$$, '22023', 'note_required', 'B17 adjustment needs a note');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 0, 'adjustment', 'zero')$$, '22023', 'invalid_movement', 'B18 zero delta rejected');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 5, 'damage', 'wrong sign')$$, '22023', 'reason_sign_mismatch', 'B19 damage must be negative');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000099', 1, 'purchase', 'x')$$, 'P0002', 'variant_not_found', 'B20 unknown variant');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', -1000, 'correction', 'too many')$$, '23514', 'insufficient_stock', 'B21 negative stock prevented');
select tests.reset();
select is(tests.stock('40000000-0000-0000-0000-000000000002'), 7, 'B22 stock still 7 after rejected negative adjustment');

-- direct writes are impossible for EVERY role, including superuser and service_role
select tests.as_user(:sup, 'aal2');
select throws_ok($$update public.product_variants set stock_on_hand = 500 where id = '40000000-0000-0000-0000-000000000002'$$, '42501', 'direct_stock_write_forbidden', 'B23 even a super admin with products.write cannot UPDATE stock_on_hand directly');
select throws_ok($$insert into public.product_variants(product_id,color_id,size_label,sku,stock_on_hand) values ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','XL','WD-BUR-XL',50)$$, '42501', null, 'B24 cannot create a variant with non-zero stock');
select lives_ok($$insert into public.product_variants(product_id,color_id,size_label,sku) values ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','XL','WD-BUR-XL')$$, 'B25 can create a variant at zero stock');
select lives_ok($$update public.product_variants set low_stock_threshold = 2 where sku = 'WD-BUR-XL'$$, 'B26 other variant columns remain editable by authorised staff');
select tests.as_service();
select throws_ok($$update public.product_variants set stock_on_hand = 500 where id = '40000000-0000-0000-0000-000000000002'$$, '42501', 'direct_stock_write_forbidden', 'B27 service_role (bypasses RLS) still cannot UPDATE stock directly');
select tests.reset();
select throws_ok($$update public.product_variants set stock_on_hand = 500 where id = '40000000-0000-0000-0000-000000000002'$$, '42501', 'direct_stock_write_forbidden', 'B28 database owner / SQL editor cannot UPDATE stock directly');

-- private functions unreachable
select tests.as_anon();
select throws_ok($$select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 5, 'purchase', 'x', null, 'x', null)$$, '42501', null, 'B29 anon cannot execute private.apply_stock_movement');
select tests.as_user(:cust, 'aal2');
select throws_ok($$select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 5, 'purchase', 'x', null, 'x', null)$$, '42501', null, 'B30 customer cannot execute private.apply_stock_movement');
select tests.as_user(:sup, 'aal2');
select throws_ok($$select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 5, 'purchase', 'x', null, 'x', null)$$, '42501', null, 'B31 even a super admin cannot execute private.apply_stock_movement via the API role');
select tests.as_service();
select throws_ok($$select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 5, 'purchase', 'x', null, 'x', null)$$, '42501', null, 'B32 service_role cannot execute private.apply_stock_movement');
select tests.reset();

-- ledger integrity
select throws_ok($$update public.inventory_movements set delta = 99$$, '42501', 'inventory_movements is append-only', 'B33 ledger cannot be updated (even by the owner)');
select throws_ok($$delete from public.inventory_movements$$, '42501', 'inventory_movements is append-only', 'B34 ledger cannot be deleted');
select tests.as_user(:sup, 'aal2');
select throws_ok($$insert into public.inventory_movements(variant_id,delta,reason,balance_after) values ('40000000-0000-0000-0000-000000000002',1,'adjustment',8)$$, '42501', null, 'B35 API roles cannot insert ledger rows by hand');
select tests.reset();

-- stock may not be adjusted below units reserved for OTHER enquiries
select tests.as_user(:admin, 'aal2');
select lives_ok($$select public.fn_reserve_stock('50000000-0000-0000-0000-000000000003', 24)$$, 'B36 reserve 1 x M for enquiry 3');
select tests.reset();
select is((select count(*)::int from public.stock_reservations where status = 'active'), 1, 'B37 reservation recorded');
select tests.as_user(:admin, 'aal2');
select lives_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', -6, 'correction', 'stocktake: 1 left')$$, 'B38 can reduce to exactly the reserved quantity');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', -1, 'correction', 'below reserved')$$, '23514', 'stock_reserved_by_other_enquiries', 'B39 cannot drop below stock reserved for other enquiries');
select throws_ok($$select public.fn_reserve_stock('50000000-0000-0000-0000-000000000003', 24)$$, '23505', 'already_reserved', 'B40 double reservation rejected');
select tests.as_user(:cust, 'aal1');
select throws_ok($$select public.fn_reserve_stock('50000000-0000-0000-0000-000000000003', 24)$$, '42501', 'forbidden', 'B41 customer cannot reserve stock');
select tests.reset();
-- put stock back for the conversion tests
select private.apply_stock_movement('40000000-0000-0000-0000-000000000002', 4, 'purchase', 'seed', null, 'restock', null);

-- ================================================================ C. WhatsApp status model
select tests.reset();
select throws_ok($$update public.sales_enquiries set status = 'sent_to_whatsapp' where id = '50000000-0000-0000-0000-000000000002'$$, '23514', null, 'C1 the misleading sent_to_whatsapp status no longer exists');
select tests.as_anon();
select throws_ok($$select public.fn_enquiry_mark_handoff('KH-T-2')$$, '42501', null, 'C2 anonymous cannot mark a handoff');
select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_enquiry_mark_handoff('KH-T-2')$$, '42501', null, 'C3 staff cannot call the service-only handoff function');
select tests.as_service();
select lives_ok($$select public.fn_enquiry_mark_handoff('KH-T-2')$$, 'C4 service role records WhatsApp handoff');
select lives_ok($$select public.fn_enquiry_mark_handoff('KH-T-2')$$, 'C5 handoff is idempotent');
select tests.reset();
select is((select status from public.sales_enquiries where public_ref = 'KH-T-2'), 'handoff_initiated', 'C6 status is handoff_initiated');
select is((select whatsapp_verified_at is null from public.sales_enquiries where public_ref = 'KH-T-2'), true, 'C7 handoff does NOT set any verification timestamp');
select is((select count(*)::int from public.enquiry_events where enquiry_id = '50000000-0000-0000-0000-000000000002' and note like '%NOT confirmed%'), 1, 'C8 audit event says delivery is not confirmed');
select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000002', 'customer_message_verified_manual')$$, '42501', 'transition_requires_dedicated_function:%', 'C9 generic transition cannot jump to manually-verified');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000002', 'customer_message_verified_webhook')$$, '42501', 'transition_requires_dedicated_function:%', 'C10 generic transition cannot claim webhook verification');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000002', 'converted_to_order')$$, '42501', 'transition_requires_dedicated_function:%', 'C11 generic transition cannot convert to order');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000002', 'awaiting_payment')$$, '22023', 'invalid_transition:%', 'C12 invalid transition rejected (handoff_initiated -> awaiting_payment)');
select lives_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000002', 'awaiting_customer_message')$$, 'C13 handoff_initiated -> awaiting_customer_message');
select throws_ok($$select public.fn_enquiry_verify_manual('50000000-0000-0000-0000-000000000002', '')$$, '22023', 'note_required', 'C14 manual verification needs a note');
select lives_ok($$select public.fn_enquiry_verify_manual('50000000-0000-0000-0000-000000000002', 'Saw message from +91 98000 00002 in WhatsApp Business at 11:02')$$, 'C15 agent records manual verification');
select tests.reset();
select is((select whatsapp_verification_source from public.sales_enquiries where public_ref = 'KH-T-2'), 'manual', 'C16 source recorded as manual');
select is((select whatsapp_verified_by from public.sales_enquiries where public_ref = 'KH-T-2'), :admin::uuid, 'C17 verifying agent recorded');
select tests.as_user(:cust, 'aal1');
select throws_ok($$select public.fn_enquiry_verify_manual('50000000-0000-0000-0000-000000000003', 'trust me')$$, '42501', 'forbidden', 'C18 customer cannot verify');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000003', 'lost')$$, '42501', 'forbidden', 'C19 customer cannot transition');
select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_enquiry_verify_webhook('KH-T-3', 'wamid.TESTTEST1')$$, '42501', null, 'C20 staff cannot call the webhook verification function');
select tests.as_service();
select lives_ok($$select public.fn_enquiry_verify_webhook('KH-T-5', 'wamid.HBgM123')$$, 'C21 service role records webhook verification (awaiting_payment -> ignored quietly: already further along)');
select tests.reset();
update public.sales_enquiries set status = 'awaiting_customer_message' where public_ref = 'KH-T-5';
select tests.as_service();
select lives_ok($$select public.fn_enquiry_verify_webhook('KH-T-5', 'wamid.HBgM123')$$, 'C22 webhook verification from awaiting_customer_message');
select lives_ok($$select public.fn_enquiry_verify_webhook('KH-T-5', 'wamid.HBgM123')$$, 'C23 webhook retry is idempotent');
select tests.reset();
select is((select whatsapp_verification_source || ':' || status from public.sales_enquiries where public_ref = 'KH-T-5'), 'webhook:customer_message_verified_webhook', 'C24 webhook source + status recorded');
update public.sales_enquiries set status = 'awaiting_payment', whatsapp_verified_at = null, whatsapp_verification_source = null, whatsapp_message_id = null where public_ref = 'KH-T-5';
select throws_ok($$update public.sales_enquiries set whatsapp_verified_at = now() where public_ref = 'KH-T-5'$$, '23514', null, 'C25 a verification timestamp without a source is rejected');

select tests.as_user(:admin, 'aal2');
select lives_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000004', 'lost', 'price')$$, 'C26 open enquiry can be marked lost');
select lives_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000004', 'contacted', 'reopened')$$, 'C27 lost enquiry can be reopened to contacted');
select throws_ok($$select public.fn_enquiry_transition('50000000-0000-0000-0000-000000000004', 'created')$$, '22023', 'invalid_transition:%', 'C28 cannot go back to created');
select tests.reset();
update public.sales_enquiries set status = 'awaiting_payment' where id = '50000000-0000-0000-0000-000000000004';

-- ================================================================ D. order conversion
select tests.as_anon();
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"x"}')$$, '42501', null, 'D1 anonymous cannot convert');
select tests.as_user(:cust, 'aal2');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"x"}')$$, '42501', 'forbidden', 'D2 customer cannot convert');
select tests.as_user(:admin, 'aal1');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"x"}')$$, '42501', 'forbidden', 'D3 admin without MFA cannot convert');
select tests.as_user(:adminoff, 'aal2');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"x"}')$$, '42501', 'forbidden', 'D4 inactive admin cannot convert');
select set_config('khaya.internal', 'on', true);
select tests.as_user(:cust, 'aal2');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"x"}')$$, '42501', 'forbidden', 'D5 khaya.internal setting does not help a customer convert');
select tests.reset();
select is(tests.stock('40000000-0000-0000-0000-000000000001'), 5, 'D6 no stock moved by unauthorised conversions');

select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000002','upi_manual','{"line1":"x"}')$$, '22023', 'enquiry_not_ready:%', 'D7 enquiry that is not awaiting payment cannot convert (UPI)');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000003','upi_manual','{"line1":"x"}')$$, '22023', 'enquiry_not_ready:%', 'D8 negotiating enquiry cannot convert with a prepaid method');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{}')$$, '22023', 'address_required', 'D9 address required');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','bitcoin','{"line1":"x"}')$$, '22023', 'invalid_method', 'D10 unknown payment method rejected');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000004','upi_manual','{"line1":"x"}')$$, '23514', 'insufficient_stock', 'D11 not enough stock: conversion refused');
select tests.reset();
select is((select count(*)::int from public.orders where enquiry_id = '50000000-0000-0000-0000-000000000004'), 0, 'D12 refused conversion left no order behind (atomic)');
select is((select status from public.sales_enquiries where id = '50000000-0000-0000-0000-000000000004'), 'awaiting_payment', 'D13 refused conversion left enquiry status unchanged');
select is(tests.stock('40000000-0000-0000-0000-000000000001'), 5, 'D14 refused conversion left stock unchanged');

select tests.as_user(:admin, 'aal2');
select lives_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"12 MG Road","city":"Kochi","pincode":"682016"}')$$, 'D15 authorised admin converts an awaiting_payment enquiry');
select throws_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000001','upi_manual','{"line1":"12 MG Road"}')$$, '23505', 'already_converted', 'D16 a second confirmation is rejected (duplicate order prevention)');
select tests.reset();
select is(tests.stock('40000000-0000-0000-0000-000000000001'), 3, 'D17 stock decremented exactly once (5 - 2)');
select is((select count(*)::int from public.orders where enquiry_id = '50000000-0000-0000-0000-000000000001'), 1, 'D18 exactly one order');
select is((select payment_status from public.orders where enquiry_id = '50000000-0000-0000-0000-000000000001'), 'pending', 'D19 prepaid order starts with payment_status pending (not paid)');
select is((select count(*)::int from public.inventory_movements where reason = 'sale' and ref_type = 'order' and delta = -2 and created_by = :admin::uuid), 1, 'D20 sale movement attributed to the converting agent');
select is((select status from public.sales_enquiries where id = '50000000-0000-0000-0000-000000000001'), 'converted_to_order', 'D21 enquiry marked converted');
select is((select order_no like 'KHO-____-______' from public.orders where enquiry_id = '50000000-0000-0000-0000-000000000001'), true, 'D22 order number generated');
select tests.as_user(:admin, 'aal2');
select lives_ok($$select public.fn_convert_enquiry('50000000-0000-0000-0000-000000000003','cod','{"line1":"7 Beach Rd"}')$$, 'D23 COD conversion allowed from negotiating (stock was reserved for it)');
select tests.reset();
select is((select status from public.stock_reservations where enquiry_id = '50000000-0000-0000-0000-000000000003'), 'consumed', 'D24 reservation consumed');
select is((select payment_status from public.orders where enquiry_id = '50000000-0000-0000-0000-000000000003'), 'cod_pending', 'D25 COD order starts cod_pending');

-- ================================================================ E. RLS + grants audit
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity), 0, 'E1 every public table has RLS enabled');
select tests.as_anon();
select is((select count(*)::int from public.products), 1, 'E2 anon sees only active products');
select is((select count(*)::int from public.product_variants), 4, 'E3 anon sees variants of active products only');
select is((select count(*)::int from public.inventory_movements), 0, 'E4 anon sees no inventory ledger');
select is((select count(*)::int from public.sales_enquiries), 0, 'E5 anon sees no enquiries');
select is((select count(*)::int from public.orders), 0, 'E6 anon sees no orders');
select tests.as_user(:cust, 'aal1');
select is((select count(*)::int from public.sales_enquiries), 0, 'E7 customer sees no enquiries of others');
select is((select count(*)::int from public.inventory_movements), 0, 'E8 customer sees no ledger');
select tests.as_user(:admin, 'aal1');
select is((select count(*)::int from public.inventory_movements), 0, 'E9 admin WITHOUT MFA sees no ledger (RLS uses the same has_permission)');
select tests.as_user(:admin, 'aal2');
select ok((select count(*)::int from public.inventory_movements) > 0, 'E10 admin with MFA sees the ledger');
select tests.reset();

-- G. exact stock is hidden from customers
select tests.as_anon();
select throws_ok($$select stock_on_hand from public.product_variants$$, '42501', null, 'G1 anon cannot read stock_on_hand');
select throws_ok($$select * from public.product_variants$$, '42501', null, 'G2 anon SELECT * on variants is refused (column privileges)');
select lives_ok($$select id, sku, size_label, is_active from public.product_variants$$, 'G3 anon can read the public variant columns');
select throws_ok($$select available from public.v_variant_availability$$, '42501', null, 'G3b anon cannot read the exact-availability view');
select ok((select count(*) from public.v_variant_public) > 0, 'G3c anon reads the band-only public view');
select is((select count(*)::int from information_schema.columns where table_name = 'v_variant_public' and column_name in ('available','stock_on_hand')), 0, 'G3d public view has no numeric stock column');
select tests.as_user(:cust, 'aal2');
select throws_ok($$select stock_on_hand from public.product_variants$$, '42501', null, 'G4 customer cannot read stock_on_hand');
select throws_ok($$select * from public.fn_stock_levels()$$, '42501', 'forbidden', 'G5 customer cannot call fn_stock_levels');
select tests.as_user(:admin, 'aal1');
select throws_ok($$select * from public.fn_stock_levels()$$, '42501', 'forbidden', 'G6 admin without MFA cannot read stock');
select tests.as_user(:admin, 'aal2');
select is((select available from public.fn_stock_levels(array['40000000-0000-0000-0000-000000000002']::uuid[])), 4, 'G7 admin with MFA reads availability through fn_stock_levels');
select tests.reset();

select is((select array_agg(p.proname order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname in ('public','private') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
              and has_function_privilege('anon', p.oid, 'execute')), null::name[], 'E11 anon can execute NO application function');
select is((select array_agg(p.proname order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname in ('public','private') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
              and has_function_privilege('authenticated', p.oid, 'execute'))::text[],
        array['fn_adjust_stock','fn_convert_enquiry','fn_enquiry_transition','fn_enquiry_verify_manual','fn_reserve_stock','fn_stock_levels','get_my_access','get_my_permissions','has_permission'], 'E12 authenticated can execute exactly the 9 documented public entry points');
select is((select array_agg(p.proname order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname in ('public','private') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
              and has_function_privilege('service_role', p.oid, 'execute'))::text[],
        array['fn_enquiry_mark_handoff','fn_enquiry_verify_webhook','fn_release_expired'], 'E13 service_role can execute exactly the 3 service-only functions');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname in ('public','private') and p.prosecdef and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
              and not coalesce(p.proconfig @> array['search_path=""'], false)), 0, 'E14 every SECURITY DEFINER function pins an EMPTY search_path (all names fully qualified)');
select is((select count(*)::int from pg_proc where proname = 'fn_adjust_stock' and pronamespace = 'public'::regnamespace), 1, 'E16 only ONE fn_adjust_stock overload exists (the 6-argument bypass version is gone)');
select is((select pronargs::int from pg_proc where proname = 'fn_adjust_stock' and pronamespace = 'public'::regnamespace), 4, 'E17 fn_adjust_stock takes no ref/internal parameters');
select is((select has_schema_privilege('authenticated', 'private', 'usage') or has_schema_privilege('anon', 'private', 'usage') or has_schema_privilege('service_role', 'private', 'usage')), false, 'E18 API roles have no USAGE on schema private');
select is((select prosrc like '%khaya.internal%' or prosrc like '%current_setting%' from pg_proc where proname = 'fn_adjust_stock' and pronamespace = 'public'::regnamespace), false, 'E19 fn_adjust_stock reads no session settings');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public','private') and (p.prosrc like '%khaya.internal%' or p.prosrc like '%allow_stock_write%')), 0, 'E20 no function anywhere still references the old bypass settings');

-- ================================================================ F. deactivation takes effect immediately
select tests.as_user(:admin, 'aal2');
select is(public.has_permission('inventory.adjust'), true, 'F1 admin allowed before deactivation');
select tests.reset();
update public.profiles set is_active = false where id = :admin::uuid;
select tests.as_user(:admin, 'aal2');
select throws_ok($$select public.fn_adjust_stock('40000000-0000-0000-0000-000000000002', 1, 'purchase', 'x')$$, '42501', 'forbidden', 'F2 the same JWT is refused the moment the profile is deactivated');
select tests.reset();

select * from finish();
rollback;
