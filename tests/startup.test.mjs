import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { Window } from 'happy-dom';

const html = readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]);

test('Manifest V3 new-tab entrypoint ships local executable scripts and the exact GSAP bundle', () => {
  const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.chrome_url_overrides.newtab, 'index.html');
  assert(scripts.length > 0);
  for (const src of scripts) {
    assert(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src), `remote script: ${src}`);
    assert(existsSync(resolve(src)), `missing script: ${src}`);
  }
  const path = scripts.find(src => src.includes('gsap'));
  assert(path && scripts.indexOf(path) < scripts.indexOf('script.js'));
  const expected = readFileSync('vendor/README.md','utf8').match(/^[a-f0-9]{64}/m)?.[0];
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), expected);
  assert(!/\bgsap\b/.test(html.replace(/<script[^>]+src="[^"]*gsap[^"]+"[^>]*><\/script>/gi,'')));
});

async function openFixture(saved, options = {}) {
  // The real extension markup and JS, with an isolated synthetic DOM. External
  // images, fonts, stylesheets, scripts and weather I/O are blocked or mocked.
  const win = new Window({
    url: 'https://fixture.invalid',
    settings: { disableJavaScriptFileLoading:true, disableCSSFileLoading:true,
      disableIframePageLoading:true, disableJavaScriptEvaluation:true },
  });
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
    .replace(/<link\b[^>]*>/gi,'').replace(/\bsrc="https?:\/\/[^"]*"/gi,'src=""');
  win.document.write(markup);
  if (saved) win.localStorage.setItem('liquid-homie-settings', saved);
  for (const [key, value] of Object.entries(options.legacy || {})) win.localStorage.setItem(key, value);
  if (options.consent) win.localStorage.setItem('liquid-homie-weather-consent-v1', options.consent);
  const errors = [];
  const requests = [];
  const context = vm.createContext({
    window:win, document:win.document, localStorage:options.storage ? options.storage(win.localStorage) : win.localStorage,
    getComputedStyle:win.getComputedStyle.bind(win), FileReader:win.FileReader,
    setTimeout:()=>0, clearTimeout:()=>{}, setInterval:()=>0, clearInterval:()=>{},
    requestAnimationFrame:()=>0, cancelAnimationFrame:()=>{},
    AbortController, URL, URLSearchParams, browser:options.browser,
    fetch:async(url, init)=>{ requests.push({url:String(url),init}); if(options.fetch) return options.fetch(url,init); throw new Error('synthetic offline'); },
    console:{log(){},warn(){},error(...args){errors.push(args);}},
  });
  // Only load the bundled classic GSAP runtime and actual app. WebGL modules
  // and icon SVG script are outside this DOM-only regression.
  const path=scripts.find(src=>src.includes('gsap') && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src));
  if(path) {
    vm.runInContext(readFileSync(path,'utf8'),context);
    // In a browser window is the global object. VM separates the two.
    context.gsap = context.gsap || win.gsap;
  }
  vm.runInContext(readFileSync('phosphor.js','utf8'),context);
  const handlers=[];
  const add=win.document.addEventListener.bind(win.document);
  win.document.addEventListener=(type,fn,...args)=>{if(type==='DOMContentLoaded')handlers.push(fn);else add(type,fn,...args);};
  vm.runInContext(readFileSync('script.js','utf8'),context);
  return {win, context, handlers, errors, weatherCalls:()=>requests.length, requests,
    async close(){await new Promise(setImmediate); context.gsap?.ticker.sleep(); await win.happyDOM.close();}};
}

test('actual first tab startup and saved settings survive a fresh tab under local-script-only execution', async () => {
  const first = await openFixture();
  let saved;
  try {
    for (const handler of first.handlers) handler();
    await new Promise(setImmediate);
    const d = first.win.document;
    assert.equal(first.context.gsap.version, '3.13.0');
    assert.equal(d.querySelectorAll('.shortcuts-grid .shortcut-item').length, 9);
    assert(d.getElementById('time').textContent.trim());
    assert.equal(first.weatherCalls(),0);
    assert.equal(d.getElementById('w-desc').textContent,'Weather off');
    d.getElementById('open-settings').click();
    assert(d.getElementById('settings-modal').classList.contains('active'));
    d.getElementById('setting-username').value='Synthetic fixture';
    d.getElementById('setting-clock-format').value='12';
    d.getElementById('save-settings').click();
    assert(!d.getElementById('settings-modal').classList.contains('active'));
    saved = first.win.localStorage.getItem('liquid-homie-settings');
    assert.equal(JSON.parse(saved).username,'Synthetic fixture');
    assert.equal(JSON.parse(saved).clockFormat,'12');
  } finally {await first.close();}
  const fresh = await openFixture(saved);
  try {
    for (const handler of fresh.handlers) handler();
    await new Promise(setImmediate);
    const d=fresh.win.document;
    d.getElementById('open-settings').click();
    assert.equal(d.getElementById('setting-username').value,'Synthetic fixture');
    assert.equal(d.getElementById('setting-clock-format').value,'12');
    assert.equal(d.querySelectorAll('.shortcuts-grid .shortcut-item').length,9);
  } finally {await fresh.close();}
});

