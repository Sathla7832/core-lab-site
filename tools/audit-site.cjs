/* CORE Lab read-only browser regression. Run from repo: node tools/audit-site.cjs
   Requires Playwright and installed Chromium; no sign-in/form submission. */
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), http = require('node:http'), cp = require('node:child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(process.env.CORE_PLAYWRIGHT || path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright')); }
const root=path.resolve(__dirname,'..');
const files=cp.execFileSync('git',['-C',root,'ls-files','*.html'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(f=>!f.startsWith('tools/'));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.pdf':'application/pdf','.jpg':'image/jpeg'};
const assert=(v,m)=>{if(!v)throw Error(m)};
(async()=>{
 let server;const remote=process.env.CORE_AUDIT_URL;
 if(!remote){server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/core-lab-site(?=\/)/,'')); if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(p).toLowerCase()]||'application/octet-stream');fs.createReadStream(p).pipe(res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
 const base=remote?.replace(/\/$/,'')||'http://127.0.0.1:'+server.address().port;
 const chrome=process.env.CORE_CHROME || (process.platform==='win32'&&fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined);
 const browser=await pw.chromium.launch({headless:true,executablePath:chrome,args:['--enable-unsafe-swiftshader']});
 const results=[];
 async function pageFor(w){const p=await browser.newPage({viewport:{width:w,height:w===390?844:900},reducedMotion:'reduce'});await p.route(/vercount\.one|busuanzi|google-analytics|identitytoolkit|firestore\.googleapis|securetoken\.googleapis|report-lottery-53-2026/,r=>r.abort());return p;}
 async function audit(f,w){
  const p=await pageFor(w), errors=[],missing=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400) missing.push(r.url().slice(base.length));});
  let a={};
  try{
   const r=await p.goto(base+'/'+f,{waitUntil:'domcontentloaded',timeout:30000});assert(r?.ok(),'HTTP '+r?.status());
   if(f==='member-portal.html'){await p.waitForURL(/member-login\.html/,{timeout:12000});a={guestRedirect:true};}
   else{
    await p.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]));await p.waitForTimeout(300);
    a=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]')};const visible=Array.from(document.querySelectorAll('button,select,input:not([type=hidden]),textarea')).filter(v);const unlabeled=visible.filter(e=>!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.title&&!(e.labels&&e.labels.length)&&!(e.tagName==='BUTTON'&&e.textContent.trim())&&!(e.type==='submit'&&e.value)&&!e.closest('label')).map(e=>e.tagName+'#'+e.id);return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),unlabeled,brokenImages:Array.from(document.images).filter(e=>v(e)&&e.complete&&!e.naturalWidth).map(e=>e.getAttribute('src')),rangeTargets:visible.filter(e=>e.type==='range'&&e.getBoundingClientRect().height<24).map(e=>e.id),headings:Array.from(document.querySelectorAll('h1')).filter(v).length};});
    assert(a.overflow<=1,'horizontal overflow '+a.overflow);assert(!a.unlabeled.length,'unlabeled '+a.unlabeled.join(','));assert(!a.brokenImages.length,'missing image');assert(a.headings===1,'H1 '+a.headings);
    if(/spectroscopy|thermodynamics/i.test(f)){
      const range=p.locator('input[type=range]:visible:not([disabled])').first();
      if(await range.count()){
        const before=await range.inputValue(), min=await range.getAttribute('min')||'0', max=await range.getAttribute('max')||'100';
        if(Number(min)<Number(max)){
          await range.focus();await range.press(Number(before)<Number(max)?'ArrowRight':'ArrowLeft');
          assert(await range.inputValue()!==before,'range keyboard interaction');a.rangeKeyboard=true;
        }
      }
    }
   }
   assert(!errors.length,errors.join('; '));assert(!missing.length,missing.join('; '));results.push({f,w,pass:true,...a});
  }catch(e){results.push({f,w,pass:false,error:e.message,...a});}
  finally{await p.close();}
 }
 async function scenario(name,w,fn){const p=await pageFor(w);try{await fn(p);results.push({scenario:name,w,pass:true});}catch(e){results.push({scenario:name,w,pass:false,error:e.message});}finally{await p.close();}}
 try{
  const tasks=files.flatMap(f=>[1440,390].map(w=>({f,w})));let i=0;await Promise.all(Array.from({length:4},async()=>{while(i<tasks.length){const t=tasks[i++];await audit(t.f,t.w)}}));
  for(const w of [1440,390]){
   await scenario('homepage carousel and navigation',w,async p=>{
    await p.goto(base+'/index.html');await p.locator('.story-controls').waitFor();const titles=['Seeing catalysts at work with operando X-ray spectroscopy','Designing catalysts one atomic site at a time','Research exchange between Taiwan and Japan'];
    for(const title of titles){assert((await p.locator('#cover-title').textContent()).replace(/\s+/g,' ').trim()===title,'carousel title');await p.locator('[data-step="1"]').click();}
    const align=await p.locator('.research-fields article').evaluateAll(a=>a.map(x=>({x:Math.round(x.getBoundingClientRect().x),y:Math.round(x.getBoundingClientRect().y),w:Math.round(x.getBoundingClientRect().width)})));
    if(w>760)assert(new Set(align.map(x=>x.y)).size===1&&Math.max(...align.map(x=>x.w))-Math.min(...align.map(x=>x.w))<=1,'research card alignment');
    if(w===390){await p.locator('.nav-toggle').click();assert(await p.locator('.nav-links').isVisible(),'menu open');await p.keyboard.press('Escape');assert(await p.locator('.nav-toggle').getAttribute('aria-expanded')==='false','menu close');}
    await p.locator('#language-choice').selectOption('ja');assert(await p.locator('html').getAttribute('lang')==='ja','Japanese locale');await p.locator('#language-choice').selectOption('en');assert(await p.locator('html').getAttribute('lang')==='en','English locale');
   });
   await scenario('collaborator categories and counts',w,async p=>{
    await p.goto(base+'/collaborator.html');const frame=p.frameLocator('iframe.collaborator-embed');await frame.locator('.card').first().waitFor();assert(await frame.locator('.card:visible').count()===20,'20 collaborators');
    for(const [cat,n] of [['university',10],['academia-sinica',3],['nsrrc',6],['international',1],['all',20]]){await frame.locator('[data-filter="'+cat+'"]').click();assert(await frame.locator('.card:visible').count()===n,'category '+cat);assert((await frame.locator('output').textContent()).startsWith(String(n)+' '),'count '+cat);}
   });
   await scenario('publication search and chart data',w,async p=>{
    await p.goto(base+'/publications.html');await p.locator('#areaSankeyLegend button').first().waitFor({timeout:15000});const b=p.locator('#areaSankeyLegend button').first();await b.focus();await b.press('Space');assert(await b.getAttribute('aria-pressed')==='true','legend toggle');assert(await b.evaluate(e=>document.activeElement===e),'legend focus');await b.press('Space');assert(await b.getAttribute('aria-pressed')==='false','legend restore');
    await p.locator('.chart-data summary').click();assert(await p.locator('#flowDataTable tbody tr').count()===10,'chart table years');await p.locator('[data-publication-search]').fill('BiOCl');assert((await p.locator('[data-result-count]').textContent()).includes('1'),'search result');await p.locator('[data-reset-filters]').click();assert(await p.locator('[data-publication-search]').inputValue()==='','reset search');
   });
   await scenario('course model picker, groups and lazy frames',w,async p=>{
    await p.goto(base+'/course.html#core-level-spectroscopy');await p.locator('#model-picker').waitFor({state:'attached'});const tabs=p.locator('.model-tabs [role=tab]');assert(await tabs.count()===23,'23 model tabs');assert(await p.locator('#model-picker optgroup').count()===5,'5 optgroups');
    for(const id of ['model-prerequisites','model-beam-damage','model-rixs-slicer']){if(w===390)await p.locator('#model-picker').selectOption(id);else await p.locator('.model-tabs [aria-controls="'+id+'"]').click();assert(await p.locator('#'+id).isVisible(),'active '+id);assert(await p.locator('.model-tabs [aria-controls="'+id+'"]').getAttribute('aria-selected')==='true','selected '+id);assert(await p.locator('#core-level-spectroscopy iframe[src]').count()===1,'lazy iframe');await p.frameLocator('#'+id+' iframe').locator('h1').waitFor();}
   });
   await scenario('contact validation (no submit)',w,async p=>{await p.goto(base+'/contact.html');const form=p.locator('.contact-form');assert(!await form.evaluate(e=>e.checkValidity()),'required inputs');await form.locator('[name=name]').fill('Test User');await form.locator('[name=email]').fill('invalid');assert(!await form.evaluate(e=>e.checkValidity()),'email validation');await form.locator('[name=email]').fill('test@example.invalid');await form.locator('[name=message]').fill('Local-only validation test');assert(await form.evaluate(e=>e.checkValidity()),'valid fields');});
  }
  const failed=results.filter(x=>!x.pass);const warnings=results.filter(x=>x.rangeTargets?.length).map(x=>({f:x.f,w:x.w,rangeTargets:x.rangeTargets}));console.log(JSON.stringify({pages:files.length,viewportChecks:files.length*2,scenarios:results.filter(x=>x.scenario).length,passed:results.length-failed.length,failed,warnings},null,2));if(failed.length)process.exitCode=1;
 } finally{await browser.close();if(server)server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
