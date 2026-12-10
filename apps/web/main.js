import {startBattle,applyAction,chooseEnemyAction} from '../../packages/core/index.js';
import {command} from '../../packages/contracts/index.js';
import {labHero,labEnemy,patterns,labRules} from '../../packages/world/combat-lab.js';
import {swipeDirection} from '../../packages/art/input.js';
import {createScene} from '../../packages/art/scene.js';
import {canUse} from '../../packages/core/effects.js';
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-dir]')];
const itemButtons=[...document.querySelectorAll('[data-item]')];
const itemNames={heal:'Лечение +30',power:'Урон ×2,5',guard:'Щит −65% ×2'};
const clock=()=>Math.floor(performance.now());
const scene=createScene($('arena'));
let state,enemyTimer,serial=0,gesture=null,busyUntil=0,heavy=false;
const arrows={up:'↑',center:'→',down:'↓'};
function canAttack(){return !state.winner&&state.actor==='hero'&&clock()<state.deadline&&clock()>=busyUntil;}
function render(){
 for(const side of ['hero','enemy']){const f=state.fighters[side];$(side+'-hp').max=f.maxHp;$(side+'-hp').value=f.hp;$(side+'-label').textContent=f.hp+' / '+f.maxHp+' HP';}
 $('status').textContent=state.winner?(state.winner==='hero'?'Победа':'Поражение'):(state.actor==='hero'?'Твой ход':'Ход противника')+' · '+Math.max(0,Math.ceil((state.deadline-clock())/1000))+' с';
 $('round').textContent='Ход '+state.turn;
 $('combo').textContent='Комбо: '+(state.fighters.hero.combo.map(d=>arrows[d]).join(' ')||'—');
 for(const b of buttons)b.disabled=!canAttack();
 const f=state.fighters.hero;
 for(const b of itemButtons){const k=b.dataset.item;b.textContent=itemNames[k]+' · '+f.items[k];b.disabled=!canAttack()||!canUse(f,k);}
 $('effects').textContent=['hero','enemy'].map(side=>{const x=state.fighters[side];return (side==='hero'?'Герой: ':'Враг: ')+([x.power?'урон ↑':'',x.guard?'щит '+x.guardLeft:''].filter(Boolean).join(', ')||'—');}).join(' | ');
}
function apply(a){
 const r=applyAction(state,a,clock());
 if(!r.ok)return;state=r.state;
 const e=r.events[0],li=document.createElement('li');
 li.textContent=(e.actor==='hero'?'Герой':'Противник')+': '+(e.kind==='timeout'?'пропуск':e.kind==='heal'?'лечение +'+e.healing:e.kind==='power'?'усиление':e.kind==='guard'?'щит':!e.hit?'промах':(e.combo?'КОМБО · ':'')+e.damage+' урона');
 $('log').prepend(li);
 if(e.kind!=='timeout'){scene.play(e);busyUntil=clock()+scene.duration;}
 render();schedule();
}
function schedule(){clearTimeout(enemyTimer);if(state.winner||state.actor!=='enemy')return;const id=state.id,turn=state.turn;enemyTimer=setTimeout(()=>{if(state.id!==id||state.turn!==turn||state.actor!=='enemy'||state.winner)return;if(clock()>=state.deadline)apply(command(id,turn,'enemy','timeout'));else apply(chooseEnemyAction(state));},Math.max(650,busyUntil-clock()+80));}
function attack(dir){if(canAttack())apply(command(state.id,state.turn,'hero','attack',dir));}
function restart(){clearTimeout(enemyTimer);gesture=null;busyUntil=0;scene.reset();state=startBattle({id:'local-'+(++serial),hero:labHero,enemy:labEnemy,now:clock(),patterns,enemyPolicy:'tactical',rules:labRules});$('log').replaceChildren();render();}
for(const b of itemButtons)b.addEventListener('click',()=>{if(canAttack())apply(command(state.id,state.turn,'hero',b.dataset.item));});
for(const b of buttons)b.addEventListener('click',()=>attack(b.dataset.dir));
$('restart').addEventListener('click',restart);
$('skin').addEventListener('click',()=>{heavy=!heavy;scene.equip('hero',heavy?'heavy':'outlaw');$('skin').setAttribute('aria-pressed',String(heavy));});
const arena=$('arena');
arena.addEventListener('pointerdown',e=>{if(!e.isPrimary||!canAttack())return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,battle:state.id,turn:state.turn};arena.setPointerCapture(e.pointerId);});
arena.addEventListener('pointercancel',()=>gesture=null);
arena.addEventListener('pointerup',e=>{const g=gesture;gesture=null;if(!g||g.id!==e.pointerId||g.battle!==state.id||g.turn!==state.turn)return;const d=swipeDirection(e.clientX-g.x,e.clientY-g.y);if(d)attack(d);});
restart();setInterval(()=>{if(!state.winner&&clock()>=state.deadline)apply(command(state.id,state.turn,state.actor,'timeout'));render();},100);
