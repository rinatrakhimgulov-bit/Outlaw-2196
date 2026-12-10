// Pure animation poses. Animation consumes events and never decides the battle.
export const DURATION=760;
export const CONTACT=.37;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const keys=(t,frames)=>{for(let i=1;i<frames.length;i++)if(t<=frames[i][0])return mix(frames[i-1][1],frames[i][1],ease((t-frames[i-1][0])/(frames[i][0]-frames[i-1][0])));return frames.at(-1)[1];};
export function idlePose(side,t=0){return {x:side==='hero'?220:580,y:270+Math.sin(t/370)*1.5,facing:side==='hero'?1:-1,lean:0,hip:0,torso:0,head:0,backArm:24,backFore:-32,frontArm:-35,frontFore:-65,weapon:100,backLeg:12,backLegShin:-12,frontLeg:-13,frontLegShin:15,cape:Math.sin(t/430)*3};}
const moves={
 up:{arm:-148,fore:-18,weapon:38,lean:-9,head:-9},
 center:{arm:-88,fore:-4,weapon:52,lean:14,head:3},
 down:{arm:-28,fore:-2,weapon:140,lean:23,head:12}
};
export function eventMotion(event,elapsed){
 const t=clamp(elapsed/DURATION),actor=idlePose(event.actor),target=idlePose(event.target);
 const contact=t>=CONTACT,flash=contact&&t<.78?1-(t-CONTACT)/(.78-CONTACT):0;
 if(event.kind==='timeout')return {actor,target,contact:false,flash:0,done:t===1};
 if(event.kind!=='attack'){
  const p=keys(t,[[0,0],[.22,1],[.6,1],[1,0]]);
  actor.frontArm-=45*p;actor.frontFore-=20*p;actor.lean=6*p;
  return {actor,target,contact,flash,done:t===1};
 }
 const m=moves[event.direction]??moves.center,heavy=Boolean(event.combo);
 const approach=keys(t,[[0,0],[.12,-.07],[CONTACT,1],[.51,.91],[1,0]]);
 const swing=keys(t,[[0,0],[.16,-.35],[CONTACT,1],[.58,.65],[1,0]]);
 const stride=Math.abs(approach);
 actor.x+=actor.facing*(heavy?220:203)*approach;
 actor.lean=m.lean*swing;actor.head=m.head*swing;actor.torso=6*swing;
 actor.frontArm=mix(-35,m.arm,swing);actor.frontFore=mix(-65,m.fore,swing);actor.weapon=mix(100,m.weapon,swing);
 actor.frontLeg=-13-24*stride;actor.frontLegShin=15+20*stride;actor.backLeg=12+28*stride;actor.backLegShin=-12-12*stride;actor.backArm=24+30*swing;actor.cape=-30*approach;
 const recoil=keys(t,[[0,0],[CONTACT,0],[.51,1],[1,0]]);
 if(event.hit){target.x-=target.facing*(heavy?46:24)*recoil;target.lean=-24*recoil;target.head=-13*recoil;}
 else {const dodge=keys(t,[[0,0],[.21,0],[CONTACT,1],[.65,.7],[1,0]]);target.x-=target.facing*39*dodge;target.lean=-28*dodge;target.frontLegShin=15+12*dodge;}
 return {actor,target,contact,flash,done:t===1};
}
