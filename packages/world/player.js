import {CATALOG} from '../economy/catalog.js';
import {GEAR,equippedStats} from '../economy/gear.js';
import {WIN_XP,levelForXP,baseStats} from '../core/progression.js';
// Keep the storage key so the 0.6 profile can be migrated in place.
export const PROFILE_KEY='outlaw.profile.v1';
export function newProfile(){return {version:2,name:'Изгой',level:1,xp:0,credits:100,hp:100,maxHp:100,items:{food:0,heal:0,power:0,guard:0},owned:['basicBlade','lightArmor'],equipment:{weapon:'basicBlade',armor:'lightArmor'},wins:0,losses:0,sequence:0,active:null};}
function commonValid(p){return !!p&&typeof p.name==='string'&&['credits','hp','wins','losses','sequence'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)&&Number.isSafeInteger(p.maxHp)&&p.hp<=p.maxHp&&Object.keys(CATALOG).every(k=>Number.isSafeInteger(p.items?.[k])&&p.items[k]>=0)&&(p.active===null||(typeof p.active==='string'&&p.active==='local-'+p.sequence));}
export function validProfile(p){
 if(!commonValid(p)||p.version!==2||!Number.isSafeInteger(p.xp)||p.xp<0||p.level!==levelForXP(p.xp)||p.maxHp!==baseStats(p.level).hp)return false;
 return Array.isArray(p.owned)&&new Set(p.owned).size===p.owned.length&&p.owned.includes('basicBlade')&&p.owned.includes('lightArmor')&&p.owned.every(id=>Object.hasOwn(GEAR,id)&&GEAR[id].level<=p.level)&&['weapon','armor'].every(slot=>p.owned.includes(p.equipment?.[slot])&&GEAR[p.equipment[slot]].slot===slot);
}
function migrateProfile(p){
 if(p?.version!==1)return p;
 if(!commonValid(p)||p.level!==1||p.maxHp!==100||!Number.isSafeInteger(p.wins*WIN_XP))throw Error('invalid legacy save');
 const xp=p.wins*WIN_XP,level=levelForXP(xp),maxHp=baseStats(level).hp;
 return {...p,version:2,xp,level,maxHp,hp:p.hp===0?0:p.hp+maxHp-p.maxHp,owned:['basicBlade','lightArmor'],equipment:{weapon:'basicBlade',armor:'lightArmor'}};
}
export function loadProfile(store){try{const raw=store.getItem(PROFILE_KEY);if(raw===null)return {profile:newProfile(),warning:''};const original=JSON.parse(raw),p=migrateProfile(original);if(!validProfile(p))throw Error('invalid save');const interrupted=p.active!==null;return {profile:{...p,active:null},warning:[original.version===1?'Профиль обновлён. Опыт начислен за прежние победы.':'',interrupted?'Незавершённый бой закрыт. Потраченные предметы и полученный урон сохранены.':''].filter(Boolean).join(' ')};}catch{return {profile:newProfile(),warning:'Сохранение недоступно или повреждено. Запущен новый локальный профиль.'};}}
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
export function beginEncounter(p){
 if(p.active||p.hp<=0)return reject(p,'Бой недоступен. Восстановите здоровье в городе.');
 const sequence=p.sequence+1;return accept({...p,sequence,active:'local-'+sequence});
}
export function fighterFromProfile(p){
 return {id:'outlaw',...equippedStats(p),items:{heal:p.items.heal,power:p.items.power,guard:p.items.guard}};
}
export function syncEncounter(p,s){
 if(p.active!==s.id)return reject(p,'Бой уже закрыт.');
 const f=s.fighters.hero,items={...p.items};
 if(!Number.isSafeInteger(f.hp)||f.hp<0||f.hp>p.maxHp)return reject(p,'Некорректное здоровье.');
 for(const k of ['heal','power','guard']){if(!Number.isSafeInteger(f.items[k])||f.items[k]<0||f.items[k]>items[k])return reject(p,'Некорректный расход предметов.');items[k]=f.items[k];}
 const result={...p,hp:f.hp,items};
 if(s.winner==='hero'){
 const xp=p.xp+WIN_XP,level=levelForXP(xp),maxHp=baseStats(level).hp;
 return accept({...result,active:null,wins:p.wins+1,credits:p.credits+20,xp,level,maxHp,hp:Math.min(maxHp,result.hp+maxHp-p.maxHp)});
 }
 if(s.winner==='enemy')return accept({...result,active:null,losses:p.losses+1});
 return accept(result);
}
