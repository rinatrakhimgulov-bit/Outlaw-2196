import {CATALOG} from '../economy/catalog.js';
export const PROFILE_KEY='outlaw.profile.v1';
export function newProfile(){return {version:1,name:'Изгой',level:1,credits:100,hp:100,maxHp:100,items:{food:0,heal:0,power:0,guard:0},wins:0,losses:0,sequence:0,active:null};}
export function validProfile(p){
 return p?.version===1&&p.level===1&&p.maxHp===100&&typeof p.name==='string'&&['credits','hp','wins','losses','sequence'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)&&p.hp<=p.maxHp&&Object.keys(CATALOG).every(k=>Number.isSafeInteger(p.items?.[k])&&p.items[k]>=0)&&(p.active===null||(typeof p.active==='string'&&p.active==='local-'+p.sequence));
}
export function loadProfile(store){try{const raw=store.getItem(PROFILE_KEY);if(raw===null)return {profile:newProfile(),warning:''};const p=JSON.parse(raw);if(!validProfile(p))throw Error('invalid save');const interrupted=p.active!==null;return {profile:{...p,active:null},warning:interrupted?'Незавершённый бой закрыт. Потраченные предметы и полученный урон сохранены.':''};}catch{return {profile:newProfile(),warning:'Сохранение недоступно или повреждено. Запущен новый локальный профиль.'};}}
export function saveProfile(store,p){try{store.setItem(PROFILE_KEY,JSON.stringify(p));return true;}catch{return false;}}
const reject=(p,reason)=>({ok:false,profile:p,reason});
const accept=p=>({ok:true,profile:p});
export function buy(p,id){
 if(p.active)return reject(p,'Сначала завершите бой.');
 if(!Object.hasOwn(CATALOG,id))return reject(p,'Неизвестный предмет.');
 const price=CATALOG[id].price;if(p.credits<price)return reject(p,'Недостаточно кредитов.');
 return accept({...p,credits:p.credits-price,items:{...p.items,[id]:p.items[id]+1}});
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
export function syncEncounter(p,s){
 if(p.active!==s.id)return reject(p,'Бой уже закрыт.');
 const f=s.fighters.hero,items={...p.items};
 for(const k of ['heal','power','guard']){if(!Number.isSafeInteger(f.items[k])||f.items[k]<0||f.items[k]>items[k])return reject(p,'Некорректный расход предметов.');items[k]=f.items[k];}
 const result={...p,hp:f.hp,items};
 if(s.winner==='hero')return accept({...result,active:null,wins:p.wins+1,credits:p.credits+20});
 if(s.winner==='enemy')return accept({...result,active:null,losses:p.losses+1});
 return accept(result);
}
