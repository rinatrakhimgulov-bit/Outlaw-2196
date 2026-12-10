import {CATALOG} from '../../packages/economy/catalog.js';
import {loadProfile,saveProfile,buy,eat,rest,beginEncounter,syncEncounter,buyGear,equipGear} from '../../packages/world/player.js';
import {GEAR,equippedStats,gearVisuals} from '../../packages/economy/gear.js';
import {BESTIARY,enemyById,enemyUnlocked,unlockText} from '../../packages/world/bestiary.js';
import {progressInfo} from '../../packages/core/progression.js';
import {svg,createRig} from '../../packages/art/rig.js';
import {idlePose} from '../../packages/art/motion.js';
import {nextScreen} from './navigation.js';
import {createBattleController} from './battle.js';
const $=id=>document.getElementById(id);
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const loaded=loadProfile(storage);
let profile=loaded.profile,screen='hub',battleStartItems=null,battleStartLevel=1,selectedEnemy='sentinel',battleUnlocked=[],storageWarning=loaded.warning;
const previewSvg=svg('svg',{viewBox:'0 0 240 240',role:'img','aria-label':'Экипированный герой'},$('hero-preview'));
const previewRig=createRig(previewSvg,'outlaw');previewRig.pose({...idlePose('hero'),x:120,y:221});
let previewKey='';
function persist(){if(!saveProfile(storage,profile))storageWarning='Локальное сохранение недоступно. Прогресс может потеряться при закрытии.';const e=$('save-warning');e.hidden=!storageWarning;e.textContent=storageWarning;}
function show(target){const next=nextScreen(screen,target);if(next===screen&&target!==screen)return false;screen=next;for(const e of document.querySelectorAll('[data-screen]'))e.hidden=e.dataset.screen!==screen;renderShell();window.scrollTo(0,0);return true;}
function update(r,messageId){if(!r.ok){if(messageId)$(messageId).textContent=r.reason;return false;}profile=r.profile;persist();renderShell();return true;}
function rowItem(id,mode){const item=CATALOG[id],wrap=document.createElement('div');wrap.className='item-row';const icon=document.createElement('span');icon.className='menu-icon';icon.textContent={food:'▧',heal:'+',power:'ϟ',guard:'⬡'}[id];const desc=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');name.textContent=item.name;detail.textContent=item.description+' · В запасе: '+profile.items[id];desc.append(name,detail);wrap.append(icon,desc);
 if(mode==='shop'||id==='food'){const b=document.createElement('button');b.textContent=mode==='shop'?item.price+' CR':'Съесть';b.dataset[mode==='shop'?'buy':'eat']=id;b.disabled=mode==='shop'?profile.credits<item.price:profile.items.food===0||profile.hp>=profile.maxHp;b.addEventListener('click',()=>{const ok=update(mode==='shop'?buy(profile,id):eat(profile),mode==='shop'?'shop-message':'inventory-message');if(ok)$(mode==='shop'?'shop-message':'inventory-message').textContent=mode==='shop'?'Куплено: '+item.name:'Здоровье восстановлено.';});wrap.append(b);}
 return wrap;
}
function gearRow(id,mode){
 const g=GEAR[id],wrap=document.createElement('div');wrap.className='item-row';
 const icon=document.createElement('span');icon.className='menu-icon';icon.textContent=g.slot==='weapon'?'⚔':'⬡';
 const desc=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');name.textContent=g.name;detail.textContent='Ур. '+g.level+' · '+(g.attack?'Атака +'+g.attack:g.armor?'Броня +'+g.armor:'Базовое снаряжение');desc.append(name,detail);wrap.append(icon,desc);
 const b=document.createElement('button'),owned=profile.owned.includes(id),equipped=profile.equipment[g.slot]===id;
 if(mode==='shop'){b.textContent=owned?'Куплено':profile.level<g.level?'Ур. '+g.level:g.price+' CR';b.dataset.buyGear=id;b.disabled=owned||profile.level<g.level||profile.credits<g.price;}
 else {b.textContent=equipped?'Надето':'Надеть';b.dataset.equip=id;b.disabled=equipped;}
 b.addEventListener('click',()=>{const msg=mode==='shop'?'shop-message':'inventory-message';if(update(mode==='shop'?buyGear(profile,id):equipGear(profile,id),msg))$(msg).textContent=(mode==='shop'?'Куплено: ':'Надето: ')+g.name;});wrap.append(b);return wrap;
}
function foeRow(e,mode){
 const unlocked=enemyUnlocked(profile,e.id),row=document.createElement('div');row.className='foe-row'+(!unlocked?' locked':'')+(mode==='arena'&&selectedEnemy===e.id?' selected':'');
 const icon=document.createElement('span');icon.className='menu-icon enemy-icon';icon.textContent=['⬡','◇','▣','✦','◈'][BESTIARY.indexOf(e)];row.append(icon);
 const desc=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small'),count=document.createElement('span');name.textContent=e.name+' · Ур. '+e.level;detail.textContent=e.description+' HP '+e.stats.hp+' · Атака '+e.stats.attack+' · Броня '+e.stats.armor;count.className='foe-count';count.textContent=unlocked?'Побед: '+profile.kills[e.id]+' · '+e.reward.credits+' CR / '+e.reward.xp+' XP':'Открытие: '+unlockText(profile,e);desc.append(name,detail,count);row.append(desc);
 if(mode==='arena'){const b=document.createElement('button');b.dataset.enemy=e.id;b.textContent=!unlocked?'Закрыт':selectedEnemy===e.id?'Выбран':'Выбрать';b.disabled=!unlocked||selectedEnemy===e.id;b.addEventListener('click',()=>{if(enemyUnlocked(profile,e.id)){selectedEnemy=e.id;renderShell();}});row.append(b);}
 return row;
}
function renderShell(){
 $('balance').textContent=profile.credits+' CR';$('profile-hp').textContent=profile.hp+' / '+profile.maxHp+' HP';
 $('rest').hidden=profile.hp!==0;$('start-battle').disabled=profile.hp<=0||!!profile.active||!enemyUnlocked(profile,selectedEnemy);
 $('selected-enemy').textContent='Противник: '+enemyById(selectedEnemy).name;
 if(screen==='arena')$('arena-list').replaceChildren(...BESTIARY.map(e=>foeRow(e,'arena')));
 if(screen==='bestiary')$('bestiary-list').replaceChildren(...BESTIARY.map(e=>foeRow(e,'bestiary')));
 $('arena-hint').textContent=profile.hp<=0?'Вернитесь в убежище для восстановления.':'Медгель: '+profile.items.heal+' · Усилители: '+profile.items.power+' · Щиты: '+profile.items.guard;
 const pr=progressInfo(profile.xp),stats=equippedStats(profile);
 $('profile-level').textContent='Уровень '+profile.level;
 $('hero-level').textContent=profile.name+' · уровень '+profile.level;
 $('xp-label').textContent=pr.max?'Максимальный тестовый уровень · '+profile.xp+' XP':'Опыт '+pr.current+' / '+pr.required+' XP (всего '+profile.xp+')';
 $('xp-bar').max=pr.max?1:pr.required;$('xp-bar').value=pr.max?1:pr.current;
 $('weapon-label').textContent='Оружие: '+GEAR[profile.equipment.weapon].name;
 $('armor-label').textContent='Броня: '+GEAR[profile.equipment.armor].name;
 $('combat-stats').textContent='Атака '+stats.attack+' · Броня '+stats.armor+' · Точность '+Math.round(stats.hitChance*100)+'%';
 if(screen==='profile'){const look=gearVisuals(profile),key=look.armor+'/'+look.weapon;if(key!==previewKey){previewRig.equip(look.armor);previewRig.equipWeapon(look.weapon);previewKey=key;}}
 $('stats').textContent='Победы: '+profile.wins+' · Поражения: '+profile.losses;
 if(screen==='shop'){$('shop-list').replaceChildren(...Object.keys(CATALOG).map(id=>rowItem(id,'shop')));$('gear-shop').replaceChildren(...Object.keys(GEAR).filter(id=>GEAR[id].price>0).map(id=>gearRow(id,'shop')));}
 if(screen==='inventory'){$('inventory-list').replaceChildren(...Object.keys(CATALOG).map(id=>rowItem(id,'inventory')));$('gear-inventory').replaceChildren(...profile.owned.map(id=>gearRow(id,'inventory')));}
}
const battle=createBattleController({onState:s=>{if(!update(syncEncounter(profile,s)))throw Error('Local battle settlement rejected');},onFinish:s=>{
 $('result-title').textContent=s.winner==='hero'?'Победа':'Поражение';
 const foe=enemyById(s.fighters.enemy.id);
 $('result-detail').textContent=foe.name+' · здоровье '+profile.hp+' / '+profile.maxHp;
 $('result-reward').textContent=s.winner==='hero'?'Награда: +'+foe.reward.credits+' CR · +'+foe.reward.xp+' XP':'Награда: 0 CR · 0 XP';
 const used=['heal','power','guard'].map(k=>battleStartItems[k]-profile.items[k]).reduce((a,b)=>a+b,0);
 $('result-items').textContent='Израсходовано предметов: '+used;
 $('result-level').textContent=profile.level>battleStartLevel?'Новый уровень: '+profile.level:'';
 const opened=BESTIARY.filter(e=>enemyUnlocked(profile,e.id)&&!battleUnlocked.includes(e.id));
 $('result-unlock').textContent=opened.length?'Открыт новый противник: '+opened.map(e=>e.name).join(', '):'';
 show('result');
}});
for(const b of document.querySelectorAll('[data-nav]'))b.addEventListener('click',()=>{if(b.dataset.nav==='shop')$('shop-message').textContent='';if(b.dataset.nav==='inventory')$('inventory-message').textContent='';show(b.dataset.nav);});
$('rest').addEventListener('click',()=>update(rest(profile)));
$('start-battle').addEventListener('click',()=>{if(screen!=='arena')return;const r=beginEncounter(profile,selectedEnemy);if(!update(r,'arena-hint'))return;battleStartItems={...profile.items};battleStartLevel=profile.level;battleUnlocked=BESTIARY.filter(e=>enemyUnlocked(profile,e.id)).map(e=>e.id);show('battle');battle.start(profile);});
persist();renderShell();
