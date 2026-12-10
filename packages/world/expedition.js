import {selectWorldEvent} from './random-events.js';
import {rollLoot} from './loot.js';
import {CATALOG} from '../economy/catalog.js';
import {enemyById} from './bestiary.js';
// Prototype content only; the engine is independent of names and artwork.
export const COSMETICS=Object.freeze({streetMask:'Маска разведчика',dustCape:'Плащ пустошей',neonBadge:'Неоновая эмблема'});
const lootEntry=(id,kind,chance,quantity)=>Object.freeze({id,kind,chance,quantity});
const cache=Object.freeze([lootEntry('credits','currency',1,12),lootEntry('food','consumable',.5,1),lootEntry('streetMask','cosmetic',.03,1)]);
const battleLoot=Object.freeze([lootEntry('food','consumable',.25,1),lootEntry('dustCape','cosmetic',.02,1),lootEntry('neonBadge','cosmetic',.01,1)]);
const site=(id,name,description,enemy,weights)=>Object.freeze({id,name,description,enemy,events:Object.freeze([{id:'fight',weight:weights[0]},{id:'cache',weight:weights[1]},{id:'quiet',weight:weights[2]}].map(Object.freeze))});
export const GHETTO_SITES=Object.freeze([
 site('alley','Переулок','Заброшенные торговые ряды','sentinel',[45,40,15]),
 site('warehouse','Склад','Остатки припасов и патруль','raider',[55,35,10]),
 site('checkpoint','Блокпост','Тяжёлый охранный механизм','bulwark',[70,20,10])
]);
export function expeditionDefaults(){return {expedition:null,expeditionSeq:0,cosmetics:[]};}
export function validExpeditionFields(p){
 if(!Number.isSafeInteger(p.expeditionSeq)||p.expeditionSeq<0||!Array.isArray(p.cosmetics)||new Set(p.cosmetics).size!==p.cosmetics.length||!p.cosmetics.every(x=>Object.hasOwn(COSMETICS,x)))return false;
 const e=p.expedition;if(e===null)return true;
 if(!e||e.id!=='exp-'+p.expeditionSeq||p.expeditionSeq===0||!Array.isArray(e.visited)||new Set(e.visited).size!==e.visited.length||!e.visited.every(id=>GHETTO_SITES.some(s=>s.id===id))||typeof e.message!=='string')return false;
 return e.pending===null?!p.active:!!GHETTO_SITES.find(s=>s.id===e.pending?.site&&s.enemy===e.pending?.enemy&&e.visited.includes(s.id))&&(!p.active||p.activeEnemy===e.pending.enemy);
}
export function expeditionLoot(p,table,rng){
 const items={...p.items},cosmetics=[...p.cosmetics],received=[];let credits=p.credits;
 for(const d of rollLoot(table,rng)){
  if(d.kind==='currency'&&d.id==='credits'){credits+=d.quantity;received.push('+'+d.quantity+' CR');}
  else if(d.kind==='consumable'&&Object.hasOwn(CATALOG,d.id)){items[d.id]+=d.quantity;received.push(CATALOG[d.id].name+' ×'+d.quantity);}
  else if(d.kind==='cosmetic'&&Object.hasOwn(COSMETICS,d.id)&&!cosmetics.includes(d.id)){cosmetics.push(d.id);received.push(COSMETICS[d.id]);}
 }
 return {profile:{...p,credits,items,cosmetics},received};
}
export function newExpedition(p){const expeditionSeq=p.expeditionSeq+1;return {...p,expeditionSeq,expedition:{id:'exp-'+expeditionSeq,visited:[],pending:null,message:'Выбери участок для разведки.'}};}
export function investigateSite(p,id,rng){
 const e=p.expedition,s=GHETTO_SITES.find(x=>x.id===id);
 if(!e||p.active||e.pending||!s||e.visited.includes(id)||p.hp<=0)return {ok:false,profile:p,reason:'Разведка недоступна.'};
 const event=selectWorldEvent(s.events,{},rng);
 let q={...p,expedition:{...e,visited:[...e.visited,id]}};
 if(event.id==='fight')q.expedition={...q.expedition,pending:{site:id,enemy:s.enemy},message:'Обнаружен противник: '+enemyById(s.enemy).name};
 else if(event.id==='cache'){const r=expeditionLoot(q,cache,rng);q={...r.profile,expedition:{...q.expedition,message:'Тайник: '+r.received.join(', ')}};}
 else q.expedition={...q.expedition,message:'Участок исследован. Ничего не найдено.'};
 return {ok:true,profile:q};
}
export function finishExpeditionFight(p,winner,rng){
 if(!p.expedition?.pending)return p;
 if(winner==='enemy')return {...p,expedition:null};
 const r=expeditionLoot(p,battleLoot,rng);
 return {...r.profile,expedition:{...p.expedition,pending:null,message:'Победа. '+(r.received.length?'Дополнительная добыча: '+r.received.join(', '):'Дополнительной добычи нет.')}};
}
