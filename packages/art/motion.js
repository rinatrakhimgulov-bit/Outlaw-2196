// Pure motion evaluator. No combat state mutation, no random damage.
export const DURATION=520;
const clamp=t=>Math.max(0,Math.min(1,t));
export function idlePose(side,t=0){return {x:side==='hero'?205:595,y:270+Math.sin(t/370)*1.5,facing:side==='hero'?1:-1,lean:0,hip:0,torso:0,head:0,backArm:20,backFore:-25,frontArm:-35,frontFore:-65,weapon:100,backLeg:12,backLegShin:-12,frontLeg:-13,frontLegShin:15};}
export function eventMotion(event,elapsed){
 const t=clamp(elapsed/DURATION),swing=Math.sin(Math.PI*t),contact=0.46;
 const actor=idlePose(event.actor),target=idlePose(event.target);
 if(event.kind==='timeout')return {actor,target,contact:false,flash:0,done:t===1};
 if(event.kind!=='attack'){actor.frontArm=-35-45*swing;actor.frontFore=-65-20*swing;actor.lean=6*swing;return {actor,target,contact:t>=contact,flash:t>=contact&&t<.77?1-(t-contact)/.31:0,done:t===1};}
 const direction=event.direction,angles={up:-145,center:-80,down:-22};
 actor.x+=actor.facing*145*swing;actor.lean=12*swing;
 actor.frontArm=-35+(angles[direction]+35)*swing;actor.frontFore=-65+65*swing;actor.weapon=100-58*swing;actor.frontLeg=-13-24*swing;actor.backLeg=12+26*swing;
 const recoil=t>=contact?Math.sin(Math.PI*clamp((t-contact)/(1-contact))):0;
 if(event.hit){target.x-=target.facing*26*recoil;target.lean=-15*recoil;target.head=-13*recoil;}
 else {target.x-=target.facing*28*swing;target.lean=-18*swing;}
 return {actor,target,contact:t>=contact,flash:t>=contact&&t<.77?1-(t-contact)/.31:0,done:t===1};
}
