// Local prototype. Trusted wall-clock and RNG must come from the server in online play.
export const ENERGY_MAX=100,ENERGY_COST=5,ENERGY_INTERVAL=180000;
export const OVERDRIVE_MS=7200000,OVERDRIVE_COOLDOWN=86400000,OVERDRIVE_FACTOR=1.5;
export const TRAINING_LIMIT=600000,TRAINING_INTERVAL=760,TRAINING_CHANCE=.006;
export function newActivity(now=0){return {energy:ENERGY_MAX,energyAt:now,clock:now,bonusUntil:0,lastGrant:null,trainingMs:0,lastStrike:null};}
export function validActivity(a){return !!a&&Number.isInteger(a.energy)&&a.energy>=0&&a.energy<=ENERGY_MAX&&['energyAt','clock','bonusUntil','trainingMs'].every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)&&a.energyAt<=a.clock&&a.trainingMs<=TRAINING_LIMIT&&['lastGrant','lastStrike'].every(k=>a[k]===null||Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=a.clock)&&(a.lastGrant===null?a.bonusUntil===0:a.bonusUntil===a.lastGrant+OVERDRIVE_MS);}
export function activityTime(a,now){if(!Number.isSafeInteger(now)||now<0)throw new RangeError('Invalid clock');return Math.max(a.clock,now);}
export function refreshActivity(a,now){
 const clock=activityTime(a,now),gain=Math.floor((clock-a.energyAt)/ENERGY_INTERVAL),energy=Math.min(ENERGY_MAX,a.energy+gain),energyAt=energy===ENERGY_MAX?clock:a.energyAt+gain*ENERGY_INTERVAL;
 return {...a,clock,energy,energyAt};
}
export function bonusActive(a,now){return activityTime(a,now)<a.bonusUntil;}
export function grantAvailable(a,now){return a.lastGrant===null||activityTime(a,now)>=a.lastGrant+OVERDRIVE_COOLDOWN;}
export function consumeEnergy(a,now){const next=refreshActivity(a,now);if(bonusActive(next,now))return {ok:true,activity:next,boost:true,cost:0};if(next.energy<ENERGY_COST)return {ok:false,activity:next};return {ok:true,activity:{...next,energy:next.energy-ENERGY_COST},boost:false,cost:ENERGY_COST};}
export function trainingStrike(a,now,rng=Math.random){
 const next=refreshActivity(a,now),clock=next.clock;
 if(next.lastStrike!==null&&clock-next.lastStrike<TRAINING_INTERVAL)return {ok:false,activity:next,granted:false};
 // Only accepted strikes count. Long idle gaps do not count as active training.
 const credit=next.lastStrike===null||clock-next.lastStrike>2500?TRAINING_INTERVAL:Math.min(1000,clock-next.lastStrike);
 next.lastStrike=clock;
 if(!grantAvailable(next,clock))return {ok:true,activity:next,granted:false};
 next.trainingMs=Math.min(TRAINING_LIMIT,next.trainingMs+credit);
 const roll=rng();if(!Number.isFinite(roll)||roll<0||roll>=1)throw new RangeError('Invalid RNG');
 const granted=roll<TRAINING_CHANCE||next.trainingMs>=TRAINING_LIMIT;
 if(granted){next.lastGrant=clock;next.bonusUntil=clock+OVERDRIVE_MS;next.trainingMs=0;}
 return {ok:true,activity:next,granted};
}
export function scaledHP(hp,max,boost){return boost?Math.ceil(hp*OVERDRIVE_FACTOR):hp;}
export function baseHP(hp,max,boost){return boost&&hp>0?Math.max(1,Math.floor(hp/OVERDRIVE_FACTOR)):hp;}
