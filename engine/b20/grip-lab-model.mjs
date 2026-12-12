// B20.1 lab calibration from the existing B19.3 survivor art.
// Coordinates in the original 340x540 character space. Asset preparation is external.
export const rig = Object.freeze({shoulder:[111,113],elbow:[87,193],wrist:[77,241],grip:[82,267]});
export const blade = Object.freeze({pivot:[45,53],scale:.72,angle:.31});
export const duration = 1100;
export const keys = [[0,0,0,0],[.28,.36,.95,-1.62],[.52,-.78,-.42,.12],[.72,-.38,-.16,.06],[1,0,0,0]];
export function pose(t, attackStart, paused=false) {
 let s=0,e=0,w=0; const age=t-attackStart;
 if(age>=0&&age<duration){const u=age/duration;for(let i=1;i<keys.length;i++){if(u<=keys[i][0]){const a=keys[i-1],b=keys[i];let f=(u-a[0])/(b[0]-a[0]);f=f*f*(3-2*f);[s,e,w]=[1,2,3].map(k=>a[k]+(b[k]-a[k])*f);break}}}
 return {s,e,w,b:paused?0:Math.sin(t/1400)*.65};
}
// Standalone lab was run using Canvas in Chromium, toggles and attack completed without
// page errors. PixiJS network install failed (DNS); the CDN adapter is untested.
// Hero, hand and cape graphics are sourced from B19.3. No new game build or save changes.
// Frontal pose only, not a production combat animation. Visual grip still requires approval.
