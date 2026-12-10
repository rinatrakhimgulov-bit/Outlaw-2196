import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runCampaign} from './campaign-study.js';
test('continuous campaign preserves wallet, encounter counters and deterministic outcomes',()=>{const options={seed:2196,days:2,minutes:15,food:true,boost:false};const a=runCampaign(options),b=runCampaign(options);assert.deepEqual(a,b);assert.ok(a.battles>0);assert.equal(a.battles,a.wins+a.losses);assert.equal(a.credits,100+a.rewards-a.foodSpent-a.gearSpent);assert.equal(a.energySpent,a.battles*5);assert.equal(a.unfinished,0);});
test('daily training bonus and save reload keep energy accounting consistent',()=>{const a=runCampaign({seed:2196,days:3,minutes:20,boost:true,food:true,smartTraining:true});assert.equal(a.grants,3);assert.ok(a.boostBattles>0);assert.equal(a.energySpent,(a.battles-a.boostBattles)*5);assert.equal(a.credits,100+a.rewards-a.foodSpent-a.gearSpent);assert.equal(a.history.length,3);});
test('no-food strategy still uses actual defeat and recovery rules',()=>{const a=runCampaign({seed:2196,days:2,minutes:30,food:false});assert.equal(a.foodSpent,0);assert.equal(a.foodEaten,0);assert.ok(a.rests<=a.losses);assert.ok(a.xp>0);});
