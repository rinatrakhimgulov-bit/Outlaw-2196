import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {hero,enemy,patterns} from '../packages/world/combat-lab.js';
const make=()=>startBattle({id:'lab',hero:{...hero,hp:1000},enemy:{...enemy,hp:1000},now:0,turnMs:100,patterns});
const cmd=(s,kind='attack',d='up')=>command(s.id,s.turn,s.actor,kind,d);
const hit=()=>0, miss=()=>0.999;
const assert=(x,msg)=>{if(!x)throw new Error(msg);};
export const checks={
  'alternating turns and immutable state':()=>{const s=make(),r=applyAction(s,cmd(s),1,hit);assert(r.ok&&r.state.actor==='enemy'&&r.state.turn===2,'turn');assert(s.fighters.enemy.hp===1000&&r.state.fighters.enemy.hp<1000,'immutability');},
  'reject duplicate and wrong actor':()=>{const s=make(),a=cmd(s),n=applyAction(s,a,1,hit).state;assert(!applyAction(n,a,2,hit).ok,'duplicate');assert(!applyAction(s,{...a,actor:'enemy'},1,hit).ok,'actor');},
  'reject wrong battle, direction and version':()=>{const s=make();for(const extra of [{battleId:'other'},{direction:'invalid'},{version:2}])assert(!applyAction(s,{...cmd(s),...extra},1,hit).ok,'invalid');},
  'deadline and timeout':()=>{const s=make();assert(!applyAction(s,cmd(s,'timeout'),99).ok,'early');assert(!applyAction(s,cmd(s),100,hit).ok,'late');const r=applyAction(s,cmd(s,'timeout'),100);assert(r.ok&&r.state.actor==='enemy'&&r.events[0].damage===0&&r.state.fighters.enemy.hp===1000,'timeout');},
  'miss consumes turn without damage':()=>{const s=make(),r=applyAction(s,cmd(s),1,miss);assert(r.ok&&!r.events[0].hit&&r.events[0].damage===0&&r.state.actor==='enemy','miss');},
  'combo across four separate turns':()=>{let s=make(),last;for(const d of ['up','up','down','center']){last=applyAction(s,cmd(s,'attack',d),s.lastAt+1,hit);s=last.state;s=applyAction(s,cmd(s),s.lastAt+1,miss).state;}assert(last.events[0].combo==='crush'&&last.events[0].damage===38&&s.fighters.hero.combo.length===0,'combo');},
  'miss clears combo history':()=>{let s=make();s=applyAction(s,cmd(s),1,hit).state;s=applyAction(s,cmd(s),2,miss).state;const r=applyAction(s,cmd(s),3,miss);assert(r.state.fighters.hero.combo.length===0,'reset');},
  'fatal hit ends battle and clamps HP':()=>{const s=startBattle({id:'x',hero:{...hero,attack:1000},enemy,now:0});const r=applyAction(s,cmd(s),1,hit);assert(r.state.winner==='hero'&&r.state.fighters.enemy.hp===0&&r.events[0].damage===100,'fatal');assert(!applyAction(r.state,cmd(r.state),2,hit).ok,'finished');},
  'enemy AI selects legal action only on enemy turn':()=>{const s=make();assert(chooseEnemyAction(s,hit)===null,'hero turn');const n=applyAction(s,cmd(s),1,hit).state;assert(chooseEnemyAction(n,miss).direction==='down','enemy direction');},
  'invalid time and RNG rejected':()=>{const s=make();assert(!applyAction(s,cmd(s),-1,hit).ok,'time');assert(!applyAction(s,cmd(s),1,()=>1).ok,'rng');},
  'same inputs reproduce same results':()=>{const s=make(),a=cmd(s);assert(JSON.stringify(applyAction(s,a,1,hit))===JSON.stringify(applyAction(s,a,1,hit)),'replay');}
};
