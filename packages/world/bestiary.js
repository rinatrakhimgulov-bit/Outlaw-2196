import {labEnemy} from './combat-lab.js';
// Fixed encounter data; never scale a monster with the player.
const entry=(id,name,level,description,stats,policy,skin,reward,unlock)=>Object.freeze({id,name,level,description,stats:Object.freeze({...stats,id,items:Object.freeze({...stats.items})}),policy,skin,reward:Object.freeze(reward),unlock:unlock?Object.freeze(unlock):null});
export const BESTIARY=Object.freeze([
 entry('sentinel','Sentinel',1,'Патрульный робот. Универсальная тактика.',labEnemy,'tactical','sentinel',{credits:20,xp:25},null),
 entry('raider','Raider',3,'Быстрый штурмовой дрон. Частые точные атаки.',{hp:115,attack:30,armor:12,hitChance:.92,items:{}},'random','raider',{credits:32,xp:45},{id:'sentinel',wins:3}),
 entry('bulwark','Bulwark',5,'Тяжёлый охранный механизм. Броня и защитные модули.',{hp:165,attack:35,armor:65,hitChance:.76,items:{guard:2}},'tactical','bulwark',{credits:48,xp:75},{id:'raider',wins:3}),
 entry('reaper','Reaper',8,'Ударный автомат. Высокий урон и нейроусилители.',{hp:190,attack:62,armor:40,hitChance:.85,items:{power:2}},'tactical','reaper',{credits:70,xp:120},{id:'bulwark',wins:4}),
 entry('warden','Warden',12,'Командный страж. Ремонт, щиты и усиленные удары.',{hp:300,attack:75,armor:82,hitChance:.87,items:{heal:2,power:1,guard:2}},'tactical','warden',{credits:110,xp:190},{id:'reaper',wins:5})
]);
export function enemyById(id){return BESTIARY.find(e=>e.id===id)??null;}
export function emptyKills(){return Object.fromEntries(BESTIARY.map(e=>[e.id,0]));}
export function enemyUnlocked(p,id){const e=enemyById(id);return !!e&&(!e.unlock||(p.kills[e.unlock.id]??0)>=e.unlock.wins);}
export function unlockText(p,e){return e.unlock?enemyById(e.unlock.id).name+': '+Math.min(p.kills[e.unlock.id]??0,e.unlock.wins)+' / '+e.unlock.wins+' побед':'Доступен с начала игры';}
