import {BESTIARY} from '../packages/world/bestiary.js';
import {GEAR} from '../packages/economy/gear.js';
import {CATALOG} from '../packages/economy/catalog.js';
import {newProfile,validProfile,buy,buyGear,equipGear,eat,rest,practice,beginEncounter,currentHP,fighterFromProfile,syncEncounter,loadProfile,saveProfile} from '../packages/world/player.js';
import {refreshActivity,bonusActive,grantAvailable,OVERDRIVE_COOLDOWN,ENERGY_COST} from '../packages/world/activity.js';
import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {patterns,labRules} from '../packages/world/combat-lab.js';
// Seven consecutive days. Virtual timings are a workload assumption, not measured player behavior.
const CAMPAIGN_DAY=86400000;
function campaignRng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function campaignDirection(s){const c=s.fighters.hero.combo,seq=patterns[0].sequence;for(let n=Math.min(c.length,seq.length-1);n>=0;n--)if(seq.slice(0,n).every((v,i)=>v===c[c.length-n+i]))return seq[n];return 'up';}
export function runCampaign({seed=2196,boost=false,minutes=30,food=true,days=7,actionMs=2000,transitionMs=10000,smartTraining=false}={}){
 const rng=campaignRng(seed),trainingRng=campaignRng(seed^0x9e3779b9),epoch=1000000;let p=newProfile(epoch),raw=null;
 const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
 const m={seed,boost,minutes,food,days,actionMs,transitionMs,smartTraining,battles:0,wins:0,losses:0,boostBattles:0,energySpent:0,foodSpent:0,foodEaten:0,gearSpent:0,rewards:0,rests:0,trainingSeconds:0,grants:0,energyStops:0,invalid:0,unfinished:0,first5:null,first10:null,first20:null,level:1,xp:0,credits:100,kills:null,history:[]};
 function requireOK(r){if(!r.ok)throw Error(r.reason);return r.profile;}
 for(let day=0;day<days;day++){
  let now=epoch+day*CAMPAIGN_DAY,end=now+minutes*60000;
  if(day){p=loadProfile(store,now).profile;if(!validProfile(p))throw Error('reload invalid');}
  p={...p,activity:refreshActivity(p.activity,now)};
  const before=m.battles,winBefore=m.wins;
  if(boost&&smartTraining&&!grantAvailable(p.activity,now))now=Math.min(end,p.activity.lastGrant+OVERDRIVE_COOLDOWN);
  if(boost){for(let i=0;i<610&&now<end;i++){const r=practice(p,now,trainingRng);if(!r.ok)throw Error('training rejected');p=r.profile;now+=1000;m.trainingSeconds++;if(r.granted){m.grants++;break;}}}
  while(now+60000<=end){
   p={...p,activity:refreshActivity(p.activity,now)};
   if(!bonusActive(p.activity,now)&&p.activity.energy<ENERGY_COST){m.energyStops++;break;}
   if(p.hp===0){p=requireOK(rest(p));m.rests++;now+=5000;}
   // Upgrade slots in order of level; preserve 20 CR as food budget.
   for(const slot of ['weapon','armor']){
    const candidates=Object.entries(GEAR).filter(([id,g])=>g.slot===slot&&g.level<=p.level).sort((a,b)=>b[1].level-a[1].level);
    const [id,g]=candidates[0];
    if(!p.owned.includes(id)&&p.credits>=g.price+20){p=requireOK(buyGear(p,id));m.gearSpent+=g.price;now+=2000;}
    if(p.owned.includes(id)&&p.equipment[slot]!==id)p=requireOK(equipGear(p,id));
   }
   if(food){while(p.maxHp-p.hp>=15&&p.credits>=CATALOG.food.price){p=requireOK(buy(p,'food'));m.foodSpent+=CATALOG.food.price;p=requireOK(eat(p));m.foodEaten++;now+=1000;}}
   if(now+60000>end)break;
   // Same selection rule for all arms: highest monster no higher than character level, step down if wounded.
   const suitable=BESTIARY.filter(e=>e.level<=p.level);
   const foe=suitable[Math.max(0,suitable.length-(p.hp/p.maxHp<.65?2:1))];
   const q=requireOK(beginEncounter(p,foe.id,now));p=q;m.battles++;m.boostBattles+=Number(q.activeBoost);m.energySpent+=q.activeBoost?0:ENERGY_COST;
   let s=startBattle({id:q.active,hero:fighterFromProfile(q),enemy:foe.stats,now,patterns,enemyPolicy:foe.policy,rules:labRules});s.fighters.hero.hp=currentHP(q,now);
   let turns=0;
   while(!s.winner&&turns<200){now+=actionMs;const a=s.actor==='hero'?command(s.id,s.turn,'hero','attack',campaignDirection(s)):chooseEnemyAction(s,rng);const r=applyAction(s,a,now,rng);if(!r.ok)throw Error(r.reason);s=r.state;p=requireOK(syncEncounter(p,s));turns++;}
   if(!s.winner){m.unfinished++;throw Error('unfinished battle');}
   if(s.winner==='hero'){m.wins++;m.rewards+=foe.reward.credits;}else m.losses++;
   if(!validProfile(p))throw Error('invalid settlement');
   for(const k of [5,10,20])if(p.level>=k&&m['first'+k]===null)m['first'+k]=day+1;
   now+=transitionMs;saveProfile(store,p);
  }
  saveProfile(store,p);m.history.push({day:day+1,level:p.level,xp:p.xp,credits:p.credits,battles:m.battles-before,wins:m.wins-winBefore,energy:p.activity.energy});
 }
 if(p.credits!==100+m.rewards-m.foodSpent-m.gearSpent||p.wins!==m.wins||p.losses!==m.losses||p.sequence!==m.battles)throw Error('campaign ledger mismatch');
 return {...m,level:p.level,xp:p.xp,credits:p.credits,kills:p.kills,gear:p.equipment,hp:p.hp};
}
export function campaignStudy(repeats=20,options={}){
 const rows=[];
 for(const minutes of [30,120])for(const food of [true,false])for(const boost of [false,true]){
  const runs=Array.from({length:repeats},(_,i)=>runCampaign({seed:(2196+Math.imul(i+1,2654435761))>>>0,minutes,food,boost,...options}));
  const mean=k=>runs.reduce((sum,r)=>sum+r[k],0)/runs.length;
  rows.push({minutes,food,boost,repeats,battles:runs.reduce((a,r)=>a+r.battles,0),meanBattles:mean('battles'),winRate:runs.reduce((a,r)=>a+r.wins,0)/runs.reduce((a,r)=>a+r.battles,0),level:mean('level'),xp:mean('xp'),credits:mean('credits'),foodSpent:mean('foodSpent'),gearSpent:mean('gearSpent'),rests:mean('rests'),trainingSeconds:mean('trainingSeconds'),grants:mean('grants'),boostBattles:mean('boostBattles'),energySpent:mean('energySpent'),energyStops:mean('energyStops'),level5:runs.filter(r=>r.first5!==null).length,level10:runs.filter(r=>r.first10!==null).length,level20:runs.filter(r=>r.first20!==null).length,day1Level:runs.reduce((a,r)=>a+r.history[0].level,0)/repeats,day7Level:mean('level')});
 }
 return rows;
}
