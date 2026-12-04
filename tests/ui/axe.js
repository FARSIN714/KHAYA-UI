// Runs axe-core (WCAG 2 A/AA tags) on each route at 390px and 1440px. Automated checks only; not a full accessibility audit.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');const ROOT=path.resolve(__dirname,'../../previews');
const SHOP=['','#shop','#product-p1','#bag','#wishlist','#review','#account','#login','#register','#reset','#track'];
const ADM=['dashboard','products','productedit-p1','variations-p1','orders','crm','categories','collections','inventory','payments','customers','settings','shipping','returns','coupons','reviews','homepage','roles','audit','reports'].map(r=>'#'+r);
const jobs=[['landing',['']],['shop',SHOP.slice(1)],['admin',ADM]];const out=[];
(async()=>{const b=await chromium.launch();for(const w of [390,1440]){const p=await (await b.newContext({viewport:{width:w,height:900}})).newPage();
for(const [f,rs] of jobs)for(const r of rs){await p.goto('file://'+ROOT+'/_test-'+f+'.html'+r);await p.waitForTimeout(2200);await p.evaluate(axeSrc);
const res=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
out.push({w,page:f+r,violations:res.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,sample:v.nodes[0].target.join(' ').slice(0,90),help:v.help}))});}}
await b.close();fs.writeFileSync(__dirname+'/axe-results.json',JSON.stringify(out,null,1));
const agg={};out.forEach(o=>o.violations.forEach(v=>{const k=v.id+' ('+v.impact+')';(agg[k]=agg[k]||{pages:0,sample:v.sample,help:v.help}).pages++;}));
console.log('pages scanned',out.length,'with violations',out.filter(o=>o.violations.length).length);console.log(JSON.stringify(agg,null,1));})();
