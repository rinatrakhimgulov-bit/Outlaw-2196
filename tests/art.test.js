import {test} from 'node:test';
import assert from 'node:assert/strict';
import {swipeDirection} from '../packages/art/input.js';
import {idlePose,eventMotion,DURATION,CONTACT} from '../packages/art/motion.js';
import {SKINS} from '../packages/art/rig.js';
test('swipes: all directions and tap rejection',()=>{assert.equal(swipeDirection(0,-50),'up');assert.equal(swipeDirection(-50,0),'center');assert.equal(swipeDirection(0,50),'down');assert.equal(swipeDirection(3,4),null);});
const hit={actor:'hero',target:'enemy',kind:'attack',direction:'up',hit:true,damage:12,hp:{hero:100,enemy:88}};
test('pose remains finite for all directions and both actors',()=>{for(const actor of ['hero','enemy'])for(const direction of ['up','center','down'])for(let t=0;t<=DURATION;t+=13){const m=eventMotion({...hit,actor,target:actor==='hero'?'enemy':'hero',direction},t);assert.ok(Object.values(m.actor).every(Number.isFinite));assert.ok(Object.values(m.target).every(Number.isFinite));}});
test('contact is delayed, motion returns to idle',()=>{assert.equal(eventMotion(hit,0).contact,false);assert.equal(eventMotion(hit,DURATION*.6).contact,true);const m=eventMotion(hit,DURATION);assert.ok(m.done);assert.ok(Math.abs(m.actor.x-idlePose('hero').x)<1e-8);});
test('timeout has no contact or flash',()=>{const m=eventMotion({...hit,kind:'timeout'},DURATION*.6);assert.equal(m.contact,false);assert.equal(m.flash,0);});
test('animation does not mutate event',()=>{const before=JSON.stringify(hit);eventMotion(hit,300);assert.equal(JSON.stringify(hit),before);});
test('different sides face each other',()=>{assert.equal(idlePose('hero').facing,1);assert.equal(idlePose('enemy').facing,-1);});
test('equipment test skins have required colors',()=>{for(const skin of Object.values(SKINS))for(const k of ['shell','dark','edge','light','visor','blade'])assert.match(skin[k],/^#[0-9a-f]{6}$/i);});

test('three attack animations have distinct contact poses',()=>{const poses=['up','center','down'].map(direction=>eventMotion({...hit,direction},DURATION*CONTACT).actor);assert.equal(new Set(poses.map(p=>p.frontArm)).size,3);});
test('combo has larger lunge and no recoil before contact',()=>{const a=eventMotion(hit,DURATION*CONTACT),b=eventMotion({...hit,combo:'crush'},DURATION*CONTACT);assert.ok(b.actor.x>a.actor.x);assert.equal(eventMotion(hit,DURATION*.2).target.x,idlePose('enemy').x);});
test('miss dodges away and consumable does not lunge',()=>{const a=eventMotion({...hit,hit:false},DURATION*CONTACT);assert.ok(a.target.x>idlePose('enemy').x);assert.equal(eventMotion({...hit,kind:'heal'},DURATION*.5).actor.x,idlePose('hero').x);});
