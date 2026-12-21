const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const preview = process.env.PAGES_URL || require('node:url').pathToFileURL(path.resolve(__dirname,'../src/main/resources/web/index.html')).href;
const base = process.env.PAGES_URL || process.env.BASE_URL || 'http://127.0.0.1:8382/';
const out = path.join(__dirname,'../build/screens');
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || undefined,headless:true,
    args:['--disable-background-networking','--disable-sync','--disable-component-update','--no-first-run']});
  try {
    for (const [url,width] of [[base,1350],[preview,390],[preview,320],[base,910]]) {
      const p=await browser.newPage({viewport:{width,height:900}, reducedMotion:'reduce'});
      p.setDefaultTimeout(3500);
      const errors=[];
      p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
      p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
      const click=act=>p.locator('[data-act="'+act+'"]').first().click();
      const shot=async name=>{
        await p.evaluate(()=>document.fonts.ready);
        await p.screenshot({path:path.join(out,name+width+'.png'),fullPage:true});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Screen overflow '+width+' '+name);
      };
      const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('samarchik.world.v1')));
      if(process.env.PAGES_URL) p.on('request',r=>{
        if(new URL(r.url()).pathname.startsWith('/api/'))errors.push(r.url());
      });
      await p.goto(url);
      if(process.env.PAGES_URL) {
        assert.match(await p.locator('footer').innerText(),/Browser preview/);
        assert(await p.evaluate(()=>document.fonts.ready.then(()=>document.fonts.check('600 24px fraunces'))));
      }
      await shot('home');
      await click('profile');
      await p.locator('aside').waitFor();
      await click('close');await click('profile');
      assert.equal(await p.locator('aside').count(),0);
      await p.click('dialog [data-act=setup]');await click('school:1');
      await p.fill('[name=name]','Pim');
      await p.locator('label.pick').filter({hasText:'Economics'}).click();
      await p.click('#account button');await p.waitForSelector('dialog',{state:'hidden'});
      assert.equal((await state()).campus,1);
      await click('go:Campus');await shot('campus');
      await click('event:0');await click('join:0');
      await click('go:Home');await click('new');await shot('new');
      await p.locator('[name=ids]').first().locator('..').click();
      await p.click('#schedule button');await p.waitForSelector('.error');
      await p.locator('[name=ids]').first().locator('..').click();
      await p.click('#schedule button');await p.waitForSelector('dialog',{state:'hidden'});
      assert.equal((await state()).sessions.length,3);
      for(const issue of ['none','conduct']){
        const s=(await state()).sessions.filter(s=>s.status==='Upcoming').at(-1);
        await click('filter:Upcoming');await click('session:'+s.id);const [download]=await Promise.all([p.waitForEvent('download'),click('calendar:'+s.id)]);
        const calendar=fs.readFileSync(await download.path(),'utf8');
        assert(calendar.includes('DTSTART:'+new Date(s.start).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'));
        await click('start:'+s.id);
        await p.selectOption('[name=issue]',issue);
        await p.fill('textarea','<demo>');
        await p.click('#finish button');await p.waitForSelector('dialog [data-act=close].primary');
        await click('close');
        assert.equal((await state()).sessions.find(x=>x.id===s.id).status,issue==='none'?'Completed':'Flagged');
      }
      await click('go:Exchange');await shot('partners');
      await p.selectOption('#language','Japanese');await click('chat:1');await click('prompt:1');
      await p.click('#message button');await click('close');await click('tab:Messages');
      assert.equal((await state()).chats[1].length,2);
      await click('theme');await p.reload();await shot('night');
      assert((await state()).dark);
      await click('reset');await click('clear');assert.equal((await state()).campus,0);
      await click('setup');await click('school:0');
      await p.locator('label.pick').filter({hasText:'Biology'}).click();
      await p.click('#account button');await p.waitForSelector('dialog',{state:'hidden'});
      assert.equal((await state()).sessions[0].field,'science');
      await click('profile');await click('perks');
      if(process.env.PAGES_URL) {
        const invite=await p.locator('input[aria-label="Demo link"]').inputValue();
        assert(invite.startsWith(url+'#invite='));
      }
      await click('accept');await click('close');
      assert((await state()).unlocked);
      assert.deepEqual(errors,[]);
      await p.close();console.log('Passed',width);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
