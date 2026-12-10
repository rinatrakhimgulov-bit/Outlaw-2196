import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,buy,beginEncounter,fighterFromProfile,syncEncounter,loadProfile,saveProfile} from '../packages/world/player.js';
import {startBattle,applyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {labEnemy,patterns,labRules} from '../packages/world/combat-lab.js';
function setup(hp=70,food=1){let p={...newProfile(),hp,items:{...newProfile().items,food}};p=beginEncounter(p).profile;const s=startBattle({id:p.active,hero:fighterFromProfile(p),enemy:labEnemy,now:0,patterns,rules:labRules});s.fighters.hero.hp=hp;return {p,s};}
const use=(s,now=1)=>applyAction(s,command(s.id,s.turn,'hero','food'),now,()=>0);
test('food in battle restores 15 HP, consumes item and one turn',()=>{const {p,s}=setup();const r=use(s);assert.ok(r.ok);assert.equal(r.events[0].healing,15);assert.equal(r.state.fighters.hero.hp,85);assert.equal(r.state.actor,'enemy');assert.equal(r.state.fighters.hero.items.food,0);assert.equal(s.fighters.hero.items.food,1);const settled=syncEncounter(p,r.state);assert.ok(settled.ok);assert.equal(settled.profile.items.food,0);assert.equal(settled.profile.hp,85);});
test('food at full health, empty backpack, or expired turn is rejected',()=>{for(const x of [setup(100),setup(70,0)])assert.equal(use(x.s).ok,false);const {s}=setup();assert.equal(use(s,s.deadline).reason,'expired');});
test('food clamps healing and clears combo, consumed count survives reload',()=>{const {p,s}=setup(96);s.fighters.hero.combo=['up','up'];const r=use(s);assert.equal(r.events[0].healing,4);assert.deepEqual(r.state.fighters.hero.combo,[]);const q=syncEncounter(p,r.state).profile;let raw;const store={setItem:(k,v)=>raw=v,getItem:()=>raw};saveProfile(store,q);const loaded=loadProfile(store).profile;assert.equal(loaded.items.food,0);assert.equal(loaded.hp,100);assert.equal(loaded.active,null);});
test('food cannot be created by a battle update',()=>{const {p,s}=setup();s.fighters.hero.items.food=2;assert.equal(syncEncounter(p,s).ok,false);});
