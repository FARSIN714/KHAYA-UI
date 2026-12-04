#!/usr/bin/env bash
# Real two-session concurrency checks (cannot be expressed in a single-transaction pgTAP file).
# Usage: PGHOST=/tmp/pg PGPORT=54329 PGUSER=postgres tests/concurrency.sh
set -uo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)"; DB="${KHAYA_TEST_DB:-khaya_t}"
"$D/local-test/reset-db.sh" "$D/migrations/0002a_security_corrections.sql" >/dev/null 2>&1 || { echo "setup failed"; exit 2; }
A=00000000-0000-0000-0000-0000000000a1
psql -d "$DB" -q -v ON_ERROR_STOP=1 <<SQL
insert into auth.users(id) values ('$A'); insert into public.profiles(id,is_active) values ('$A',true);
insert into public.permissions(code) values ('orders.create');
insert into public.roles(code,label,is_staff) values ('agent','Agent',true);
insert into public.role_permissions select r.id,p.id from public.roles r, public.permissions p where r.code='agent';
insert into public.user_roles(user_id,role_id) select '$A', id from public.roles where code='agent';
insert into public.categories(id,slug,name) values ('10000000-0000-0000-0000-000000000001','d','{"en":"D"}');
insert into public.products(id,slug,category_id,title,base_price_paise,status) values ('20000000-0000-0000-0000-000000000001','p','10000000-0000-0000-0000-000000000001','{"en":"P"}',100,'active');
insert into public.product_colors(id,product_id,name) values ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','{"en":"c"}');
insert into public.product_variants(id,product_id,color_id,size_label,sku) values
 ('40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','S','LASTUNIT'),
 ('40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','M','FIVEUNITS');
select private.apply_stock_movement('40000000-0000-0000-0000-000000000001',1,'purchase','seed',null,'seed',null);
select private.apply_stock_movement('40000000-0000-0000-0000-000000000002',5,'purchase','seed',null,'seed',null);
insert into public.sales_enquiries(id,public_ref,status,subtotal_paise,total_paise,idempotency_key) values
 ('50000000-0000-0000-0000-00000000000a','KH-C-A','awaiting_payment',100,100,'ka'),
 ('50000000-0000-0000-0000-00000000000b','KH-C-B','awaiting_payment',100,100,'kb'),
 ('50000000-0000-0000-0000-00000000000c','KH-C-C','awaiting_payment',100,100,'kc');
insert into public.enquiry_items(enquiry_id,variant_id,product_id,title_snapshot,colour_snapshot,size_snapshot,sku_snapshot,unit_price_paise,qty,line_total_paise)
 select e,v,'20000000-0000-0000-0000-000000000001','P','c','x','x',100,1,100 from (values
 ('50000000-0000-0000-0000-00000000000a'::uuid,'40000000-0000-0000-0000-000000000001'::uuid),
 ('50000000-0000-0000-0000-00000000000b','40000000-0000-0000-0000-000000000001'),
 ('50000000-0000-0000-0000-00000000000c','40000000-0000-0000-0000-000000000002')) t(e,v);
SQL
session() {  # $1 enquiry  $2 hold-seconds  $3 label
  psql -d "$DB" -At -v ON_ERROR_STOP=0 <<SQL 2>&1 | sed "s/^/[$3] /"
select set_config('request.jwt.claim.sub','$A',false), set_config('request.jwt.claims','{"role":"authenticated","aal":"aal2"}',false);
set role authenticated;
begin;
select clock_timestamp() as started;
select 'ORDER ' || public.fn_convert_enquiry('$1','upi_manual','{"line1":"x"}');
select pg_sleep($2);
commit;
select clock_timestamp() as finished;
SQL
}
echo "== Scenario 1: two different enquiries race for the LAST unit =="
session 50000000-0000-0000-0000-00000000000a 2 S1-a > /tmp/c1a.txt &  sleep 0.4
session 50000000-0000-0000-0000-00000000000b 0 S1-b > /tmp/c1b.txt &  wait
cat /tmp/c1a.txt /tmp/c1b.txt | grep -E "ORDER|ERROR" 
echo "stock now: $(psql -d $DB -Atc "select stock_on_hand from public.product_variants where sku='LASTUNIT'")  | orders: $(psql -d $DB -Atc "select count(*) from public.orders where enquiry_id in ('50000000-0000-0000-0000-00000000000a','50000000-0000-0000-0000-00000000000b')") | sale movements: $(psql -d $DB -Atc "select count(*) from public.inventory_movements where reason='sale' and variant_id='40000000-0000-0000-0000-000000000001'")"
echo "== Scenario 2: the SAME enquiry confirmed by two agents at once =="
session 50000000-0000-0000-0000-00000000000c 2 S2-first > /tmp/c2a.txt &  sleep 0.4
session 50000000-0000-0000-0000-00000000000c 0 S2-second > /tmp/c2b.txt &  wait
cat /tmp/c2a.txt /tmp/c2b.txt | grep -E "ORDER|ERROR|started|finished"
echo "stock now: $(psql -d $DB -Atc "select stock_on_hand from public.product_variants where sku='FIVEUNITS'")  | orders for enquiry C: $(psql -d $DB -Atc "select count(*) from public.orders where enquiry_id='50000000-0000-0000-0000-00000000000c'")"
S1=$(psql -d $DB -Atc "select stock_on_hand from public.product_variants where sku='LASTUNIT'"); S2=$(psql -d $DB -Atc "select stock_on_hand from public.product_variants where sku='FIVEUNITS'")
O1=$(psql -d $DB -Atc "select count(*) from public.orders where enquiry_id in ('50000000-0000-0000-0000-00000000000a','50000000-0000-0000-0000-00000000000b')")
O2=$(psql -d $DB -Atc "select count(*) from public.orders where enquiry_id='50000000-0000-0000-0000-00000000000c'")
NEG=$(psql -d $DB -Atc "select count(*) from public.product_variants where stock_on_hand<0")
if [ "$S1" = 0 ] && [ "$O1" = 1 ] && [ "$S2" = 4 ] && [ "$O2" = 1 ] && [ "$NEG" = 0 ]; then echo "CONCURRENCY: PASS"; else echo "CONCURRENCY: FAIL"; exit 1; fi