test('fresh and legacy-default tabs have no remote automatic asset or weather requests', async () => {
  assert(!/<(?:script|img|link)\b[^>]*(?:src|href)="https?:\/\//i.test(html), 'automatic remote asset in markup');
  const legacy=JSON.stringify({avatarMain:'https://api.dicebear.com/7.x/notionists/svg?seed=Homie2',avatarMini:'https://api.dicebear.com/7.x/notionists/svg?seed=Boss'});
  const f=await openFixture(legacy);
  try {
    for(const handler of f.handlers) handler();
    await new Promise(setImmediate);
    assert.equal(f.requests.length,0);
    for(const img of f.win.document.querySelectorAll('img')) assert.equal(new URL(img.src).origin,'https://fixture.invalid');
    const links=[...f.win.document.querySelectorAll('link[rel="stylesheet"]')];
    assert.equal(links.length,3);
    for(const link of links) {
      assert.equal(new URL(link.href).origin,'https://fixture.invalid');
      assert(existsSync(new URL(link.href).pathname.slice(1)));
    }
    for(const path of ['vendor/fonts/fonts.css','vendor/phosphor/regular/style.css','vendor/phosphor/bold/style.css','vendor/phosphor/fill/style.css']) {
      const css=readFileSync(path,'utf8');
      for(const match of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
        const resource=match[1];
        assert(!/^(?:https?:|\/\/)/i.test(resource));
        const file=resolve(path,'..',resource);
        assert(existsSync(file),resource);
        assert.equal(readFileSync(file).subarray(0,4).toString(),'wOF2');
      }
    }
  } finally {await f.close();}
});

const tick = () => new Promise(setImmediate);
const response = body => ({ok:true,json:async()=>body});
const location = {city:'Synthetic City',latitude:12.34,longitude:56.78};
const forecast = {current_weather:{temperature:21.6,weathercode:0}};
const syntheticProvider = async url => String(url).startsWith('https://ipapi.co/') ? response(location) : response(forecast);
const consentKey = 'liquid-homie-weather-consent-v1';

async function start(f) {
  for(const handler of f.handlers) handler();
  await tick();
}
function toggle(f) { f.win.document.getElementById('weather-toggle').click(); }
function display(f,id) { return f.win.document.getElementById(id).textContent; }

test('explicit weather opt-in performs only two documented requests, persists consent, and reset clears location', async()=>{
  const f=await openFixture(null,{fetch:syntheticProvider});
  try {
    await start(f);
    assert.equal(f.requests.length,0);
    const d=f.win.document;
    d.getElementById('open-settings').click();
    d.querySelector('[data-tab="tab-general"]').click();
    assert.match(display(f,'weather-disclosure'),/ipapi\.co.*IP address.*Open-Meteo/);
    toggle(f); await tick();
    assert.equal(f.requests.length,2);
    assert.equal(f.requests[0].url,'https://ipapi.co/json/');
    const url=new URL(f.requests[1].url);
    assert.equal(url.origin,'https://api.open-meteo.com');
    assert.equal(url.searchParams.get('latitude'),'12.34');
    assert.equal(url.searchParams.get('longitude'),'56.78');
    for(const call of f.requests) {
      assert.equal(call.init.credentials,'omit');
      assert.equal(call.init.referrerPolicy,'no-referrer');
      assert.equal(call.init.redirect,'error');
    }
    assert.equal(display(f,'w-loc'),'Synthetic City');
    assert.equal(display(f,'w-temp'),'22');
    assert.equal(display(f,'w-desc'),'Clear sky');
    assert.equal(f.win.localStorage.getItem(consentKey),'granted');
    assert.equal(f.win.localStorage.length,1);
    const next=await openFixture(null,{consent:f.win.localStorage.getItem(consentKey),fetch:syntheticProvider});
    try {await start(next);assert.equal(next.requests.length,2);}
    finally {await next.close();}
    toggle(f); await tick();
    assert.equal(f.win.localStorage.getItem(consentKey),null);
    assert.equal(display(f,'w-loc'),'Location hidden');
    assert.equal(display(f,'w-temp'),'--');
    assert.equal(display(f,'w-desc'),'Weather off');
    assert.equal(f.requests.length,2);
    const fresh=await openFixture(null,{consent:f.win.localStorage.getItem(consentKey)});
    try {await start(fresh);assert.equal(fresh.requests.length,0);}
    finally {await fresh.close();}
  } finally {await f.close();}
});

test('reset during a deferred IP lookup aborts it and prevents stale coordinate disclosure',async()=>{
  let resolveLocation;
  const f=await openFixture(null,{fetch:()=>new Promise(resolve=>{resolveLocation=resolve;})});
  try {
    await start(f);toggle(f);await tick();
    assert.equal(f.requests.length,1);
    toggle(f);await tick();
    assert.equal(f.requests[0].init.signal.aborted,true);
    resolveLocation(response(location));await tick();
    assert.equal(f.requests.length,1);
    assert.equal(display(f,'w-desc'),'Weather off');
    assert.equal(f.win.localStorage.getItem(consentKey),null);
  } finally {await f.close();}
});

test('cross-tab opt-out during a pending location lookup also stops the forecast',async()=>{
  let resolveLocation;
  const f=await openFixture(null,{fetch:()=>new Promise(resolve=>{resolveLocation=resolve;})});
  try {
    await start(f);toggle(f);await tick();
    f.win.localStorage.removeItem(consentKey);
    f.win.dispatchEvent(new f.win.StorageEvent('storage',{key:consentKey,newValue:null}));
    assert.equal(f.requests[0].init.signal.aborted,true);
    resolveLocation(response(location));await tick();
    assert.equal(f.requests.length,1);
    assert.equal(display(f,'w-desc'),'Weather off');
  } finally {await f.close();}
});

test('failed or malformed location fails closed without forwarding coordinates; no saved consent means no request',async()=>{
  for(const fetch of [async()=>({ok:false,json:async()=>location}),async()=>response({...location,latitude:999}),async()=>{throw new Error('offline');}]) {
    const f=await openFixture(null,{fetch});
    try {
      await start(f);toggle(f);await tick();
      assert.equal(f.requests.length,1);
      assert.equal(display(f,'w-desc'),'Weather unavailable');
      assert.equal(display(f,'w-loc'),'Location unavailable');
    } finally {await f.close();}
  }
  const f=await openFixture(null,{consent:'invalid',fetch:syntheticProvider});
  try {await start(f);assert.equal(f.requests.length,0);}
  finally {await f.close();}
});

test('Firefox native data permission denial and revocation prevent weather requests',async()=>{
  let granted=false, onRemoved, requestCount=0;
  const browser={
    runtime:{getBrowserInfo(){}},
    permissions:{
      contains:async()=>granted,
      request:async(permission)=>{
        assert.deepEqual(Array.from(permission.data_collection),['locationInfo','personallyIdentifyingInfo']);
        requestCount++;
        return granted;
      },
      remove:async()=>true,
      onRemoved:{addListener(fn){onRemoved=fn;}}
    }
  };
  const f=await openFixture(null,{browser,fetch:syntheticProvider});
  try {
    await start(f);toggle(f);await tick();
    assert.equal(requestCount,1);
    assert.equal(f.requests.length,0);
    assert.equal(f.win.localStorage.getItem(consentKey),null);
    granted=true;
    toggle(f);await tick();
    assert.equal(f.requests.length,2);
    granted=false;
    onRemoved({data_collection:['locationInfo']});
    assert.equal(f.win.localStorage.getItem(consentKey),null);
    assert.equal(display(f,'w-desc'),'Weather off');
  } finally {await f.close();}
  const denied=await openFixture(null,{consent:'granted',browser,fetch:syntheticProvider});
  try {await start(denied);assert.equal(denied.requests.length,0);assert.equal(denied.win.localStorage.getItem(consentKey),null);}
  finally {await denied.close();}
});

test('if the local explicit consent cannot be saved, weather stays off',async()=>{
  const f=await openFixture(null,{fetch:syntheticProvider,storage:store=>({
    getItem:store.getItem.bind(store),removeItem:store.removeItem.bind(store),
    setItem(key,value){if(key===consentKey)throw new Error('synthetic storage error');store.setItem(key,value);}
  })});
  try {
    await start(f);
    toggle(f);await tick();
    assert.equal(f.requests.length,0);
    assert.equal(display(f,'w-desc'),'Weather off');
  } finally {await f.close();}
});

test('another tab opting in updates the control without an unsolicited request in this already-open tab',async()=>{
  const f=await openFixture(null,{fetch:syntheticProvider});
  try {
    await start(f);
    f.win.localStorage.setItem(consentKey,'granted');
    f.win.dispatchEvent(new f.win.StorageEvent('storage',{key:consentKey,newValue:'granted'}));
    assert.equal(f.requests.length,0);
    assert.equal(display(f,'weather-toggle'),'Disable weather');
    toggle(f);await tick();
    assert.equal(f.win.localStorage.getItem(consentKey),null);
    assert.equal(display(f,'w-desc'),'Weather off');
  } finally {await f.close();}
});

test('failed ordinary settings save preserves the committed profile, reports failure, and supports retry', async()=>{
  const key='liquid-homie-settings';
  const saved=JSON.stringify({username:'Fictional original',clockFormat:'24',stat1Value:20});
  let failWrite=true;
  const f=await openFixture(saved,{storage:store=>({
    getItem:store.getItem.bind(store),removeItem:store.removeItem.bind(store),
    setItem(k,v){if(k===key&&failWrite)throw new Error('synthetic quota exhaustion');store.setItem(k,v);}
  })});
  let committed;
  try {
    await start(f);
    const d=f.win.document;
    const modal=d.getElementById('settings-modal');
    const open=()=>d.getElementById('open-settings').click();
    const save=()=>d.getElementById('save-settings').click();
    const edit=()=>{
      d.getElementById('setting-username').value='Fictional draft';
      d.getElementById('setting-clock-format').value='12';
      d.getElementById('setting-stat1-value').value='73';
    };
    open();edit();
    let threw=false;
    try{save();}catch{threw=true;}
    const feedback=d.getElementById('settings-save-status')?.textContent||'';
    assert.equal(f.win.localStorage.getItem(key),saved);
    assert(modal.classList.contains('active'));
    assert.equal(d.getElementById('setting-username').value,'Fictional draft');
    assert.equal(d.querySelector('.username').textContent,'Fictional original');
    d.getElementById('close-settings').click();open();
    assert.equal(d.getElementById('setting-username').value,'Fictional original','unsaved draft must not become committed after reopen');
    assert.equal(d.getElementById('setting-clock-format').value,'24');
    assert.equal(d.getElementById('setting-stat1-value').value,'20');
    assert.equal(threw,false);
    assert.match(feedback,/could not be saved.*retry/i);
    edit();save();
    assert(modal.classList.contains('active'));
    failWrite=false;save();
    assert(!modal.classList.contains('active'));
    committed=f.win.localStorage.getItem(key);
    assert.equal(JSON.parse(committed).username,'Fictional draft');
    assert.equal(JSON.parse(committed).clockFormat,'12');
    assert.equal(JSON.parse(committed).stat1Value,73);
    assert.equal(d.querySelector('.username').textContent,'Fictional draft');
    assert.equal(f.weatherCalls(),0);
    assert.equal(f.win.localStorage.getItem(consentKey),null);
  }finally{await f.close();}
  const fresh=await openFixture(committed);
  try{
    await start(fresh);
    const d=fresh.win.document;
    d.getElementById('open-settings').click();
    assert.equal(d.getElementById('setting-username').value,'Fictional draft');
    assert.equal(d.getElementById('setting-clock-format').value,'12');
    assert.equal(d.getElementById('setting-stat1-value').value,'73');
    assert.equal(fresh.weatherCalls(),0);
  }finally{await fresh.close();}
});

test('successful new settings remain authoritative if obsolete key cleanup fails',async()=>{
  const key='liquid-homie-settings';
  const saved=JSON.stringify({username:'Fictional original',theme:'theme-liquid',color:'#8b5cf6'});
  const legacy={'liquid-homie-theme':'theme-glassmorphism','liquid-homie-color':'#10b981'};
  const f=await openFixture(saved,{legacy,storage:store=>({
    getItem:store.getItem.bind(store),setItem:store.setItem.bind(store),
    removeItem(k){if(k in legacy)throw new Error('synthetic legacy cleanup failure');store.removeItem(k);}
  })});
  let committed;
  try{
    await start(f);
    const d=f.win.document;
    d.getElementById('open-settings').click();
    d.getElementById('setting-username').value='Fictional new profile';
    d.getElementById('save-settings').click();
    assert(!d.getElementById('settings-modal').classList.contains('active'));
    committed=f.win.localStorage.getItem(key);
    assert.equal(JSON.parse(committed).username,'Fictional new profile');
    assert.equal(JSON.parse(committed).theme,'theme-liquid');
    assert.equal(JSON.parse(committed).color,'#8b5cf6');
    assert(d.body.classList.contains('theme-liquid'));
    assert.equal(f.weatherCalls(),0);
  }finally{await f.close();}
  const reload=await openFixture(committed,{legacy});
  try{
    await start(reload);
    assert(reload.win.document.body.classList.contains('theme-liquid'));
    assert.equal(reload.win.document.documentElement.style.getPropertyValue('--primary-color'),'#8b5cf6');
    assert.equal(reload.weatherCalls(),0);
  }finally{await reload.close();}
  const old=await openFixture(JSON.stringify({username:'Fictional legacy'}),{legacy});
  try{
    await start(old);
    assert(old.win.document.body.classList.contains('theme-glassmorphism'));
    assert.equal(old.win.document.documentElement.style.getPropertyValue('--primary-color'),'#10b981');
    assert.equal(old.weatherCalls(),0);
  }finally{await old.close();}
});
