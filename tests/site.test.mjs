import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

let browser, server, url;
const errors=[];
before(async()=>{
 const root=resolve('.');
 server=createServer(async(req,res)=>{
  try {
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   let mounted=pathname.startsWith('/diorrego/')?pathname.slice('/diorrego'.length):pathname;
   if(mounted.startsWith('/es/'))mounted=mounted.slice(3)||'/';
   const path=resolve(root,'.'+((mounted==='/'||mounted==='/es')?'/index.html':mounted));
   if(!path.startsWith(root+'/')) throw Error('invalid');
   const data=await readFile(path);
   res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.md':'text/markdown; charset=utf-8'})[extname(path)]||'application/octet-stream');
   res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));
 url=`http://127.0.0.1:${server.address().port}`;
 const bundled=chromium.executablePath();
 const executablePath=process.env.CHROME_TEST_BIN||(existsSync(bundled)?bundled:existsSync('/opt/google/chrome/chrome')?'/opt/google/chrome/chrome':bundled);
 browser=await chromium.launch({headless:true,executablePath});
});
afterEach(async()=>{for(const context of browser?.contexts()||[])await context.close();});
after(async()=>{await browser?.close(); await new Promise(r=>server?.close(r));});
async function canvasPixels(locator) {
 return locator.evaluateAll(canvases=>canvases.map(canvas=>{
  let pixels;
  const gl=canvas.getContext('webgl');
  if(gl){ pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels); }
  else pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  let hash=2166136261;
  for(let i=0;i<pixels.length;i++)hash=Math.imul(hash^pixels[i],16777619);
  return hash>>>0;
 }).join(','));
}
async function page(options={},path='/'){const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',...options});context.setDefaultTimeout(5000);const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+path);return {p,context};}

 test('profile and navigation expose real projects, history and contact',async()=>{
  const {p,context}=await page();assert.equal(await p.locator('html').getAttribute('lang'),'en');assert.equal(await p.locator('h1').count(),1);
  assert.match(await p.locator('h1').innerText(),/Diego Orrego/);
  assert.match(await p.locator('main').innerText(),/Diego Orrego/);
  await p.locator('header').getByRole('link',{name:'Projects',exact:true}).click();assert.equal(new URL(p.url()).hash,'#projects');
  assert.equal(await p.locator('a[href="mailto:diego@woku.app"]').count()>0,true);
  assert.equal(await p.locator('a[href="https://github.com/diorrego"]').count()>0,true);
  await context.close();
 });
 test('project filters and Inpla detail preserve verified dates',async()=>{
  const {p,context}=await page();
  assert.equal(await p.locator('[data-project]').count(),11);
  await p.getByRole('button',{name:'Tools',exact:true}).click();
  assert.equal(await p.locator('[data-project]:visible').count(),4);
  assert.match(await p.locator('#filter-status').innerText(),/4/);
  await p.getByRole('button',{name:'All',exact:true}).click();
  await p.locator('#inpla summary').click();assert.match(await p.locator('#inpla').innerText(),/January 2026/);
  assert.equal(await p.locator('#inpla details').getAttribute('open'),'');
  await context.close();
 });
 test('procedural black hole animates without a pause control and respects reduced motion',async()=>{
  const {p,context}=await page({reducedMotion:'no-preference'});
  assert.equal(await p.locator('#motion-toggle').count(),0);
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  assert.equal(await p.locator('#universe').getAttribute('data-motion'),'running');
  const first=await canvasPixels(p.locator('#space-canvas'));await p.waitForTimeout(600);
  const second=await canvasPixels(p.locator('#space-canvas'));assert.notEqual(first,second);
  await context.close();
  const reduced=await page({reducedMotion:'reduce'});
  await reduced.p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  assert.equal(await reduced.p.locator('#universe').getAttribute('data-motion'),'reduced');
  const still=await canvasPixels(reduced.p.locator('#space-canvas'));await reduced.p.waitForTimeout(400);
  const stillLater=await canvasPixels(reduced.p.locator('#space-canvas'));assert.equal(still,stillLater);
  await reduced.context.close();
 });
 test('mobile menu, keyboard navigation and overflow from 320px',async()=>{
  const {p,context}=await page({viewport:{width:390,height:844}});
  await p.getByRole('button',{name:'Open menu'}).click();
  assert.equal(await p.getByRole('button',{name:'Close menu'}).getAttribute('aria-expanded'),'true');
  await p.locator('header').getByRole('link',{name:'Journey',exact:true}).click();assert.equal(new URL(p.url()).hash,'#journey');
  assert.equal(await p.getByRole('button',{name:'Open menu'}).getAttribute('aria-expanded'),'false');
  for(const width of [320,390,768,1280,1440,1920]){
   await p.setViewportSize({width,height:900});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${width}`);
  }
  await p.goto(url);await p.keyboard.press('Tab');assert.match(await p.locator(':focus').innerText(),/Skip to content/);
  await context.close();
 });
 test('content works without JavaScript and does not depend on canvas',async()=>{
  const {p,context}=await page({javaScriptEnabled:false});
  assert.equal(await p.locator('[data-project]:visible').count(),11);
  await p.locator('#inpla summary').click();assert.match(await p.locator('#inpla').innerText(),/January 2026/);
  assert.equal(await p.locator('#contact').isVisible(),true);
  assert.equal(await p.getByRole('button',{name:'Pause animations'}).count(),0);
  await context.close();
 });
 test('AA accessibility, valid section links and no JavaScript errors',async()=>{
  const {p,context}=await page();
  await p.evaluate(()=>document.fonts.ready);
  const results=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  assert.deepEqual(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
  const missing=await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash.length>1&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash));
  assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
  await context.close();
 });
 test('public manifest excludes private sources and session documents',async()=>{
  const manifest=await readFile('public-files.txt','utf8');
  assert.ok(manifest.includes('index.html'));
  assert.equal(manifest.includes('documentos'),false);assert.equal(manifest.includes('fuentes'),false);
 });

 test('English is the primary route and JavaScript localizes the shared HTML into Spanish',async()=>{
  const {p,context}=await page();
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();
  assert.equal(new URL(p.url()).pathname,'/');
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.equal(await p.locator('html').getAttribute('lang'),'es');
  assert.equal(await p.locator('[data-project]:visible').count(),11);
  assert.match(await p.locator('h1').innerText(),/Diego Orrego/);
  await p.getByRole('button',{name:'Leer en inglés',exact:true}).click();
  await p.waitForFunction(()=>document.documentElement.lang==='en');
  assert.equal(new URL(p.url()).pathname,'/');
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  await context.close();
 });
 test('Spanish controls, metadata and messages are localized consistently',async()=>{
  const {p,context}=await page({viewport:{width:390,height:844}});
  await p.goto(url+'/es/');
  await p.getByRole('button',{name:'Abrir menú'}).click();
  assert.equal(await p.getByRole('button',{name:'Cerrar menú'}).getAttribute('aria-expanded'),'true');
  await p.getByRole('button',{name:'Cerrar menú'}).click();
  await p.getByRole('button',{name:'Herramientas',exact:true}).click();
  assert.match(await p.locator('#filter-status').innerText(),/4 proyectos/);
  await p.getByRole('button',{name:'Todos',exact:true}).click();
  await p.locator('#inpla summary').click();
  assert.match(await p.locator('#inpla').innerText(),/enero de 2026/);
  assert.match(await p.title(),/producto/i);
  assert.equal(await p.locator('[data-language="es"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(await p.locator('body').innerText().then(t=>/\{\{/.test(t)),false);
  await context.close();
 });

 test('Spanish route preserves useful English fallback when JavaScript is disabled',async()=>{
  const {p,context}=await page({javaScriptEnabled:false});await p.goto(url+'/es/');
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  assert.match(await p.locator('h1').innerText(),/Diego Orrego/);
  assert.equal(await p.locator('[data-project]:visible').count(),11);
  await context.close();
 });
 test('locale catalogs have matching keys and preserve code in English',async()=>{
  const en=JSON.parse(await readFile('locales/en.json','utf8'));
  const es=JSON.parse(await readFile('locales/es.json','utf8'));
  assert.deepEqual(Object.keys(en).sort(),Object.keys(es).sort());
  const {p,context}=await page();await p.goto(url+'/es/');
  assert.match(await p.locator('pre').innerText(),/const product/);
  assert.equal(await p.locator('body').innerText().then(t=>/\{\{/.test(t)),false);
  await context.close();
 });

 test('static distribution ships one HTML and an explicit Spanish route rewrite',async()=>{
  const manifest=(await readFile('public-files.txt','utf8')).split('\n').filter(Boolean);
  assert.deepEqual(manifest.filter(path=>path.endsWith('.html')),['index.html']);
  assert.ok(manifest.includes('_redirects'));
  const redirects=await readFile('_redirects','utf8');
  assert.match(redirects,/\/es\/\s+\/index\.html\s+200/);
  assert.ok(manifest.includes('locales/en.json')&&manifest.includes('locales/es.json'));
 });

 test('featured project metadata follows the project heading',async()=>{
  const {p,context}=await page();
  const order=await p.locator('.feature-copy').evaluateAll(elements=>elements.map(element=>{
   const heading=element.querySelector('h3');const metadata=element.querySelector('.project-role');
   return Boolean(heading.compareDocumentPosition(metadata)&Node.DOCUMENT_POSITION_FOLLOWING);
  }));
  assert.deepEqual(order,[true,true,true,true,true]);await context.close();
 });
 test('a failed Spanish catalog preserves English content and explains recovery',async()=>{
  const {p,context}=await page();
  await p.route('**/locales/es.json',route=>route.abort());await p.goto(url+'/es/');
  await p.locator('#locale-status').waitFor({state:'visible'});
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  assert.match(await p.locator('h1').innerText(),/Diego Orrego/);
  assert.match(await p.locator('#locale-status').innerText(),/Reload to try again/);
  assert.equal(await p.locator('#motion-toggle').count(),0);
  await context.close();
 });

 test('the whole site stays in dark space without light or green section surfaces',async()=>{
  const {p,context}=await page();
  const colors=await p.locator('main section,.project-feature,.contact').evaluateAll(elements=>elements.map(element=>getComputedStyle(element).backgroundColor));
  for(const color of colors){
   const [r,g,b,a=1]=(color.match(/[\d.]+/g)||[]).map(Number);
   if(a===0)continue;
   assert.ok(Math.max(r,g,b)<70,`unexpected light surface ${color}`);
   assert.ok(!(g>r+25&&g>b+25),`unexpected green surface ${color}`);
  }
  assert.equal(await p.locator('#starfield').count(),1);
  assert.equal(await p.locator('#starfield').evaluate(element=>getComputedStyle(element).position),'fixed');
  await p.locator('#contact').scrollIntoViewIfNeeded();
  assert.equal(await p.locator('#starfield').evaluate(element=>element.getBoundingClientRect().top),0);
  await context.close();
 });
 test('terminal commands navigate to real content and recover from unknown commands',async()=>{
  const {p,context}=await page();
  const input=p.getByRole('textbox',{name:'Terminal command'});
  await input.fill('ls projects');await input.press('Enter');
  assert.equal(new URL(p.url()).hash,'#projects');
  await input.fill('unknown');await input.press('Enter');
  assert.match(await p.locator('#terminal-output').innerText(),/Unknown command/);
  await input.fill('help');await input.press('Enter');
  assert.match(await p.locator('#terminal-output').innerText(),/whoami.*projects.*journey/s);
  await context.close();
 });
 test('terminal command feedback is localized and cannot execute arbitrary code',async()=>{
  const {p,context}=await page();await p.goto(url+'/es/');
  const input=p.getByRole('textbox',{name:'Comando de terminal'});
  await input.fill('window.location = "https://example.com"');await input.press('Enter');
  assert.equal(new URL(p.url()).origin,url);
  assert.match(await p.locator('#terminal-output').innerText(),/Comando desconocido/);
  await context.close();
 });

 test('X profile is available in the introduction and footer',async()=>{
  const {p,context}=await page();
  assert.equal(await p.locator('.hero-links a[href="https://x.com/diorrego"]').count(),1);
  assert.equal(await p.locator('footer a[href="https://x.com/diorrego"]').count(),1);
  await context.close();
 });

 test('toolbox reflects the current declared tools',async()=>{
  const {p,context}=await page();
  const text=await p.locator('#capabilities .tech-line').innerText();
  assert.equal(/Python/i.test(text),false);
  for(const tool of ['Azure','LangSmith','Orca','Claude Code','Kimi','Codex','OpenCode'])assert.ok(text.includes(tool),`missing ${tool}`);
  await context.close();
 });

 test('the procedural black hole occupies two thirds of the desktop hero without project overlays',async()=>{
  const {p,context}=await page();
  const ratio=await p.evaluate(()=>document.querySelector('#universe').getBoundingClientRect().width/document.querySelector('.hero').getBoundingClientRect().width);
  assert.ok(ratio>=.64&&ratio<=.70,`hero art ratio ${ratio}`);
  assert.equal(await p.locator('#universe .orbit-node').count(),0);
  assert.equal(await p.locator('#universe a').count(),0);
  assert.equal(await p.locator('#black-hole-reference').count(),0);
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.procedural==='true');
  await context.close();
 });
 test('procedural geometry is a complete fallback without JavaScript',async()=>{
  const {p,context}=await page({javaScriptEnabled:false});
  assert.equal(await p.locator('#black-hole-fallback').isVisible(),true);
  assert.equal(await p.locator('#universe').getAttribute('data-motion'),'static');
  assert.equal(await p.locator('[data-project]:visible').count(),11);
  await context.close();
 });
 test('with JavaScript the first art visitors see is the pixel disk, never the smooth ring fallback',async()=>{
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});context.setDefaultTimeout(5000);
  const p=await context.newPage();const pageErrors=[];p.on('pageerror',e=>pageErrors.push(e.message));
  let releaseArt,releaseCopy;const art=new Promise(r=>releaseArt=r),copy=new Promise(r=>releaseCopy=r);
  await p.route('**/js/black-hole.js',async route=>{await art;await route.continue();});
  await p.route('**/locales/en.json',async route=>{await copy;await route.continue();});
  await p.goto(url+'/',{waitUntil:'commit'});
  await p.waitForFunction(()=>document.querySelector('#black-hole-fallback')&&getComputedStyle(document.querySelector('#universe')).position!=='static');
  // Opacity keeps the SVG as the art's accessible name while it is not painted.
  const ringsPainted=()=>p.locator('#black-hole-fallback').evaluate(svg=>getComputedStyle(svg).visibility!=='hidden'&&getComputedStyle(svg).opacity!=='0');
  assert.equal(await ringsPainted(),false,'smooth rings painted while scripts load');
  assert.equal(await p.getByRole('img',{name:'Black hole with a glowing accretion disk'}).count(),1);
  releaseArt();
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  assert.equal(await ringsPainted(),false);
  releaseCopy();
  await p.waitForFunction(()=>document.documentElement.classList.contains('js'));
  assert.deepEqual(pageErrors,[]);
  await context.close();
 });
 test('the hero card keeps its size, position and words when scripts finish loading',async()=>{
  for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
   const context=await browser.newContext({viewport,reducedMotion:'reduce'});context.setDefaultTimeout(5000);
   const p=await context.newPage();const pageErrors=[];p.on('pageerror',e=>pageErrors.push(e.message));
   let release;const held=new Promise(r=>release=r);
   await p.route('**/js/black-hole.js',async route=>{await held;await route.continue();});
   await p.goto(url+'/',{waitUntil:'commit'});
   await p.waitForFunction(()=>document.querySelector('.hero-links')&&getComputedStyle(document.querySelector('#universe')).position!=='static');
   await p.evaluate(()=>document.fonts.ready);
   const card=()=>p.locator('.hero-copy').evaluate(el=>{const box=el.getBoundingClientRect();return {top:Math.round(box.top),height:Math.round(box.height),cta:el.querySelector('.button').innerText};});
   const loading=await card();
   assert.equal(await p.locator('#terminal-command').isVisible(),false,'terminal input usable before its script');
   release();
   await p.waitForFunction(()=>document.documentElement.classList.contains('js'));
   assert.deepEqual(await card(),loading,`hero card moved at ${viewport.width}px`);
   assert.equal(await p.locator('#terminal-command').isVisible(),true);
   assert.deepEqual(pageErrors,[]);
   await context.close();
  }
 });
 test('mobile navigation and hero art stay usable whenever scripts do not run',async()=>{
  const usable=async(p,label)=>{
   assert.equal(await p.locator('#navigation').getByRole('link',{name:'Projects',exact:true}).isVisible(),true,`navigation hidden: ${label}`);
   assert.equal(await p.locator('#black-hole-fallback').evaluate(svg=>getComputedStyle(svg).opacity),'1',`art hidden: ${label}`);
   assert.equal(await p.locator('.terminal-interaction').evaluate(row=>getComputedStyle(row).display),'none',`empty terminal row: ${label}`);
  };
  const disabled=await page({viewport:{width:390,height:844},javaScriptEnabled:false});
  await usable(disabled.p,'JavaScript disabled');
  const blocked=await page({viewport:{width:390,height:844}});
  // Extensions such as NoScript block scripts with a policy while the scripting media feature stays enabled.
  await blocked.p.route(url+'/',async route=>{const response=await route.fetch();await route.fulfill({response,headers:{...response.headers(),'content-security-policy':"script-src 'none'"}});});
  await blocked.p.reload();
  await usable(blocked.p,'scripts blocked by policy');
  const failed=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});failed.setDefaultTimeout(5000);
  const p=await failed.newPage();await p.clock.install();
  await p.route('**/js/black-hole.js',route=>route.abort());
  await p.goto(url+'/');
  await p.clock.runFor(5000);
  await usable(p,'module failed to load');
 });

 test('black-hole rendering is generated in code without loading the reference bitmap',async()=>{
  const {p,context}=await page();const requests=[];
  p.on('request',request=>requests.push(request.url()));await p.reload();
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  assert.equal(await p.locator('#universe').getAttribute('data-procedural'),'true');
  assert.equal(requests.some(url=>url.includes('black-hole-pixel.png')),false);
  assert.equal(await p.locator('#universe img').count(),0);
  await context.close();
 });

 test('the complete animated disk keeps a transparent margin at every viewport size',async()=>{
  const {p,context}=await page();
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  for(const width of [320,390,768,1280,1440,1920]){
   await p.setViewportSize({width,height:1000});
   const bounds=await p.locator('#universe').boundingBox();
   assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1,`art exceeds viewport at ${width}`);
  }
  const edgeInk=await p.locator('#space-canvas').evaluate(canvas=>{
   let pixels;const gl=canvas.getContext('webgl');
   if(gl){pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);}
   else pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let count=0;
   for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    if(x<5||y<5||x>=canvas.width-5||y>=canvas.height-5){if(pixels[(y*canvas.width+x)*4+3]>0)count++;}
   }
   return count;
  });
  assert.equal(edgeInk,0,'the outer disk must end before all four canvas edges');
  await context.close();
 });

 // Compares the painted page with and without the jet layer, measured around the black-hole centre.
 async function jetFootprint(p){
  const shot=async()=>(await p.screenshot()).toString('base64');
  const jets=p.locator('#universe .light-jet');
  const withJet=await shot();
  await jets.evaluateAll(elements=>elements.forEach(element=>{element.style.visibility='hidden';}));
  const withoutJet=await shot();
  await jets.evaluateAll(elements=>elements.forEach(element=>{element.style.visibility='';}));
  return p.evaluate(async([a,b])=>{
   const read=async source=>{const image=new Image();image.src='data:image/png;base64,'+source;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const context=canvas.getContext('2d');context.drawImage(image,0,0);return context.getImageData(0,0,canvas.width,canvas.height);};
   const [on,off]=await Promise.all([read(a),read(b)]);
   const art=document.querySelector('#universe').getBoundingClientRect(),card=document.querySelector('.hero-copy').getBoundingClientRect(),header=document.querySelector('.site-header').getBoundingClientRect();
   const cx=art.x+art.width/2,cy=art.y+art.height/2,result={edge:0,shadow:0,core:0,card:0,header:0,peak:0,upper:0,lower:0,lowerPeak:0};
   for(let y=0;y<on.height;y++)for(let x=0;x<on.width;x++){
    const i=(y*on.width+x)*4,d=Math.max(Math.abs(on.data[i]-off.data[i]),Math.abs(on.data[i+1]-off.data[i+1]),Math.abs(on.data[i+2]-off.data[i+2]));
    if(!d)continue;
    const r=Math.hypot(x-cx,y-cy)/art.width;
    result.peak=Math.max(result.peak,d);
    if(x<2||y<2||x>=on.width-2||y>=on.height-2)result.edge=Math.max(result.edge,d);
    if(r<.015)result.shadow=Math.max(result.shadow,d);else if(r<.08)result.core=Math.max(result.core,d);
    // Inside the disk: total jet light above and below the hole.
    if(r>=.015&&r<.15){if(y<cy)result.upper+=d;else{result.lower+=d;result.lowerPeak=Math.max(result.lowerPeak,d);}}
    if(x>=card.left&&x<card.right&&y>=card.top&&y<card.bottom)result.card=Math.max(result.card,d);
    if(x>=header.left&&x<header.right&&y>=header.top&&y<header.bottom)result.header=Math.max(result.header,d);
   }
   return result;
  },[withJet,withoutJet]);
 }
 test('art canvases composite identically in every browser: premultiplied, with no colour outside alpha',async()=>{
  const {p,context}=await page();
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  const canvases=await p.$$eval('#space-canvas, #universe .light-jet',elements=>elements.map(canvas=>{
   const gl=canvas.getContext('webgl');
   const pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   let leaks=0;for(let i=0;i<pixels.length;i+=4)if(Math.max(pixels[i],pixels[i+1],pixels[i+2])>pixels[i+3])leaks++;
   return {name:canvas.id||canvas.className,premultiplied:gl.getContextAttributes().premultipliedAlpha,leaks};
  }));
  assert.equal(canvases.length,3);
  // Safari composites unpremultiplied WebGL output as premultiplied: transparent pixels then paint a box and the jet turns flat.
  for(const canvas of canvases){
   assert.equal(canvas.premultiplied,true,`${canvas.name} context must be premultiplied`);
   assert.equal(canvas.leaks,0,`${canvas.name} has colour outside its alpha`);
  }
  await context.close();
 });
 test('a light jet reaches the middle of the black hole behind the copy and runs off the viewport',async()=>{
  for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
   const {p,context}=await page({viewport});
   await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
   assert.equal(await p.locator('#universe .light-jet[aria-hidden="true"]').count(),2,'one layer per cone');
   const jet=await jetFootprint(p);
   assert.ok(jet.edge>0,`jet must leave the viewport at ${viewport.width}px`);
   assert.ok(jet.core>24,`jet must reach the hole across the disk at ${viewport.width}px (${jet.core})`);
   assert.ok(jet.shadow>24,`the upper cone must reach the middle of the hole at ${viewport.width}px (${jet.shadow})`);
   assert.ok(jet.card<=jet.peak/4,`jet must pass behind the hero copy at ${viewport.width}px (${jet.card}/${jet.peak})`);
   // On desktop the upper cone crosses the navigation bar at the top of the page, under its links.
   // The lower cone passes behind the disk, glimpsed only through the halo's translucent gaps.
   assert.ok(jet.lower<jet.upper/2,`lower cone must pass behind the disk at ${viewport.width}px (${jet.lower}/${jet.upper})`);
   assert.ok(jet.lowerPeak>24,`lower cone must show through the halo's gaps at ${viewport.width}px (${jet.lowerPeak})`);
   if(viewport.width>760)assert.ok(jet.header>24,`jet must cross the navbar at the top of the page (${jet.header})`);
   // Phones never show the jet in the navbar, and Safari can keep painting a stale transparent header while scrolling.
   else assert.ok(await p.locator('.site-header').evaluate(header=>Number((getComputedStyle(header).backgroundColor.match(/[\d.]+/g)||[])[3]??1))>=.9,'mobile header stays solid');
   const still=await canvasPixels(p.locator('.light-jet'));await p.waitForTimeout(400);
   assert.equal(await canvasPixels(p.locator('.light-jet')),still,'reduced motion keeps the jet still');
   await context.close();
  }
  const moving=await page({reducedMotion:'no-preference'});
  await moving.p.waitForFunction(()=>document.querySelector('#universe').dataset.motion==='running');
  const first=await canvasPixels(moving.p.locator('.light-jet'));await moving.p.waitForTimeout(600);
  assert.notEqual(await canvasPixels(moving.p.locator('.light-jet')),first,'jet flows when motion is allowed');
  await moving.context.close();
 });

 test('matter visibly falls into the hole and the jets carry light away from it',async()=>{
  // A controlled clock makes every frame, and so every measurement, repeatable.
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install();await p.goto(url);await p.clock.runFor(3000);
  // Paused, time moves only when the test steps it; reading pixels cannot advance it.
  await p.clock.pauseAt(await p.evaluate(()=>Date.now()+1000));
  assert.equal(await p.evaluate(()=>document.querySelector('#universe').dataset.motion),'running');
  const profiles=()=>p.evaluate(()=>{
   const read=canvas=>{const gl=canvas.getContext('webgl'),pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);return pixels;};
   const at=(canvas,pixels,x,y)=>{const i=(Math.round(y)*canvas.width+Math.round(x))*4;return pixels[i]+pixels[i+1]+pixels[i+2]+pixels[i+3];};
   const highPass=values=>values.map((v,i)=>{let sum=0,n=0;for(let k=-5;k<=5;k++)if(i+k>=0&&i+k<values.length){sum+=values[i+k];n++;}return v-sum/n;});
   // Band-pass for the disk: keeps the spiral arms and drops the fine grain, whose differential shear reads as outward travel.
   const smooth=(values,w)=>values.map((v,i)=>{let sum=0,n=0;for(let k=-w;k<=w;k++)if(i+k>=0&&i+k<values.length){sum+=values[i+k];n++;}return sum/n;});
   const arms=values=>{const fine=smooth(values,6),coarse=smooth(values,40);return fine.map((v,i)=>v-coarse[i]);};
   // Disk rays run from the outer halo toward the hole, at 24 angles around it.
   const disk=document.querySelector('#space-canvas'),diskPixels=read(disk),rays=[];
   for(let n=0;n<24;n++){const a=n/24*Math.PI*2,values=[];for(let k=0;k<240;k++){const r=.6-k*.002,x=r*Math.cos(a),y=.51*r*Math.sin(a);values.push(at(disk,diskPixels,(Math.cos(.43)*x-Math.sin(.43)*y)/1.625*disk.width+disk.width/2,(Math.sin(.43)*x+Math.cos(.43)*y)/1.125*disk.height+disk.height/2));}rays.push(arms(values));}
   // Jet axes run from the hole, the brighter half of each cone, outward.
   const jets=[...document.querySelectorAll('#universe .light-jet')].map(canvas=>{const pixels=read(canvas),values=[];for(let x=0;x<canvas.width;x++){let sum=0;for(let y=-8;y<=8;y++)sum+=at(canvas,pixels,x,canvas.height/2+y);values.push(sum);}
    const half=values.length/2,sum=list=>list.reduce((a,b)=>a+b,0);
    if(sum(values.slice(half))>sum(values.slice(0,half)))values.reverse();return highPass(values);});
   return {rays,jets};
  });
  // Static content correlates symmetrically around zero lag and cancels; positive balance means travel toward the profile's end.
  const travel=(a,b)=>{let balance=0;for(let l=-20;l<=20;l++){let total=0;for(let i=0;i<a.length;i++)if(i+l>=0&&i+l<a.length)total+=a[i]*b[i+l];balance+=Math.sign(l)*total;}return balance;};
  let inflow=0;const outflow=[0,0];
  for(let step=0;step<4;step++){
   const before=await profiles();await p.clock.runFor(100);const after=await profiles();
   before.rays.forEach((ray,i)=>{inflow+=travel(ray,after.rays[i]);});
   before.jets.forEach((jet,i)=>{outflow[i]+=travel(jet,after.jets[i]);});
  }
  assert.ok(inflow>0,`disk matter must drift toward the hole (${inflow})`);
  for(const shift of outflow)assert.ok(shift>0,`jet plasma must stream away from the hole (${shift})`);
  await context.close();
 });

 test('research visibly establishes scientific foundations and the Happiness Director role',async()=>{
  const {p,context}=await page();
  await p.locator('header').getByRole('link',{name:'Research',exact:true}).click();
  assert.equal(new URL(p.url()).hash,'#research');
  const text=await p.locator('#research').innerText();
  assert.match(text,/scientific and statistical foundations/i);
  assert.match(text,/second Happiness Management Department in Chile/);
  assert.match(text,/Happiness Director/);
  assert.match(text,/174/);assert.match(text,/Mann.?Whitney/);
  assert.equal(await p.locator('#research a[href*="repositorio.udec.cl"]').count(),1);
  assert.equal(/\bthesis\b/i.test(text),false);
  await context.close();
 });
 test('research command and Spanish content describe the applied study explicitly',async()=>{
  const {p,context}=await page();await p.goto(url+'/es/');
  const input=p.getByRole('textbox',{name:'Comando de terminal'});
  await input.fill('research');await input.press('Enter');
  assert.equal(new URL(p.url()).hash,'#research');
  const text=await p.locator('#research').innerText();
  assert.match(text,/bases científicas y estadísticas/);
  assert.match(text,/segunda Gerencia de Felicidad de Chile/);
  assert.match(text,/Director de Felicidad/);
  assert.match(text,/-0,512/);assert.match(text,/-0,251/);
  assert.equal(/(^|[^\p{L}])tesis([^\p{L}]|$)/iu.test(text),false);
  await context.close();
 });
 test('research and its public PDF source remain accessible without JavaScript',async()=>{
  const {p,context}=await page({javaScriptEnabled:false});
  assert.equal(await p.locator('#research').isVisible(),true);
  assert.equal(await p.locator('#research a[href*="repositorio.udec.cl"]').getAttribute('href'),'https://repositorio.udec.cl/server/api/core/bitstreams/44fc5fab-5b09-49b1-b5a6-4e13c93eaa0d/content');
  await context.close();
 });

 test('SEM is explicitly highlighted as the research statistical foundation',async()=>{
  const {p,context}=await page();
  assert.equal(await p.locator('#research').getByRole('heading',{name:'Structural equation modeling · SEM',exact:true}).count(),1);
  await p.goto(url+'/es/');await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.equal(await p.locator('#research').getByRole('heading',{name:'Modelos de ecuaciones estructurales · SEM',exact:true}).count(),1);
  await context.close();
 });

 test('research prioritizes all five PERMA SEM models and identifies failed global fit',async()=>{
  const {p,context}=await page();
  const section=p.locator('#research');
  const text=await section.innerText();
  assert.match(text,/global PERMA model/i);
  assert.match(text,/did not achieve acceptable fit/i);
  for(const value of ['-0.512','-0.481','-0.251','-0.508','-0.361'])assert.ok(text.includes(value),value);
  for(const construct of ['Positive emotions','Engagement','Positive relationships','Meaning','Accomplishment'])assert.ok(text.includes(construct),construct);
  assert.match(text,/RMSEA/);assert.match(text,/0.146/);
  assert.equal(text.includes('7.46'),false);
  assert.equal(await section.locator('tbody tr').count(),5);
  await context.close();
 });

 test('GitHub Pages account root loads its assets and changes languages without URL parameters',async()=>{
  const {p,context}=await page();const requests=[];p.on('request',request=>requests.push(request.url()));
  await p.goto(url+'/');
  await p.waitForFunction(()=>document.querySelector('#universe').dataset.artReady==='true');
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.equal(new URL(p.url()).pathname,'/');assert.equal(new URL(p.url()).search,'');
  for(const request of requests.filter(path=>/\/(js|css|locales|assets)\//.test(path)))assert.equal(new URL(request).pathname.startsWith('/diorrego/'),false,request);
  assert.equal(await p.locator('#research').getByRole('heading',{name:'Modelos de ecuaciones estructurales · SEM',exact:true}).count(),1);
  await context.close();
 });

 test('SEO metadata includes canonical URLs and English-first raw JPG social previews',async()=>{
  const {p,context}=await page();
  const enImage='https://diorrego.github.io/assets/og/og-en.jpg';
  assert.equal(await p.locator('link[rel="canonical"]').getAttribute('href'),'https://diorrego.github.io/');
  assert.equal(await p.locator('meta[property="og:image"]').getAttribute('content'),enImage);
  assert.equal(await p.locator('meta[name="twitter:card"]').getAttribute('content'),'summary_large_image');
  assert.equal(await p.locator('meta[name="twitter:image"]').getAttribute('content'),enImage);
  await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.equal(await p.locator('meta[property="og:image"]').getAttribute('content'),'https://diorrego.github.io/assets/og/og-es.jpg');
  assert.equal(await p.locator('meta[property="og:locale"]').getAttribute('content'),'es_CL');
  for(const language of ['en','es']){
   const bytes=await readFile(`assets/og/og-${language}.jpg`);assert.equal(bytes[0],0xff);assert.equal(bytes[1],0xd8);
  }
  await context.close();
 });
 test('website text and metadata contain no em dash in either language',async()=>{
  const html=await readFile('index.html','utf8');
  const forbidden=String.fromCharCode(0x2014);
  assert.equal(html.includes(forbidden),false);
  for(const language of ['en','es']){
   const data=await readFile(`locales/${language}.json`,'utf8');assert.equal(data.includes(forbidden),false);
  }
  const {p,context}=await page();
  for(const language of ['en','es']){
   if(language==='es'){await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();await p.waitForFunction(()=>document.documentElement.lang==='es');}
   const content=await p.evaluate(()=>document.body.innerText+' '+document.title+' '+[...document.querySelectorAll('meta')].map(node=>node.content).join(' '));
   assert.equal(content.includes(forbidden),false);
  }
  await context.close();
 });

 test('mobile menu overlays the page without shifting the hero and aligns its trigger right',async()=>{
  const {p,context}=await page({viewport:{width:496,height:844}});await p.evaluate(()=>document.fonts.ready);
  const trigger=p.getByRole('button',{name:'Open menu'});
  const before=await p.locator('.hero').boundingBox();const buttonBounds=await trigger.boundingBox();
  assert.ok(buttonBounds.x+buttonBounds.width>460,'menu trigger belongs on the right');
  await trigger.click();
  assert.equal(await p.locator('#navigation').evaluate(node=>getComputedStyle(node).position),'fixed');
  const after=await p.locator('.hero').boundingBox();assert.equal(after.y,before.y);
  await p.keyboard.press('Escape');assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  await context.close();
 });

 test('LLM overview is public at the site root and discoverable through the footer',async()=>{
  const {p,context}=await page();
  assert.equal(await p.locator('footer a[href="llms.txt"]').count(),1);
  assert.equal(await p.locator('link[rel="describedby"][href="llms.txt"]').count(),1);
  for(const prefix of ['']){
   const response=await p.request.get(url+prefix+'/llms.txt');
   assert.equal(response.status(),200);
   assert.match(response.headers()['content-type'],/text\/plain/);
   const overview=await response.text();
   assert.match(overview,/^# Diego Orrego\n/);
   assert.match(overview,/\n> /);
   assert.match(overview,/## Profile/);
   assert.match(overview,/\[.*\]\(https:\/\/diorrego.github.io\/profile.md\)/);
   assert.match(overview,/repositorio.udec.cl/);
   assert.equal(overview.includes(String.fromCharCode(0x2014)),false);
   const profile=await p.request.get(url+prefix+'/profile.md');
   assert.equal(profile.status(),200);
   assert.match(await profile.text(),/0.146/);
  }
  await p.locator('footer a[href="llms.txt"]').click();
  assert.equal(new URL(p.url()).pathname,'/llms.txt');
  assert.equal(new URL(p.url()).search,'');
  await context.close();
 });

 test('sitemap is public at the root and lists only the canonical page without parameters',async()=>{
  const {p,context}=await page();
  for(const prefix of ['']){
   const response=await p.request.get(url+prefix+'/sitemap.xml');
   assert.equal(response.status(),200);
   assert.match(response.headers()['content-type'],/xml/);
   const xml=await response.text();
   const parsed=await p.evaluate(source=>{
    const document=new DOMParser().parseFromString(source,'application/xml');
    return {error:!!document.querySelector('parsererror'),namespace:document.documentElement.namespaceURI,locations:[...document.querySelectorAll('loc')].map(node=>node.textContent)};
   },xml);
   assert.equal(parsed.error,false);
   assert.equal(parsed.namespace,'http://www.sitemaps.org/schemas/sitemap/0.9');
   assert.deepEqual(parsed.locations,['https://diorrego.github.io/']);
  }
  await context.close();
 });

 test('OnPuck is a featured product next to woku with its public role, honest evidence and link',async()=>{
  const {p,context}=await page();
  const featured=await p.locator('.featured-projects > [data-project]').evaluateAll(elements=>elements.map(element=>element.id));
  assert.deepEqual(featured.slice(0,2),['woku','onpuck']);
  const onpuck=p.locator('#onpuck');
  assert.equal(await onpuck.getAttribute('data-kind'),'product');
  assert.equal(await onpuck.getByRole('heading',{level:3}).innerText(),'OnPuck');
  assert.match(await onpuck.locator('.project-role').innerText(),/Cofounder & engineer · Since 2026/);
  assert.equal(await onpuck.locator('a[href="https://www.onpuck.com/"]').count(),1);
  await p.getByRole('button',{name:'Products',exact:true}).click();
  assert.equal(await onpuck.isVisible(),true);
  await p.getByRole('button',{name:'Tools',exact:true}).click();
  assert.equal(await onpuck.isVisible(),false);
  await p.getByRole('button',{name:'All',exact:true}).click();
  await onpuck.locator('summary').click();
  const story=await onpuck.innerText();
  assert.match(story,/woku is our lab/);
  assert.match(story,/4 of 5 reruns/);
  assert.match(story,/missed/);
  assert.equal(/customers?\b|testimonial|accuracy of \d/i.test(story),false);
  assert.match(await p.locator('#journey').innerText(),/OnPuck/);
  assert.match(await p.locator('#about').innerText(),/OnPuck/);
  assert.match(await p.locator('meta[name="description"]').getAttribute('content'),/OnPuck/);
  await context.close();
 });

 test('OnPuck is localized in Spanish and readable without JavaScript',async()=>{
  const {p,context}=await page();
  await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  const onpuck=p.locator('#onpuck');
  assert.match(await onpuck.locator('.project-role').innerText(),/Cofundador & ingeniero · Desde 2026/);
  await onpuck.locator('summary').click();
  const story=await onpuck.innerText();
  assert.match(story,/woku es nuestro laboratorio/);
  assert.match(story,/4 de 5/);
  assert.match(await onpuck.locator('a[href="https://www.onpuck.com/"]').innerText(),/Conocer OnPuck/);
  assert.match(await p.locator('#journey').innerText(),/OnPuck/);
  await context.close();
  const noScript=await page({javaScriptEnabled:false});
  assert.equal(await noScript.p.locator('#onpuck').isVisible(),true);
  await noScript.p.locator('#onpuck summary').click();
  assert.match(await noScript.p.locator('#onpuck').innerText(),/woku is our lab/);
  await noScript.context.close();
 });

 test('public Markdown companions list OnPuck with its canonical link',async()=>{
  const {p,context}=await page();
  const overview=await (await p.request.get(url+'/llms.txt')).text();
  assert.match(overview,/- \[OnPuck\]\(https:\/\/www.onpuck.com\/\): .+/);
  const profile=await (await p.request.get(url+'/profile.md')).text();
  assert.match(profile,/\[OnPuck\]\(https:\/\/www.onpuck.com\/\)/);
  assert.match(profile,/2026:.*OnPuck/);
  await context.close();
 });

 test('Telar is a featured open framework directly after OnPuck with its honest status and repository link',async()=>{
  const {p,context}=await page();
  const featured=await p.locator('.featured-projects > [data-project]').evaluateAll(elements=>elements.map(element=>element.id));
  assert.deepEqual(featured.slice(0,3),['woku','onpuck','telar']);
  const telar=p.locator('#telar');
  assert.equal(await telar.getAttribute('data-kind'),'tool');
  assert.equal(await telar.getByRole('heading',{level:3}).innerText(),'Telar');
  assert.match(await telar.locator('.project-role').innerText(),/Creator · Open source · 2026/);
  assert.equal(await telar.locator('a[href="https://github.com/diorrego/telar"]').count(),1);
  await p.getByRole('button',{name:'Tools',exact:true}).click();
  assert.equal(await telar.isVisible(),true);
  await p.getByRole('button',{name:'Products',exact:true}).click();
  assert.equal(await telar.isVisible(),false);
  await p.getByRole('button',{name:'All',exact:true}).click();
  await telar.locator('summary').click();
  const story=await telar.innerText();
  assert.match(story,/models its own rules/);
  assert.match(story,/design phase/);
  assert.match(story,/no code yet/);
  await p.getByRole('button',{name:'Read in Spanish',exact:true}).click();
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.match(await telar.locator('.project-role').innerText(),/Creador · Código abierto · 2026/);
  assert.match(await telar.innerText(),/fase de diseño/);
  assert.match(await telar.locator('a[href="https://github.com/diorrego/telar"]').innerText(),/Explorar Telar/);
  await context.close();
  const noScript=await page({javaScriptEnabled:false});
  assert.equal(await noScript.p.locator('#telar').isVisible(),true);
  await noScript.context.close();
 });

 test('public Markdown companions list Telar with its repository link',async()=>{
  const {p,context}=await page();
  const overview=await (await p.request.get(url+'/llms.txt')).text();
  assert.match(overview,/- \[Telar\]\(https:\/\/github.com\/diorrego\/telar\): .+/);
  const profile=await (await p.request.get(url+'/profile.md')).text();
  assert.match(profile,/\[Telar\]\(https:\/\/github.com\/diorrego\/telar\)/);
  await context.close();
 });
