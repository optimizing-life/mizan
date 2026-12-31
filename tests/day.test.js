// To-do carry-over, avoid list, money, sleep handles and the journal, across several days on a fake clock.
const {chromium}=require('playwright');let bad=0;const ok=(n,c,x='')=>{console.log(c?'pass':'FAIL',n,x);if(!c)bad++};
(async()=>{const b=await chromium.launch(),U=(process.env.MIZAN_URL||'http://localhost:8123/'),c=await b.newContext({viewport:{width:1200,height:900},timezoneId:'America/Chicago'}),p=await c.newPage(),errs=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('dialog',d=>d.accept());
const db=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mizan.v1'))),at=async d=>{await p.clock.setFixedTime(new Date(d))},w=()=>p.waitForTimeout(150),slide=async(l,v)=>{await p.getByLabel(l).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},v);await w()};
const names=()=>p.locator('.todo .what>span').allTextContents(),pct=()=>p.locator('#g-todo .todosum>b').textContent();
await at('2027-03-13T21:00:00-06:00');await p.goto(U+'#log');await p.click('text=Start my own log');await w();
for(const t of ['Essay','Laundry','<b>Call</b>']){await p.fill('[name=task]',t);await p.keyboard.press('Enter')}await w();
ok('three added with Enter',(await names()).join()==='Essay,Laundry,<b>Call</b>',await names());ok('ready for the next one',await p.evaluate(()=>document.activeElement.name==='task'));
await slide('How much is done: Essay',60);await p.getByLabel('Finished: Laundry').check();await w();ok('list is 53% done',await pct()==='53%',await pct());const s1=(await db()).days['2027-03-13'].score;ok('points for progress',s1>0,s1);
await p.fill('[name=avoid]','Sugar');await p.keyboard.press('Enter');await p.click('[aria-label="Avoided: Sugar"]');
await p.fill('[name=amount]','12.5');await p.fill('[name=what]','Lunch');await p.keyboard.press('Enter');await p.fill('[name=amount]','3.1');await p.keyboard.press('Enter');await w();ok('money total',(await p.locator('#g-money .todosum>b').textContent())==='$15.60');
await p.getByLabel('What went well').fill('Finished laundry');await p.getByLabel('What I’ll do differently tomorrow').fill('Start earlier');await p.getByLabel('What I’ll do differently tomorrow').blur();
// left open past midnight (clocks also change this night)
await at('2027-03-14T08:00:00-05:00');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await w();
ok('open page moves to the new day, unfinished only',(await names()).join()==='Essay,<b>Call</b>',await names());ok('keeps its percentage',await p.getByLabel('How much is done: Essay').inputValue()==='60');ok('no points for carrying over',(await p.locator('.gscore b').textContent())==='0');
ok('says where it came from',/Carried over from/.test(await p.textContent('#g-todo')));
ok('yesterday’s journal alongside',/Yesterday/.test(await p.textContent('.jhead'))&&/Finished laundry/.test(await p.textContent('.journal'))&&/Start earlier/.test(await p.textContent('.journal')));
ok('new entry starts empty',await p.getByLabel('What went well').inputValue()==='');await p.getByLabel('What was hard').fill('Woke up late');await p.getByLabel('What was hard').blur();
await p.click('[aria-label="Avoided: Sugar"]');await w();ok('two days avoided',/2 days in a row/.test(await p.textContent('#g-avoid')));await p.click('[aria-label="Slipped: Sugar"]');await w();ok('slip resets',!/in a row/.test(await p.textContent('#g-avoid')));
// two days without opening it
await at('2027-03-17T09:00:00-05:00');await p.reload();await w();ok('survives days away',(await names()).join()==='Essay,<b>Call</b>');ok('last entry found',/Mar 14/.test(await p.textContent('.jhead'))&&/Woke up late/.test(await p.textContent('.journal')));
await p.click('text=Older entry');await w();ok('older entry',/Finished laundry/.test(await p.textContent('.journal')));
await slide('How much is done: Essay',100);await p.click('[aria-label="Remove <b>Call</b>"]');await w();ok('finished',await pct()==='100%');
await at('2027-03-18T09:00:00-05:00');await p.reload();await w();ok('finished and removed tasks stay gone',(await names()).length===0);
await p.goto(U+'#log/2027-03-13');await w();ok('past day unchanged',await pct()==='53%'&&(await names()).length===3,await pct());ok('past day says moved',/2 tasks moved to the next day/.test(await p.textContent('#g-todo')));
// finishing it on the past day clears later progress
await p.goto(U+'#log/2027-03-14');await w();await p.getByLabel('Finished: Essay').check();await w();await p.goto(U+'#log/2027-03-17');await w();ok('finished earlier means gone later',!(await names()).includes('Essay'));
// sleep
await p.goto(U+'#log');await w();ok('no minutes awake',await p.getByLabel('Minutes awake').count()===0);await p.click('text=/Fill in 11/');await w();ok('usual fills 8 h',(await p.textContent('.slept b'))==='8 h',await p.textContent('.slept b'));
await p.click('[aria-label="Bedtime 15 minutes later"]');await p.click('[aria-label="Wake time 15 minutes earlier"]');await w();ok('nudges',(await p.textContent('.slept b'))==='7 h 30 min');
const D=async()=>(await db()).days['2027-03-18'];await slide('Bedtime handle',420);let d=await D();ok('handle past midnight',d.bed==='01:00'&&d.wake==='06:45',d.bed+' '+d.wake);await slide('Bedtime handle',1100);d=await D();ok('bedtime cannot pass wake time',d.bed==='06:30',d.bed);
await p.getByLabel('In bed',{exact:true}).fill('23:00');await p.getByLabel('In bed',{exact:true}).blur();await w();await p.locator('.strip').scrollIntoViewIfNeeded();
const drag=async(a,z)=>{const r=await p.locator('.strip').boundingBox(),x=v=>r.x+16+(r.width-32)*v/1200,y=r.y+28;await p.mouse.move(x(a),y);await p.mouse.down();await p.mouse.move(x(z),y,{steps:5});await p.mouse.up();await w();return D()};
d=await drag(300,240);ok('drag bedtime',d.bed==='22:00'&&d.wake==='06:45',d.bed);d=await drag(765,840);ok('drag wake time',d.wake==='08:00'&&d.bed==='22:00',d.wake);
await p.goto(U+'#records');await w();const t=await p.textContent('main');ok('records show it all',/Essay 60%/.test(t)&&/15\.60/.test(t)&&/Woke up late/.test(t));ok('text stays text',await p.locator('main table b').count()===0);
for(const g of ['overview','progress','trends','settings']){await p.goto(U+'#'+g);await w();ok(g+' ok',!/NaN|undefined|\[object/.test(await p.textContent('main')))}
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('mizan.v1'));for(const k of ['todos','avoid'])delete o[k];delete o.settings.currency;Object.values(o.days).forEach(d=>{delete d.spent;delete d.avoid;delete d.hard;d.awake=20});localStorage.setItem('mizan.v1',JSON.stringify(o))});await p.goto(U+'#log');await p.reload();await w();ok('older log without the new fields opens',(await p.textContent('h1'))==='Today');
ok('no errors',errs.length===0,errs.join('|'));await b.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exitCode=bad?1:0})().catch(e=>{console.log('CRASH',e.message);process.exit(1)})
