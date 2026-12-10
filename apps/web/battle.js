import {startBattle,applyAction,chooseEnemyAction} from '../../packages/core/index.js';
import {command} from '../../packages/contracts/index.js';
import {patterns,labRules} from '../../packages/world/combat-lab.js';
import {swipeDirection} from '../../packages/art/input.js';
import {createScene} from '../../packages/art/scene.js';
import {canUse} from '../../packages/core/effects.js';
import {fighterFromProfile,currentHP} from '../../packages/world/player.js';
import {gearVisuals} from '../../packages/economy/gear.js';
import {enemyById} from '../../packages/world/bestiary.js';
export function createBattleController({onState,onFinish}){
 const el=id=>document.getElementById(id);
 const itemButtons=[...document.querySelectorAll('[data-item]')];
 const itemNames={food:'Сухой паёк +15',heal:'Медгель +30',power:'Урон ×2,5',guard:'Щит −65% ×2'};
 const clock=()=>Math.floor(performance.now());
 const scene=createScene(el('arena'));
 let state=null,enemyTimer,finishTimer,gesture=null,busyUntil=0,bagOpen=false;
 const arena=el('arena');
 function setBag(open){bagOpen=open;gesture=null;el('backpack-panel').hidden=!open;el('battle-stage').hidden=open;el('backpack-open').setAttribute('aria-expanded',String(open));if(state)render();}
 const arrows={up:'↑',center:'→',down:'↓'};
 function canAttack(){return !!state&&!state.winner&&state.actor==='hero'&&clock()<state.deadline&&clock()>=busyUntil;}
 function render(){
 if(!state)return;
 for(const side of ['hero','enemy']){const f=state.fighters[side];el(side+'-hp').max=f.maxHp;el(side+'-hp').value=f.hp;el(side+'-label').textContent=f.hp+' / '+f.maxHp+' HP';}
 el('status').textContent=state.winner?(state.winner==='hero'?'Победа':'Поражение'):(state.actor==='hero'?'Твой ход':'Ход противника')+' · '+Math.max(0,Math.ceil((state.deadline-clock())/1000))+' с';
 el('round').textContent='Ход '+state.turn;
 el('combo').textContent='Комбо: '+(state.fighters.hero.combo.map(d=>arrows[d]).join(' ')||'—');
 if(bagOpen&&(state.winner||state.actor!=='hero'||clock()>=state.deadline)){setBag(false);return;}
 arena.dataset.ready=String(canAttack()&&!bagOpen);
 el('backpack-open').disabled=!canAttack();
 const f=state.fighters.hero;
 for(const b of itemButtons){const k=b.dataset.item;b.textContent=itemNames[k]+' · '+f.items[k];b.disabled=!canAttack()||!canUse(f,k);}
 el('effects').textContent=['hero','enemy'].map(side=>{const x=state.fighters[side];return (side==='hero'?'Герой: ':'Враг: ')+([x.power?'урон ↑':'',x.guard?'щит '+x.guardLeft:''].filter(Boolean).join(', ')||'—');}).join(' | ');
 }
 function apply(a){
 if(!state)return;const r=applyAction(state,a,clock());
 if(!r.ok)return;state=r.state;onState(state);
 const e=r.events[0],li=document.createElement('li');
 li.textContent=(e.actor==='hero'?'Герой':'Противник')+': '+(e.kind==='timeout'?'пропуск':e.kind==='food'?'паёк +'+e.healing:e.kind==='heal'?'лечение +'+e.healing:e.kind==='power'?'усиление':e.kind==='guard'?'щит':!e.hit?'промах':(e.combo?'КОМБО · ':'')+e.damage+' урона');
 el('log').prepend(li);
 if(e.kind!=='timeout'){scene.play(e);busyUntil=clock()+scene.duration;}
 render();schedule();
 if(state.winner){const completed=state;finishTimer=setTimeout(()=>{if(state===completed){state=null;onFinish(completed);}},Math.max(0,busyUntil-clock())+100);}
 }
 function schedule(){clearTimeout(enemyTimer);if(!state||state.winner||state.actor!=='enemy')return;const id=state.id,turn=state.turn;enemyTimer=setTimeout(()=>{if(!state||state.id!==id||state.turn!==turn||state.actor!=='enemy'||state.winner)return;if(clock()>=state.deadline)apply(command(id,turn,'enemy','timeout'));else apply(chooseEnemyAction(state));},Math.max(650,busyUntil-clock()+80));}
 function attack(dir){if(canAttack()&&!bagOpen)apply(command(state.id,state.turn,'hero','attack',dir));}
 function start(profile){clearTimeout(enemyTimer);clearTimeout(finishTimer);gesture=null;busyUntil=0;state=null;setBag(false);scene.reset();const look=gearVisuals(profile);scene.equip('hero',look.armor,look.weapon);const foe=enemyById(profile.activeEnemy);if(!foe)throw Error('Missing enemy');scene.equip('enemy',foe.skin);el('enemy-name').textContent=foe.name.toUpperCase();el('enemy-level').textContent='Ур. '+foe.level;state=startBattle({id:profile.active,hero:fighterFromProfile(profile),enemy:foe.stats,now:clock(),patterns,enemyPolicy:foe.policy,rules:labRules});state.fighters.hero.hp=currentHP(profile);el('log').replaceChildren();render();}
 for(const b of itemButtons)b.addEventListener('click',()=>{if(bagOpen&&canAttack()&&canUse(state.fighters.hero,b.dataset.item)){setBag(false);apply(command(state.id,state.turn,'hero',b.dataset.item));}});
 el('backpack-open').addEventListener('click',()=>{if(canAttack())setBag(true);});
 el('backpack-close').addEventListener('click',()=>setBag(false));
 arena.addEventListener('pointerdown',e=>{if(!e.isPrimary||bagOpen||!canAttack())return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,battle:state.id,turn:state.turn};arena.setPointerCapture(e.pointerId);});
 arena.addEventListener('pointercancel',()=>gesture=null);
 arena.addEventListener('pointerup',e=>{const g=gesture;gesture=null;if(!state||!g||g.id!==e.pointerId||g.battle!==state.id||g.turn!==state.turn)return;const d=swipeDirection(e.clientX-g.x,e.clientY-g.y);if(d)attack(d);});
 setInterval(()=>{if(state&&!state.winner&&clock()>=state.deadline)apply(command(state.id,state.turn,state.actor,'timeout'));render();},100);
 return {start};
}
