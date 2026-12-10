import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createScene} from '../packages/art/scene.js';
class Element {
 constructor(tag){this.tag=tag;this.attrs={};this.children=[];this.parent=null;this.textContent='';}
 setAttribute(k,v){this.attrs[k]=String(v);}
 append(e){e.parent=this;this.children.push(e);}
 replaceChildren(){this.children=[];}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this);}
}
test('scene constructs, animates, switches equipment, resets and disposes',()=>{
 const old={document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 let next=0,frames=new Map();
 globalThis.document={createElementNS:(_,tag)=>new Element(tag)};
 globalThis.requestAnimationFrame=fn=>{frames.set(++next,fn);return next;};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 function step(at){const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(at));}
 const host=new Element('host');let scene;
 try{
  scene=createScene(host);step(performance.now());
  assert.equal(host.children.length,1);assert.equal(host.children[0].tag,'svg');
  const walk=e=>[e,...e.children.flatMap(walk)];const nodes=()=>walk(host);
  assert.ok(nodes().length>80);
  scene.equip('hero','heavy');assert.ok(nodes().some(e=>e.attrs.fill==='#9a8c68'));
  const event={actor:'hero',target:'enemy',kind:'attack',direction:'center',hit:true,damage:13,hp:{hero:100,enemy:87}};
  scene.play(event);step(performance.now()+300);assert.ok(nodes().some(e=>e.textContent==='−13'&&Number(e.attrs.opacity)>0));
  step(performance.now()+600);scene.reset();step(performance.now()+700);
  assert.ok(nodes().filter(e=>e.tag==='text'&&Object.hasOwn(e.attrs,'opacity')).every(e=>e.attrs.opacity==='0'));
  scene.dispose();assert.equal(host.children.length,0);assert.equal(frames.size,0);
 }finally{if(scene)scene.dispose();for(const [k,v] of Object.entries(old)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});
