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

async function openFixture(saved) {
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
  const errors = [];
  let weatherCalls = 0;
  const context = vm.createContext({
    window:win, document:win.document, localStorage:win.localStorage,
    getComputedStyle:win.getComputedStyle.bind(win), FileReader:win.FileReader,
    setTimeout:()=>0, clearTimeout:()=>{}, setInterval:()=>0, clearInterval:()=>{},
    requestAnimationFrame:()=>0, cancelAnimationFrame:()=>{},
    fetch:async()=>{ weatherCalls++; throw new Error('synthetic offline'); },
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
  const handlers=[];
  const add=win.document.addEventListener.bind(win.document);
  win.document.addEventListener=(type,fn,...args)=>{if(type==='DOMContentLoaded')handlers.push(fn);else add(type,fn,...args);};
  vm.runInContext(readFileSync('script.js','utf8'),context);
  return {win, context, handlers, errors, weatherCalls:()=>weatherCalls,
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
    assert(first.weatherCalls() === 1);
    assert.equal(d.getElementById('w-desc').textContent,'Offline');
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
