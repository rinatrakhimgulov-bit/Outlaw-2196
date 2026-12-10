import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BESTIARY,enemyById,enemyUnlocked,emptyKills} from '../packages/world/bestiary.js';
import {newProfile,beginEncounter,syncEncounter,loadProfile,validProfile,fighterFromProfile} from '../packages/world/player.js';
import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {patterns,labRules,labEnemy} from '../packages/world/combat-lab.js';
import {SKINS} from '../packages/art/rig.js';
import {nextScreen} from '../apps/web/navigation.js';
function fight(p,id){const r=beginEncounter(p,id);assert.ok(r.ok);const e=enemyById(id),s=startBattle({id:r.profile.active,hero:fighterFromProfile(r.profile),enemy:e.stats,now:0,patterns,enemyPolicy:e.policy,rules:labRules});s.fighters.hero.hp=p.hp;return {p:r.profile,s};}
function win(p,id){const a=fight(p,id);a.s.fighters.enemy.hp=0;a.s.winner='hero';const r=syncEncounter(a.p,a.s);assert.ok(r.ok);return r.profile;}
test('five unique fixed enemies with compatible skins and policies',()=>{assert.equal(new Set(BESTIARY.map(e=>e.id)).size,5);assert.deepEqual(BESTIARY[0].stats,labEnemy);for(const e of BESTIARY){assert.ok(SKINS[e.skin]);assert.ok(['random','tactical'].includes(e.policy));assert.ok(e.reward.xp>0);}});
test('all opponents available at level one with no previous wins',()=>{const p=newProfile();for(const e of BESTIARY){assert.ok(enemyUnlocked(p,e.id));assert.ok(beginEncounter(p,e.id).ok);}assert.equal(beginEncounter(p,'missing').ok,false);});
test('victories recorded independently in any order',()=>{let p=newProfile();for(const e of [...BESTIARY].reverse()){p=win(p,e.id);assert.ok(validProfile(p));}assert.equal(p.wins,5);assert.deepEqual(p.kills,Object.fromEntries(BESTIARY.map(e=>[e.id,1])));});
test('enemy-specific reward once, wrong enemy rejected',()=>{let p=newProfile();for(let i=0;i<3;i++)p=win(p,'sentinel');const a=fight(p,'raider');a.s.winner='hero';a.s.fighters.enemy.hp=0;assert.equal(syncEncounter(a.p,{...a.s,fighters:{...a.s.fighters,enemy:{...a.s.fighters.enemy,id:'warden'}}}).ok,false);const r=syncEncounter(a.p,a.s);assert.equal(r.profile.xp,p.xp+45);assert.equal(r.profile.credits,p.credits+32);assert.equal(r.profile.kills.raider,1);assert.equal(syncEncounter(r.profile,a.s).ok,false);});
test('defeat grants no victory or XP',()=>{const a=fight(newProfile(),'sentinel');a.s.winner='enemy';a.s.fighters.hero.hp=0;const r=syncEncounter(a.p,a.s);assert.deepEqual(r.profile.kills,emptyKills());assert.equal(r.profile.activeEnemy,null);assert.equal(r.profile.xp,0);});
test('v2 migration retains all old wins as Sentinel victories',()=>{const p=newProfile();p.version=2;p.wins=4;p.xp=100;p.level=2;p.hp=77;p.maxHp=108;delete p.kills;delete p.activeEnemy;const r=loadProfile({getItem:()=>JSON.stringify(p)});assert.equal(r.profile.version,3);assert.equal(r.profile.kills.sentinel,4);assert.equal(r.profile.hp,77);assert.ok(enemyUnlocked(r.profile,'raider'));assert.ok(validProfile(r.profile));});
test('enemy actions legal for each configuration',()=>{for(const e of BESTIARY){let s=startBattle({id:e.id,hero:fighterFromProfile(newProfile()),enemy:e.stats,now:0,patterns,enemyPolicy:e.policy,rules:labRules});s=applyAction(s,command(s.id,1,'hero','attack','up'),1,()=>0).state;const a=chooseEnemyAction(s,()=>.1);assert.ok(applyAction(s,a,2,()=>.1).ok);}});
test('bestiary navigation cannot interrupt battle',()=>{assert.equal(nextScreen('hub','bestiary'),'bestiary');assert.equal(nextScreen('bestiary','hub'),'hub');assert.equal(nextScreen('battle','bestiary'),'battle');});
