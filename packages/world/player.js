import {CATALOG} from '../economy/catalog.js';
import {GEAR,equippedStats} from '../economy/gear.js';
import {WIN_XP,levelForXP,baseStats} from '../core/progression.js';
import {BESTIARY,emptyKills,enemyById,enemyUnlocked} from './bestiary.js';
import {newActivity,validActivity,refreshActivity,consumeEnergy,trainingStrike,bonusActive,scaledHP,baseHP,OVERDRIVE_FACTOR,ENERGY_COST} from './activity.js';
import {expeditionDefaults,validExpeditionFields,newExpedition,investigateSite,finishExpeditionFight} from './expedition.js';
// Keep the storage key so the 0.6 profile can be migrated in place.
export const PROFILE_KEY='outlaw.profile.v1';
export function newProfile(now=0){return {version:3,...expeditionDefaults(),activity:newActivity(now),activeBoost:false,kills:emptyKills(),activeEnemy:null,name:'Изгой',level:1,xp:0,credits:100,hp:100,maxHp:100,items:{food:0,heal:0,power:0,guard:0},owned:['basicBlade','lightArmor'],equipment:{weapon:'basicBlade',armor:'lightArmor'},wins:0,losses:0,sequence:0,active:null};}
function commonValid(p){return !!p&&typeof p.name==='string'&&['credits','hp','wins','losses','sequence'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)&&Number.isSafeInteger(p.maxHp)&&p.hp<=p.maxHp&&Object.keys(CATALOG).every(k=>Number.isSafeInteger(p.items?.[k])&&p.items[k]>=0)&&(p.active===null||(typeof p.active==='string'&&p.active==='local-'+p.sequence));}
export function validProfile(p){
 if(!commonValid(p)||!validActivity(p.activity)||!validExpeditionFields(p)||typeof p.activeBoost!=='boolean'||(p.active===null&&p.activeBoost)||p.version!==3||!Number.isSafeInteger(p.xp)||p.xp<0||p.level!==levelForXP(p.xp)||p.maxHp!==baseStats(p.level).hp)return false;
 if(!p.kills||!BESTIARY.every(e=>Number.isSafeInteger(p.kills[e.id])&&p.kills[e.id]>=0)||BESTIARY.reduce((sum,e)=>sum+p.kills[e.id],0)!==p.wins||!(p.active===null?p.activeEnemy===null:enemyUnlocked(p,p.activeEnemy)))return false;
 return Array.isArray(p.owned)&&new Set(p.owned).size===p.owned.length&&p.owned.includes('basicBlade')&&p.owned.includes('lightArmor')&&p.owned.every(id=>Object.hasOwn(GEAR,id)&&GEAR[id].level<=p.level)&&['weapon','armor'].every(slot=>p.owned.includes(p.equipment?.[slot])&&GEAR[p.equipment[slot]].slot===slot);
}
function migrateProfile(p){
 if(p?.version===2)return {...p,version:3,kills:{...emptyKills(),sentinel:p.wins},activeEnemy:p.active===null?null:'sentinel'};
 if(p?.version!==1)return p;
 if(!commonValid(p)||p.level!==1||p.maxHp!==100||!Number.isSafeInteger(p.wins*WIN_XP))throw Error('invalid legacy save');
 const xp=p.wins*WIN_XP,level=levelForXP(xp),maxHp=baseStats(level).hp;
 return {...p,version:3,kills:{...emptyKills(),sentinel:p.wins},activeEnemy:p.active===null?null:'sentinel',xp,level,maxHp,hp:p.hp===0?0:p.hp+maxHp-p.maxHp,owned:['basicBlade','lightArmor'],equipment:{weapon:'basicBlade',armor:'lightArmor'}};
}
export function loadProfile(store,now=Date.now()){try{const raw=store.getItem(PROFILE_KEY);if(raw===null)return {profile:newProfile(now),warning:''};const original=JSON.parse(raw),migrated=migrateProfile(original),activityProfile=migrated&&migrated.activity===undefined?{...migrated,activity:newActivity(now),activeBoost:false}:migrated,p=activityProfile&&activityProfile.expeditionSeq===undefined?{...activityProfile,...expeditionDefaults()}:activityProfile;if(!validProfile(p))throw Error('invalid save');const interrupted=p.active!==null;return {profile:{...p,activity:refreshActivity(p.activity,now),expedition:interrupted?null:p.expedition,active:null,activeEnemy:null,activeBoost:false},warning:[original.version===1?'Профиль обновлён. Опыт начислен за прежние победы.':original.version===2?'Профиль обновлён. Победы над Sentinel сохранены.':'',interrupted?'Незавершённый бой закрыт. Потраченные предметы и полученный урон сохранены.':''].filter(Boolean).join(' ')};}catch{return {profile:newProfile(now),warning:'Сохранение недоступно или повреждено. Запущен новый локальный профиль.'};}}
export function saveProfile(store,p){try{store.setItem(PROFILE_KEY,JSON.stringify(p));return true;}catch{return false;}}
const reject=(p,reason)=>({ok:false,profile:p,reason});
const accept=p=>({ok:true,profile:p});
export function buy(p,id){
 if(p.active)return reject(p,'Сначала завершите бой.');
 if(!Object.hasOwn(CATALOG,id))return reject(p,'Неизвестный предмет.');
 const price=CATALOG[id].price;if(p.credits<price)return reject(p,'Недостаточно кредитов.');
 return accept({...p,credits:p.credits-price,items:{...p.items,[id]:p.items[id]+1}});
}
export function buyGear(p,id){
 if(p.active)return reject(p,'Сначала завершите бой.');
 if(!Object.hasOwn(GEAR,id))return reject(p,'Неизвестное снаряжение.');
 const g=GEAR[id];if(p.owned.includes(id))return reject(p,'Предмет уже куплен.');
 if(p.level<g.level)return reject(p,'Требуется уровень '+g.level+'.');
 if(p.credits<g.price)return reject(p,'Недостаточно кредитов.');
 return accept({...p,credits:p.credits-g.price,owned:[...p.owned,id]});
}
export function equipGear(p,id){
 if(p.active)return reject(p,'Сначала завершите бой.');
 if(!Object.hasOwn(GEAR,id)||!p.owned.includes(id)||p.level<GEAR[id].level)return reject(p,'Предмет недоступен.');
 return accept({...p,equipment:{...p.equipment,[GEAR[id].slot]:id}});
}
export function eat(p){
 if(p.active||p.items.food<1||p.hp>=p.maxHp)return reject(p,'Паёк недоступен или здоровье полное.');
 return accept({...p,hp:Math.min(p.maxHp,p.hp+15),items:{...p.items,food:p.items.food-1}});
}
export function rest(p){return p.active||p.hp!==0?reject(p,'Экстренное восстановление доступно только после поражения.'):accept({...p,hp:p.maxHp});}
export function beginExpedition(p,now=Date.now()){
 if(p.active||p.expedition||p.hp<=0)return reject(p,'Вылазка недоступна.');
 const charge=consumeEnergy(p.activity,now);if(!charge.ok)return reject(p,'Недостаточно энергии.');
 return accept(newExpedition({...p,activity:charge.activity}));
}
export function exploreExpedition(p,id,rng=Math.random){return investigateSite(p,id,rng);}
export function leaveExpedition(p){return p.active||!p.expedition?reject(p,'Сейчас нельзя вернуться.'):accept({...p,expedition:null});}
export function encounterBlockReason(p,enemyId='sentinel',now=Date.now()){
 if(p.active)return 'Сначала завершите текущий бой.';
 if(p.hp<=0)return 'Здоровье 0 HP. Восстановите здоровье перед боем.';
 if(p.expedition&&p.expedition.pending?.enemy!==enemyId)return 'Завершите текущую вылазку.';
 if(!enemyUnlocked(p,enemyId))return 'Неизвестный противник.';
 const a=refreshActivity(p.activity,now);if(!bonusActive(a,now)&&a.energy<ENERGY_COST)return 'Недостаточно энергии: '+a.energy+' / '+ENERGY_COST+'.';
 return '';
}
export function beginEncounter(p,enemyId='sentinel',now=Date.now()){
 const reason=encounterBlockReason(p,enemyId,now);if(reason)return reject(p,reason);
 const charge=consumeEnergy(p.activity,now);if(!charge.ok)return reject(p,'Недостаточно энергии.');
 const sequence=p.sequence+1;return accept({...p,activity:charge.activity,activeBoost:charge.boost,sequence,active:'local-'+sequence,activeEnemy:enemyId});
}
export function currentStats(p,now=Date.now()){
 const stats=equippedStats(p),boost=p.active?p.activeBoost:bonusActive(p.activity,now);
 return {...stats,hp:scaledHP(stats.hp,stats.hp,boost),attack:boost?Math.round(stats.attack*OVERDRIVE_FACTOR):stats.attack};
}
export function currentHP(p,now=Date.now()){return scaledHP(p.hp,p.maxHp,p.active?p.activeBoost:bonusActive(p.activity,now));}
export function practice(p,now,rng=Math.random){if(p.active||p.expedition)return {...reject(p,'Сначала вернитесь в город.'),granted:false};const r=trainingStrike(p.activity,now,rng);return r.ok?{...accept({...p,activity:r.activity}),granted:r.granted}:{...reject(p,'Слишком быстро.'),granted:false};}
export function fighterFromProfile(p){
 return {id:'outlaw',...currentStats(p),items:{food:p.items.food,heal:p.items.heal,power:p.items.power,guard:p.items.guard}};
}
export function syncEncounter(p,s,rng=Math.random){
 if(!p.active||p.active!==s.id)return reject(p,'Бой уже закрыт.');
 const encounter=enemyById(p.activeEnemy);
 if(!encounter||s.fighters.enemy.id!==encounter.id)return reject(p,'Противник не соответствует выбранному бою.');
 const f=s.fighters.hero,items={...p.items};
 if(!Number.isSafeInteger(f.hp)||f.hp<0||f.hp>scaledHP(p.maxHp,p.maxHp,p.activeBoost))return reject(p,'Некорректное здоровье.');
 for(const k of ['food','heal','power','guard']){if(!Number.isSafeInteger(f.items[k])||f.items[k]<0||f.items[k]>items[k])return reject(p,'Некорректный расход предметов.');items[k]=f.items[k];}
 const result={...p,hp:baseHP(f.hp,p.maxHp,p.activeBoost),items};
 if(s.winner==='hero'){
 const xp=p.xp+encounter.reward.xp,level=levelForXP(xp),maxHp=baseStats(level).hp;
 return accept(finishExpeditionFight({...result,active:null,activeEnemy:null,activeBoost:false,kills:{...p.kills,[encounter.id]:p.kills[encounter.id]+1},wins:p.wins+1,credits:p.credits+encounter.reward.credits,xp,level,maxHp,hp:Math.min(maxHp,result.hp+maxHp-p.maxHp)},'hero',rng));
 }
 if(s.winner==='enemy')return accept(finishExpeditionFight({...result,active:null,activeEnemy:null,activeBoost:false,losses:p.losses+1},'enemy',rng));
 return accept(result);
}
