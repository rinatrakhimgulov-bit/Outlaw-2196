import {DIRECTIONS,command} from '../contracts/index.js';
import {damage} from './character.js';
import {canUse} from './effects.js';
export function chooseEnemyAction(state,rng=Math.random) {
 if(state.winner||state.actor!=='enemy') return null;
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=1) throw new RangeError('Invalid RNG');
 const cmd=(kind,dir)=>command(state.id,state.turn,'enemy',kind,dir);
 const a=state.fighters.enemy,d=state.fighters.hero,rules=state.effectRules;
 if(state.enemyPolicy==='tactical'){
  // Prefer a finishing attempt over spending a turn on a buff.
  if(d.hp>damage(a,d,(a.power?rules.powerMultiplier:1)*(d.guard?rules.guardMultiplier:1))){
   if(a.hp<=a.maxHp*.45&&canUse(a,'heal'))return cmd('heal');
   if(a.hp<=damage(d,a)*(d.power?rules.powerMultiplier:1)&&canUse(a,'guard'))return cmd('guard');
   if(a.hp>a.maxHp*.65&&d.hp>d.maxHp*.55&&canUse(a,'power')&&roll<.35)return cmd('power');
  }
  // Choose the next step of an available combo, or start it.
  let best=null;
  for(const p of state.patterns)for(let n=0;n<p.sequence.length&&n<=a.combo.length;n++)if(p.sequence.slice(0,n).every((v,i)=>v===a.combo[a.combo.length-n+i])&&(!best||n>best.n))best={p,n};
  if(best&&roll<.8)return cmd('attack',best.p.sequence[best.n]);
 }
 return cmd('attack',DIRECTIONS[Math.floor(roll*DIRECTIONS.length)]);
}
