import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {hero,enemy,labHero,labEnemy,patterns} from '../packages/world/combat-lab.js';
import {canUse} from '../packages/core/effects.js';
export function compareBalance(count=10000,seed=2196){
 const cases=[['control',false,'random',false],['tactical_only',false,'tactical',false],['items_attack_only',true,'tactical',false],['items_hero_strategy',true,'tactical',true]];
 return cases.map(([name,items,enemyPolicy,strategy])=>{
 let x=seed>>>0;const rng=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
 let heroWins=0,enemyWins=0,unfinished=0,turns=0,heroUses=0,enemyUses=0;
 for(let i=0;i<count;i++){
 let s=startBattle({id:'balance-'+i,hero:items?labHero:hero,enemy:items?labEnemy:enemy,now:0,patterns,enemyPolicy});let n=0;
 while(!s.winner&&n<200){
 let a;if(s.actor==='enemy')a=chooseEnemyAction(s,rng);
 else {const h=s.fighters.hero,e=s.fighters.enemy;
 let kind='attack';if(strategy){if(h.hp<=40&&e.hp>19&&canUse(h,'heal'))kind='heal';else if(h.hp>70&&e.hp>55&&canUse(h,'power'))kind='power';}
 const d=['up','up','down','center'][Math.floor((s.turn-1)/2)%4];a=command(s.id,s.turn,'hero',kind,d);}
 const r=applyAction(s,a,s.lastAt+1,rng);if(!r.ok)throw Error(r.reason);
 if(!['attack','timeout'].includes(a.kind)){if(a.actor==='hero')heroUses++;else enemyUses++;}
 s=r.state;n++;
 }
 if(s.winner==='hero')heroWins++;else if(s.winner==='enemy')enemyWins++;else unfinished++;turns+=n;
 }
 return {name,count,heroWins,enemyWins,unfinished,meanTurns:turns/count,heroUses,enemyUses};
 });
}
