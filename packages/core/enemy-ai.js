import {DIRECTIONS,command} from '../contracts/index.js';
import {damage} from './character.js';
import {canUse} from './effects.js';
export function chooseEnemyAction(state,rng=Math.random) {
 if(state.winner||state.actor!=='enemy') return null;
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=1) throw new RangeError('Invalid RNG');
 const cmd=(kind,dir)=>command(state.id,state.turn,'enemy',kind,dir);
 const a=state.fighters.enemy,d=state.fighters.hero;
 if(state.enemyPolicy==='tactical'){
  // Prefer a finishing attempt over spending a turn on a buff.
  if(d.hp>damage(a,d,(a.power?1.5:1)*(d.guard?.6:1))){
   if(a.hp<=a.maxHp*.45&&canUse(a,'heal'))return cmd('heal');
   if(a.hp<=damage(d,a)*(d.power?1.5:1)&&canUse(a,'guard'))return cmd('guard');
   if(a.hp>a.maxHp*.65&&d.hp>d.maxHp*.55&&canUse(a,'power')&&roll<.35)return cmd('power');
  }
  // Choose the next step of an available combo, or start it.
  const p=state.patterns.find(p=>a.combo.length<p.sequence.length&&a.combo.every((v,i)=>v===p.sequence[i]));
  if(p&&roll<.8)return cmd('attack',p.sequence[a.combo.length]);
 }
 return cmd('attack',DIRECTIONS[Math.floor(roll*DIRECTIONS.length)]);
}
