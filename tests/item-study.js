import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {damage} from '../packages/core/character.js';
import {canUse,DEFAULT_EFFECT_RULES} from '../packages/core/effects.js';
import {labHero,labEnemy,patterns,labRules} from '../packages/world/combat-lab.js';
function rngFor(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function nextDir(s){const h=s.fighters[s.actor];let best=null;for(const p of s.patterns)for(let n=0;n<p.sequence.length&&n<=h.combo.length;n++)if(p.sequence.slice(0,n).every((v,i)=>v===h.combo[h.combo.length-n+i])&&(!best||n>best.n))best={p,n};return best?best.p.sequence[best.n]:'up';}
export function itemStudy(seed,count=5000){
 return [['0.3',DEFAULT_EFFECT_RULES],['0.4',labRules]].flatMap(([version,rules])=>['attack','heal','power','guard','mixed'].map(policy=>{
 let wins=0,turns=0,uses=0,unfinished=0;
 for(let i=0;i<count;i++){
 const rng=rngFor((seed+Math.imul(i+1,2654435761))>>>0);
 let s=startBattle({id:'s',hero:labHero,enemy:labEnemy,now:0,patterns,enemyPolicy:'tactical',rules}),n=0;
 while(!s.winner&&n<200){
 let a;const h=s.fighters.hero,e=s.fighters.enemy;
 if(s.actor==='enemy')a=chooseEnemyAction(s,rng);
 else {
 let k='attack';const finish=damage(h,e,(h.power?rules.powerMultiplier:1)*(e.guard?rules.guardMultiplier:1));
 if(e.hp>finish){
 if(['heal','mixed'].includes(policy)&&h.maxHp-h.hp>=30&&h.hp<=50&&canUse(h,'heal'))k='heal';
 else if(['power','mixed'].includes(policy)&&h.hp>65&&e.hp>55&&h.combo.length<2&&canUse(h,'power'))k='power';
 else if(['guard','mixed'].includes(policy)&&h.hp<=45&&e.hp>40&&h.combo.length<2&&canUse(h,'guard'))k='guard';
 }
 a=command(s.id,s.turn,'hero',k,nextDir(s));if(k!=='attack')uses++;
 }
 const r=applyAction(s,a,s.lastAt+1,rng);if(!r.ok)throw Error(r.reason);s=r.state;n++;
 }
 wins+=Number(s.winner==='hero');unfinished+=Number(!s.winner);turns+=n;
 }
 return {version,policy,seed,count,wins,meanTurns:turns/count,uses,unfinished};
 }));
}
