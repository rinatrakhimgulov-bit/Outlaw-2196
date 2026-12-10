import {VERSION,DIRECTIONS,SIDES,other} from '../contracts/index.js';
import {fighter,damage} from './character.js';
import {advanceCombo} from './combo.js';
import {canUse,useEffect,attackFactor,effectRules} from './effects.js';
export function startBattle({id,hero,enemy,now,turnMs=30000,patterns=[],enemyPolicy='random',rules={}}) {
  if(typeof id!=='string'||!id||!Number.isSafeInteger(now)||!Number.isSafeInteger(turnMs)||turnMs<=0) throw new TypeError('Invalid battle');
  if(!patterns.every(p=>typeof p.id==='string'&&Array.isArray(p.sequence)&&p.sequence.length>=2&&p.sequence.every(d=>DIRECTIONS.includes(d))&&Number.isFinite(p.multiplier)&&p.multiplier>=1)) throw new TypeError('Invalid combo');
  if(!['random','tactical'].includes(enemyPolicy))throw new TypeError('Invalid policy');
  return {version:VERSION,id,enemyPolicy,effectRules:effectRules(rules),turn:1,actor:'hero',lastAt:now,deadline:now+turnMs,turnMs,patterns:structuredClone(patterns),fighters:{hero:fighter(hero),enemy:fighter(enemy)},winner:null};
}
export function applyAction(state,action,now,rng=Math.random) {
  const reject=reason=>({ok:false,reason,state,events:[]});
  if(state.winner) return reject('finished');
  if(!Number.isSafeInteger(now)||now<state.lastAt) return reject('invalid_time');
  if(action?.version!==VERSION||action.battleId!==state.id||action.turn!==state.turn||action.actor!==state.actor||!SIDES.includes(action.actor)) return reject('invalid_command');
  if(!['attack','timeout','food','heal','power','guard'].includes(action.kind)||action.kind==='attack'&&!DIRECTIONS.includes(action.direction)) return reject('invalid_action');
  if(action.kind==='timeout'&&now<state.deadline) return reject('too_early');
  if(action.kind!=='timeout'&&now>=state.deadline) return reject('expired');
  if(!['attack','timeout'].includes(action.kind)&&!canUse(state.fighters[state.actor],action.kind))return reject('unavailable_item');
  const next=structuredClone(state), actor=next.actor, target=other(actor), a=next.fighters[actor], d=next.fighters[target];
  const event={version:VERSION,battleId:state.id,turn:state.turn,actor,target,kind:action.kind,damage:0,combo:null,hit:false};
  if(action.kind==='attack'){
    const roll=rng();
    if(!Number.isFinite(roll)||roll<0||roll>=1) return reject('invalid_rng');
    const factor=attackFactor(a,d,next.effectRules);
    event.direction=action.direction;
    event.hit=roll<a.hitChance;
    if(event.hit){
      const combo=advanceCombo(a.combo,action.direction,next.patterns);
      a.combo=combo.history;
      event.combo=combo.match?.id??null;
      event.damage=Math.min(d.hp,damage(a,d,(combo.match?.multiplier??1)*factor));
      d.hp-=event.damage;
    } else a.combo=[];
  } else if(action.kind==='timeout') a.combo=[];
  else {event.healing=useEffect(a,action.kind,next.effectRules);a.combo=[];}
  event.effects={hero:{power:next.fighters.hero.power,guard:next.fighters.hero.guard,guardLeft:next.fighters.hero.guardLeft},enemy:{power:next.fighters.enemy.power,guard:next.fighters.enemy.guard,guardLeft:next.fighters.enemy.guardLeft}};
  next.lastAt=now;
  if(d.hp===0) next.winner=actor;
  else {next.turn++;next.actor=target;next.deadline=now+next.turnMs;}
  event.hp={hero:next.fighters.hero.hp,enemy:next.fighters.enemy.hp};
  return {ok:true,state:next,events:[event]};
}
