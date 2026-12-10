import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label,ms=12000){const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await sleep(80);}throw Error('Timed out: '+label);}
let binary;
for(const p of [process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].filter(Boolean)){try{await access(p);binary=p;break;}catch{}}
if(!binary)throw Error('Chrome/Chromium not installed; set CHROME_BIN');
const profile=await mkdtemp(join(tmpdir(),'outlaw-chrome-'));
const chrome=spawn(binary,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let socket;
try{
 const port=await until(async()=>Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]),'debug port');
 const page=await until(async()=>{const a=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return a.find(x=>x.type==='page');},'page');
 socket=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 let seq=0;const pending=new Map(),errors=[];
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject,timer}=pending.get(m.id);pending.delete(m.id);clearTimeout(timer);m.error?reject(Error(m.error.message)):resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},5000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await call('Runtime.enable');await call('Page.enable');
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await call('Page.navigate',{url:new URL('../preview/combat-lab.html',import.meta.url).href});
 await until(()=>js("!!document.querySelector('#arena svg') && document.querySelector('#status').textContent.includes('Твой ход')"),'scene ready');
 assert.equal(await js("document.querySelector('#hero-label').textContent"),'100 / 100 HP');
 assert.equal(await js("document.documentElement.scrollWidth <= innerWidth"),true);
 await js("document.querySelector('#skin').click()");
 assert.equal(await js("!!document.querySelector('#arena [fill=\"#9a8c68\"]')"),true);
 await js("document.querySelector('[data-dir=up]').click()");
 await until(()=>js("document.querySelectorAll('#log li').length===2 && !document.querySelector('[data-dir=up]').disabled"),'first exchange');
 const xy=await js("(()=>{const b=document.querySelector('#arena').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()");
 await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[xy]});
 await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:xy.x,y:xy.y-40}]});
 await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await until(()=>js("document.querySelectorAll('#log li').length>=3"),'swipe action');
 await js("document.querySelector('#restart').click()");await sleep(1000);
 assert.equal(await js("document.querySelectorAll('#log li').length"),0);
 assert.equal(await js("document.querySelector('#enemy-label').textContent"),'100 / 100 HP');
 assert.equal(await js("document.querySelector('#hero-label').textContent"),'100 / 100 HP');
 assert.deepEqual(errors,[]);
 console.log('Browser smoke: offline SVG, 390px touch viewport, armor swap, attack, enemy response, swipe, reset, no runtime exceptions — PASS');
}finally{socket?.close();chrome.kill();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:3});}
