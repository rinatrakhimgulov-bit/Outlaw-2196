import {CATALOG} from '../../packages/economy/catalog.js';
import {loadProfile,saveProfile,buy,eat,rest,beginEncounter,syncEncounter} from '../../packages/world/player.js';
import {nextScreen} from './navigation.js';
import {createBattleController} from './battle.js';
const $=id=>document.getElementById(id);
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const loaded=loadProfile(storage);
let profile=loaded.profile,screen='hub',battleStartItems=null,storageWarning=loaded.warning;
function persist(){if(!saveProfile(storage,profile))storageWarning='Локальное сохранение недоступно. Прогресс может потеряться при закрытии.';const e=$('save-warning');e.hidden=!storageWarning;e.textContent=storageWarning;}
function show(target){const next=nextScreen(screen,target);if(next===screen&&target!==screen)return false;screen=next;for(const e of document.querySelectorAll('[data-screen]'))e.hidden=e.dataset.screen!==screen;renderShell();window.scrollTo(0,0);return true;}
function update(r,messageId){if(!r.ok){if(messageId)$(messageId).textContent=r.reason;return false;}profile=r.profile;persist();renderShell();return true;}
function rowItem(id,mode){const item=CATALOG[id],wrap=document.createElement('div');wrap.className='item-row';const icon=document.createElement('span');icon.className='menu-icon';icon.textContent={food:'▧',heal:'+',power:'ϟ',guard:'⬡'}[id];const desc=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');name.textContent=item.name;detail.textContent=item.description+' · В запасе: '+profile.items[id];desc.append(name,detail);wrap.append(icon,desc);
 if(mode==='shop'||id==='food'){const b=document.createElement('button');b.textContent=mode==='shop'?item.price+' CR':'Съесть';b.dataset[mode==='shop'?'buy':'eat']=id;b.disabled=mode==='shop'?profile.credits<item.price:profile.items.food===0||profile.hp>=profile.maxHp;b.addEventListener('click',()=>{const ok=update(mode==='shop'?buy(profile,id):eat(profile),mode==='shop'?'shop-message':'inventory-message');if(ok)$(mode==='shop'?'shop-message':'inventory-message').textContent=mode==='shop'?'Куплено: '+item.name:'Здоровье восстановлено.';});wrap.append(b);}
 return wrap;
}
function renderShell(){
 $('balance').textContent=profile.credits+' CR';$('profile-hp').textContent=profile.hp+' / '+profile.maxHp+' HP';
 $('rest').hidden=profile.hp!==0;$('start-battle').disabled=profile.hp<=0||!!profile.active;
 $('arena-hint').textContent=profile.hp<=0?'Вернитесь в убежище для восстановления.':'Медгель: '+profile.items.heal+' · Усилители: '+profile.items.power+' · Щиты: '+profile.items.guard;
 $('stats').textContent='Победы: '+profile.wins+' · Поражения: '+profile.losses;
 if(screen==='shop')$('shop-list').replaceChildren(...Object.keys(CATALOG).map(id=>rowItem(id,'shop')));
 if(screen==='inventory')$('inventory-list').replaceChildren(...Object.keys(CATALOG).map(id=>rowItem(id,'inventory')));
}
const battle=createBattleController({onState:s=>{if(!update(syncEncounter(profile,s)))throw Error('Local battle settlement rejected');},onFinish:s=>{
 $('result-title').textContent=s.winner==='hero'?'Победа':'Поражение';
 $('result-detail').textContent='Sentinel · здоровье '+profile.hp+' / '+profile.maxHp;
 $('result-reward').textContent=s.winner==='hero'?'Награда: +20 CR':'Награда: 0 CR';
 const used=['heal','power','guard'].map(k=>battleStartItems[k]-profile.items[k]).reduce((a,b)=>a+b,0);
 $('result-items').textContent='Израсходовано предметов: '+used;
 show('result');
}});
for(const b of document.querySelectorAll('[data-nav]'))b.addEventListener('click',()=>{if(b.dataset.nav==='shop')$('shop-message').textContent='';if(b.dataset.nav==='inventory')$('inventory-message').textContent='';show(b.dataset.nav);});
$('rest').addEventListener('click',()=>update(rest(profile)));
$('start-battle').addEventListener('click',()=>{if(screen!=='arena')return;const r=beginEncounter(profile);if(!update(r,'arena-hint'))return;battleStartItems={...profile.items};show('battle');battle.start(profile);});
persist();renderShell();
