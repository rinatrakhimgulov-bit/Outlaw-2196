import {baseStats} from '../core/progression.js';
// Provisional items: visual IDs are presentation only.
export const GEAR=Object.freeze({
 basicBlade:Object.freeze({name:'Базовый клинок',slot:'weapon',level:1,price:0,attack:0,armor:0,visual:'basic'}),
 lightArmor:Object.freeze({name:'Лёгкая броня',slot:'armor',level:1,price:0,attack:0,armor:0,visual:'outlaw'}),
 pulseBlade:Object.freeze({name:'Импульсный клинок',slot:'weapon',level:2,price:40,attack:9,armor:0,visual:'pulse'}),
 tacticalArmor:Object.freeze({name:'Тактическая броня',slot:'armor',level:2,price:45,attack:0,armor:15,visual:'heavy'}),
 arcBlade:Object.freeze({name:'Дуговой клинок',slot:'weapon',level:5,price:100,attack:24,armor:0,visual:'arc'}),
 aegisArmor:Object.freeze({name:'Броня Эгида',slot:'armor',level:5,price:120,attack:0,armor:38,visual:'aegis'})
});
export function equippedStats(p){
 const base=baseStats(p.level),w=GEAR[p.equipment.weapon],a=GEAR[p.equipment.armor];
 if(!w||!a||w.slot!=='weapon'||a.slot!=='armor')throw Error('Invalid equipment');
 return {...base,attack:base.attack+w.attack+a.attack,armor:base.armor+w.armor+a.armor};
}
export function gearVisuals(p){return {armor:GEAR[p.equipment.armor].visual,weapon:GEAR[p.equipment.weapon].visual};}
