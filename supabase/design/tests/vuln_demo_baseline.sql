-- Demonstrates the ORIGINAL (pre-correction) design flaw. Run against the baseline only (not 0002a).
begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000c1');
insert into profiles(id) values ('00000000-0000-0000-0000-0000000000c1');
insert into categories(id,slug,name) values ('10000000-0000-0000-0000-000000000001','d','{"en":"D"}');
insert into products(id,slug,category_id,title,base_price_paise,status) values ('20000000-0000-0000-0000-000000000001','p','10000000-0000-0000-0000-000000000001','{"en":"P"}',100,'active');
insert into product_colors(id,product_id,name) values ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','{"en":"c"}');
insert into product_variants(id,product_id,color_id,size_label,sku) values ('40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','S','S1');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000c1',true);
select set_config('khaya.internal','on',true);                       -- caller-controlled "authorisation"
select 'ORIGINAL fn_adjust_stock as an ordinary customer returned new stock = ' || public.fn_adjust_stock('40000000-0000-0000-0000-000000000001', 1000, 'adjustment') as result;
rollback;
