import {CATALOG} from '../../packages/economy/catalog.js';
import {loadProfile,saveProfile,buy,eat,rest,beginEncounter,syncEncounter,buyGear,equipGear,currentStats,currentHP,practice,beginExpedition,exploreExpedition,leaveExpedition,encounterBlockReason} from '../../packages/world/player.js';
import {GEAR,gearVisuals} from '../../packages/economy/gear.js';
import {BESTIARY,enemyById,enemyUnlocked} from '../../packages/world/bestiary.js';
import {GHETTO_SITES,COSMETICS} from '../../packages/world/expedition.js';
import {progressInfo} from '../../packages/core/progression.js';
import {svg,createRig} from '../../packages/art/rig.js';
import {idlePose} from '../../packages/art/motion.js';
import {nextScreen} from './navigation.js';
import {createBattleController} from './battle.js';
import {createTrainingController} from './training.js';
import {refreshActivity,bonusActive,grantAvailable,ENERGY_MAX,ENERGY_COST,ENERGY_INTERVAL,OVERDRIVE_COOLDOWN,TRAINING_LIMIT} from '../../packages/world/activity.js';
const $=id=>document.getElementById(id);
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const loaded=loadProfile(storage);
let profile=loaded.profile,screen='hub',battleStartItems=null,battleStartLevel=1,battleSource='arena',selectedEnemy='sentinel',storageWarning=loaded.warning;
const previewSvg=svg('svg',{viewBox:'0 0 240 240',role:'img','aria-label':'Экипированный герой'},$('hero-preview'));
const previewRig=createRig(previewSvg,'outlaw');previewRig.pose({...idlePose('hero'),x:120,y:221});
let previewKey='';
function persist(){if(!saveProfile(storage,profile))storageWarning='Локальное сохранение недоступно. Прогресс может потеряться при закрытии.';const e=$('save-warning');e.hidden=!storageWarning;e.textContent=storageWarning;}
function show(target){const next=nextScreen(screen,target);if(next===screen&&target!==screen)return false;screen=next;for(const e of document.querySelectorAll('[data-screen]'))e.hidden=e.dataset.screen!==screen;if(screen==='training')training.reset();renderShell();window.scrollTo(0,0);return true;}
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
 const row=document.createElement('div');row.className='foe-row'+(mode==='arena'&&selectedEnemy===e.id?' selected':'');
 const icon=document.createElement('span');icon.className='menu-icon enemy-icon';icon.textContent=['⬡','◇','▣','✦','◈'][BESTIARY.indexOf(e)];row.append(icon);
 const desc=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small'),count=document.createElement('span');name.textContent=e.name+' · Ур. '+e.level;detail.textContent=e.description+' HP '+e.stats.hp+' · Атака '+e.stats.attack+' · Броня '+e.stats.armor;count.className='foe-count';count.textContent='Побед: '+profile.kills[e.id]+' · '+e.reward.credits+' CR / '+e.reward.xp+' XP';desc.append(name,detail,count);row.append(desc);
 if(mode==='arena'){const b=document.createElement('button');b.dataset.enemy=e.id;b.textContent=selectedEnemy===e.id?'Выбран':'Выбрать';b.disabled=selectedEnemy===e.id;b.addEventListener('click',()=>{if(enemyUnlocked(profile,e.id)){selectedEnemy=e.id;renderShell();}});row.append(b);}
 return row;
}
function formatActivityTime(ms){const secs=Math.max(0,Math.ceil(ms/1000));return [Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(x=>String(x).padStart(2,'0')).join(':');}
function renderActivity(){
 const now=Date.now(),a=profile.activity,active=bonusActive(a,now),available=grantAvailable(a,now),clock=Math.max(now,a.clock);
 $('energy-label').textContent='Энергия '+a.energy+' / '+ENERGY_MAX;
 $('energy-meter').value=a.energy;
 $('energy-next').textContent=a.energy===ENERGY_MAX?'Полный запас':'Следующая +1 через '+formatActivityTime(a.energyAt+ENERGY_INTERVAL-clock);
 $('overdrive-label').hidden=!active&&!(profile.active&&profile.activeBoost);
 $('overdrive-label').textContent=active?'OVERDRIVE '+formatActivityTime(a.bonusUntil-clock):'OVERDRIVE · до конца боя';
 $('arena-energy').textContent=active?'Стоимость боя: 0 энергии (Overdrive)':'Стоимость боя: '+ENERGY_COST+' энергии';
 const reason=encounterBlockReason(profile,selectedEnemy,now);
 $('start-battle').disabled=!!reason;
 $('start-battle').textContent=profile.hp<=0?'Нет здоровья':(!active&&a.energy<ENERGY_COST?'Недостаточно энергии':'Начать бой');
 $('arena-block').hidden=!reason;
 $('arena-block').textContent=reason+(!active&&a.energy<ENERGY_COST&&profile.hp>0?' До следующего боя: '+formatActivityTime(a.energyAt+(ENERGY_COST-a.energy)*ENERGY_INTERVAL-clock):'');
 $('arena-rest').hidden=profile.hp!==0||!!profile.active;
 $('arena-training').hidden=active||a.energy>=ENERGY_COST||!!profile.active;
 $('arena-hint').textContent='Паёк: '+profile.items.food+' · Медгель: '+profile.items.heal+' · Усилители: '+profile.items.power+' · Щиты: '+profile.items.guard;
 $('training-status').textContent=active?'Активен: '+formatActivityTime(a.bonusUntil-clock):available?'Бонус доступен · тренируйся':'Следующий бонус через '+formatActivityTime(a.lastGrant+OVERDRIVE_COOLDOWN-clock);
 $('exp-start').disabled=profile.hp<=0||!!profile.active||!!profile.expedition||(!active&&a.energy<ENERGY_COST);
 $('exp-start').textContent='Начать вылазку · '+(active?0:ENERGY_COST)+' энергии';
 $('exp-fight').disabled=profile.hp<=0||!!profile.active||(!active&&a.energy<ENERGY_COST);
 $('exp-fight').textContent='Вступить в бой · '+(active?0:ENERGY_COST)+' энергии';
 $('training-progress').value=a.trainingMs;
 $('training-credit').textContent=available?'Активная тренировка: '+Math.floor(a.trainingMs/1000)+' / '+TRAINING_LIMIT/1000+' с':'Тренировка остаётся бесплатной.';
}
function refreshLocalActivity(){const previous=profile.activity,now=Date.now(),next=refreshActivity(previous,now),expired=bonusActive(previous,previous.clock)!==bonusActive(next,now);profile={...profile,activity:next};if(previous.energy!==next.energy||expired)persist();return expired;}
function renderExpedition(){
 const exp=profile.expedition;
 $('exp-start').hidden=!!exp;$('exp-active').hidden=!exp;
 $('exp-leave').textContent=exp?'Завершить вылазку и вернуться':'‹ В убежище';
 if(!exp)return;
 $('exp-progress').textContent='Исследовано: '+exp.visited.length+' / '+GHETTO_SITES.length;
 $('exp-message').textContent=exp.message;
 $('exp-fight').hidden=!exp.pending;
 $('exp-sites').replaceChildren(...GHETTO_SITES.map(s=>{
 const b=document.createElement('button'),name=document.createElement('b'),detail=document.createElement('small'),mark=document.createElement('i');
 b.className='exp-site';b.dataset.site=s.id;name.textContent=s.name;detail.textContent=s.description;mark.textContent=exp.visited.includes(s.id)?'✓':'›';b.append(name,detail,mark);
 b.disabled=!!exp.pending||exp.visited.includes(s.id)||profile.hp<=0;b.addEventListener('click',()=>{if(screen==='expedition'){if(update(exploreExpedition(profile,s.id),'exp-error'))$('exp-error').textContent='';}});return b;
 }));
}
function renderShell(){
 refreshLocalActivity();renderActivity();
 $('balance').textContent=profile.credits+' CR';$('profile-hp').textContent=currentHP(profile)+' / '+currentStats(profile).hp+' HP';
 $('rest').hidden=profile.hp!==0;
 $('selected-enemy').textContent='Противник: '+enemyById(selectedEnemy).name;
 if(screen==='arena')$('arena-list').replaceChildren(...BESTIARY.map(e=>foeRow(e,'arena')));
 if(screen==='expedition')renderExpedition();
 if(screen==='bestiary')$('bestiary-list').replaceChildren(...BESTIARY.map(e=>foeRow(e,'bestiary')));
 const pr=progressInfo(profile.xp),stats=currentStats(profile);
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
 if(screen==='inventory'){$('inventory-list').replaceChildren(...Object.keys(CATALOG).map(id=>rowItem(id,'inventory')));$('gear-inventory').replaceChildren(...profile.owned.map(id=>gearRow(id,'inventory')));$('cosmetic-inventory').textContent=profile.cosmetics.length?profile.cosmetics.map(id=>COSMETICS[id]).join(' · '):'Пока нет декоративных находок.';}
}
const training=createTrainingController({isVisible:()=>screen==='training',getLook:()=>gearVisuals(profile),onStrike:()=>{const r=practice(profile,Date.now());if(r.ok)update(r);return r;}});
const battle=createBattleController({onState:s=>{if(!update(syncEncounter(profile,s)))throw Error('Local battle settlement rejected');},onFinish:s=>{
 $('result-title').textContent=s.winner==='hero'?'Победа':'Поражение';
 const foe=enemyById(s.fighters.enemy.id);
 $('result-detail').textContent=foe.name+' · здоровье '+currentHP(profile)+' / '+currentStats(profile).hp;
 $('result-reward').textContent=s.winner==='hero'?'Награда: +'+foe.reward.credits+' CR · +'+foe.reward.xp+' XP':'Награда: 0 CR · 0 XP';
 const used=['food','heal','power','guard'].map(k=>battleStartItems[k]-profile.items[k]).reduce((a,b)=>a+b,0);
 $('result-items').textContent='Израсходовано предметов: '+used;
 $('result-level').textContent=profile.level>battleStartLevel?'Новый уровень: '+profile.level:'';
 if(battleSource==='expedition'&&s.winner==='hero'&&profile.expedition)$('result-reward').textContent+=' · '+profile.expedition.message;
 $('result-return').dataset.nav=battleSource;$('result-return').textContent=battleSource==='expedition'?'Вернуться к вылазке':'Вернуться на арену';
 show('result');
}});
for(const b of document.querySelectorAll('[data-nav]'))b.addEventListener('click',()=>{if(b.dataset.nav==='shop')$('shop-message').textContent='';if(b.dataset.nav==='inventory')$('inventory-message').textContent='';show(b.dataset.nav);});
$('rest').addEventListener('click',()=>update(rest(profile)));
$('arena-rest').addEventListener('click',()=>{if(screen==='arena')update(rest(profile),'arena-block');});
$('arena-training').addEventListener('click',()=>{if(screen==='arena'){show('hub');show('training');}});
function enterBattle(enemy,source,message){const r=beginEncounter(profile,enemy);if(!update(r,message))return;battleSource=source;battleStartItems={...profile.items};battleStartLevel=profile.level;show('battle');battle.start(profile);}
$('start-battle').addEventListener('click',()=>{if(screen==='arena')enterBattle(selectedEnemy,'arena','arena-hint');});
$('exp-start').addEventListener('click',()=>{if(screen==='expedition'&&update(beginExpedition(profile),'exp-error'))$('exp-error').textContent='';});
$('exp-fight').addEventListener('click',()=>{if(screen==='expedition'&&profile.expedition?.pending)enterBattle(profile.expedition.pending.enemy,'expedition','exp-error');});
$('exp-leave').addEventListener('click',()=>{if(screen!=='expedition')return;if(profile.expedition&&!update(leaveExpedition(profile),'exp-error'))return;$('exp-error').textContent='';show('hub');});
persist();renderShell();if(profile.expedition)show('expedition');
setInterval(()=>{const expired=refreshLocalActivity();if(expired)renderShell();else renderActivity();},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderShell();});
