import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,encounterBlockReason,beginEncounter,rest,practice} from '../packages/world/player.js';
const t=1000000;
test('all opponents are available for a healthy fresh hero',()=>{for(const id of ['sentinel','raider','bulwark','reaper','warden']){const p=newProfile(t);assert.equal(encounterBlockReason(p,id,t),'');assert.ok(beginEncounter(p,id,t).ok);}});
test('zero health blocks battle until free emergency recovery',()=>{const p={...newProfile(t),hp:0};assert.match(encounterBlockReason(p,'warden',t),/0 HP/);assert.equal(beginEncounter(p,'warden',t).ok,false);const q=rest(p).profile;assert.equal(encounterBlockReason(q,'warden',t),'');assert.ok(beginEncounter(q,'warden',t).ok);});
test('energy requirement uses fresh elapsed time and respects Overdrive',()=>{const p=newProfile(t);p.activity.energy=4;assert.match(encounterBlockReason(p,'warden',t),/4 \/ 5/);assert.equal(encounterBlockReason(p,'warden',t+180000),'');assert.ok(beginEncounter(p,'warden',t+180000).ok);const q=practice(p,t,()=>0).profile;assert.equal(encounterBlockReason(q,'warden',t),'');assert.equal(beginEncounter(q,'warden',t).profile.activity.energy,4);});
