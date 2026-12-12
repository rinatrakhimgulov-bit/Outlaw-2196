// B20.2: renderer-neutral frame contract, matching the standalone Canvas lab.
// This module is not wired into the production game. Assets are in the separate HTML lab.
export const frames = [
 {id:0,label:'idle_relaxed',cell:[0,0,500,500],anchor:[165,482]},
 {id:1,label:'combat_idle',cell:[500,0,1000,500],anchor:[607,482]},
 {id:2,label:'windup',cell:[1000,0,1536,500],anchor:[1100,482]},
 {id:3,label:'strike',cell:[0,520,518,1024],anchor:[53,998]},
 {id:4,label:'follow_through',cell:[518,520,1100,1024],anchor:[528,998]},
 {id:5,label:'recover',cell:[1100,520,1536,1024],anchor:[1135,995]}
];
export const attack = [[1,180],[2,210],[3,80],[4,145],[5,220],[1,180]];
export const impactFrame=3;
export const total=attack.reduce((sum,f)=>sum+f[1],0);
export const materials=['steel','violet','fire'];
export function frameAt(t,clip=attack){
 let n=0; for(const [id,ms] of clip){n+=ms;if(t<n)return id;} return clip.at(-1)[0];
}
export function frameLayers(frame,material){
 if(!materials.includes(material))throw new Error('Unsupported material');
 const {cell:[x,y],anchor:[ax,ay]}=frame;
 return ['body','blade','hand'].map(slot=>({slot,frameId:frame.id,x:x-ax,y:y-ay,variant:slot==='blade'?material:'base'}));
}
// Research: original Mortal Kombat digitized poses, OpenDiablo2 COF composition,
// PixiJS AnimatedSprite and Spritesheet docs. No original game code or assets copied.
// https://museum.games/en/games/mortal-kombat
// https://github.com/OpenDiablo2/cof
// https://pixijs.com/8.x/examples/sprite/animated-sprite-jet/
// Lab assets: six existing original I-skazhenie hero poses. At source resolution,
// body/blade/hand masks partition original pixels exactly; recolor only the visible blade.
// Hand and handle are fixed for the same sword geometry; not interchangeable full weapons.
// Tested via Chromium set_content at 390x844: all 30 layer textures load, material switch,
// frame selection, zoom, slow playback, pause/resume, return to combat idle; no page errors.
// PixiJS adapter prepared in HTML but CDN DNS unavailable; not verified. Safari untested.
// Future: independently authored aligned head/helmet/cape/armor layers per frame,
// other grip families, more in-betweens, then integration via existing visualPorts.
// Main game B19.3 and save schema remain unchanged.
