import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {hero,enemy,patterns} from '../packages/world/combat-lab.js';
export function simulate(count=10000,seed=2196){
 let x=seed>>>0;
 const rng=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
 let heroWins=0,enemyWins=0,unfinished=0,turns=0,combos=0,misses=0;
 for(let i=0;i<count;i++){
  let s=startBattle({id:'sim-'+i,hero,enemy,now:0,patterns});
  let steps=0;
  while(!s.winner&&steps<200){
   const a=s.actor==='hero'?command(s.id,s.turn,'hero','attack',['up','up','down','center'][Math.floor((s.turn-1)/2)%4]):chooseEnemyAction(s,rng);
   const r=applyAction(s,a,s.lastAt+1,rng);
   if(!r.ok||r.state.fighters.hero.hp<0||r.state.fighters.enemy.hp<0)throw new Error('Invalid simulation state');
   steps++;s=r.state;combos+=Number(Boolean(r.events[0].combo));misses+=Number(!r.events[0].hit);
  }
  turns+=steps;if(s.winner==='hero')heroWins++;else if(s.winner==='enemy')enemyWins++;else unfinished++;
 }
 return {count,seed,heroWins,enemyWins,unfinished,meanTurns:turns/count,combos,misses};
}
