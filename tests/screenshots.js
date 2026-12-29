const {chromium}=require('playwright');(async()=>{const out=process.argv[2];const b=await chromium.launch();
for(const [n,vp,cs] of [['d',{width:1360,height:900},'light'],['m',{width:390,height:844},'dark']]){const c=await b.newContext({viewport:vp,colorScheme:cs,timezoneId:'America/Chicago',reducedMotion:'reduce'});const p=await c.newPage();
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(n,m.text())});p.on('pageerror',e=>console.log(n,'ERR',e.stack));
for(const r of ['overview','log','progress','trends','supplements','supplements/C0024467','prayer','mcat','records','settings']){await p.goto((process.env.MIZAN_URL||'http://localhost:8123/')+'#'+r);await p.waitForTimeout(r.startsWith('supp')?1500:350);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)console.log(n,r,'overflow',o);await p.screenshot({path:`${out}/${n}-${r.replace('/','_')}.png`,fullPage:true});}}
await b.close()})()
