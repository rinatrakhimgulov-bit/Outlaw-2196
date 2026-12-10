// Independent item rolls inspired by JS-Dungeon entity drop tables and Medieval Quest combat rewards.
// This is an original OUTLAW implementation. No React, inventory mutation or client authority.
import {checkedRoll} from './random-events.js';
export function rollLoot(table,rng){
 if(!Array.isArray(table))throw new TypeError('Invalid loot table');
 const ids=new Set();
 for(const entry of table){
  if(!entry||typeof entry.id!=='string'||!entry.id||ids.has(entry.id)||!['currency','consumable','cosmetic'].includes(entry.kind)||!Number.isFinite(entry.chance)||entry.chance<0||entry.chance>1||!Number.isSafeInteger(entry.quantity)||entry.quantity<1)throw new RangeError('Invalid loot entry');
  if(entry.kind==='cosmetic'&&entry.quantity!==1)throw new RangeError('Cosmetics must be unique per roll');
  ids.add(entry.id);
 }
 const drops=[];
 for(const entry of table){
  if(entry.chance===1||(entry.chance>0&&checkedRoll(rng)<entry.chance))drops.push({id:entry.id,kind:entry.kind,quantity:entry.quantity});
 }
 return drops;
}
