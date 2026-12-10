// Original vector test rigs; replaceable artwork, shared joints and visual slots.
const ns='http://www.w3.org/2000/svg';
export function svg(tag,attrs={},parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e;}
const path=(p,d,fill,stroke='#0c131d',width=2)=>svg('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'},p);
const rect=(p,x,y,w,h,fill,rx=2)=>svg('rect',{x,y,width:w,height:h,fill,rx},p);
const circle=(p,cx,cy,r,fill)=>svg('circle',{cx,cy,r,fill},p);
export const SKINS=Object.freeze({
 outlaw:{shell:'#526778',dark:'#253746',edge:'#8da4ad',light:'#6fe9e2',visor:'#13232c',blade:'#8eeae5'},
 sentinel:{shell:'#756a67',dark:'#37383d',edge:'#9a8b7b',light:'#ff735e',visor:'#291a20',blade:'#ff9275'},
 raider:{shell:'#5b7972',dark:'#213a35',edge:'#8eb7a8',light:'#b8ff6d',visor:'#122921',blade:'#c6ff8c'},
 bulwark:{shell:'#8c7854',dark:'#3a3529',edge:'#c5aa70',light:'#ffc45c',visor:'#211f16',blade:'#ffd57c'},
 reaper:{shell:'#6c455f',dark:'#302237',edge:'#ba819b',light:'#ff62a5',visor:'#281321',blade:'#ff8bc1'},
 warden:{shell:'#5d647e',dark:'#232b44',edge:'#a8b7e0',light:'#af9dff',visor:'#171e33',blade:'#cfbdff'},
 aegis:{shell:'#48577e',dark:'#1f293f',edge:'#a0b6d2',light:'#a8a0ff',visor:'#172039',blade:'#c3b8ff'},
 heavy:{shell:'#9a8c68',dark:'#30393e',edge:'#d0c49d',light:'#92f2e8',visor:'#14252d',blade:'#f2e6a3'}
});
export function createRig(parent,kind='outlaw'){
 const root=svg('g',{},parent), facing=svg('g',{},root), body=svg('g',{},facing);
 const joints={},slots={};
 function joint(name,p,x,y){const g=svg('g',{},p);joints[name]={g,x,y};return g;}
 const hip=joint('hip',body,0,-87);
 function leg(name,x){const a=joint(name,hip,x,0);const b=joint(name+'Shin',a,0,42);
 path(a,'M-12 -3 L14 -3 13 32 6 45 -12 39 -16 13Z','#435362');
 path(b,'M-11 -3 L12 -2 10 34 22 40 22 46 -13 46 -16 35Z','#263746');rect(b,-8,3,14,24,'#778995');
 if(kind==='sentinel'){
  path(a,'M-14 3 L14 3 19 24 6 36 -13 29Z','#706967');circle(a,0,35,7,'#24262b');circle(a,0,35,3,'#ff735e');
  path(b,'M-13 9 L11 4 15 31 26 40 26 46 -14 46Z','#625c57');rect(b,-5,9,5,21,'#b56b58');
 }else{
  path(a,'M-10 2 L11 5 8 21 -9 24Z','#617786');path(b,'M-9 4 L8 4 6 25 -6 28Z','#566b7a');rect(b,-3,10,3,15,'#6fe9e2',1);
 }
 return a;}
 leg('backLeg',-16);leg('frontLeg',16);
 const torso=joint('torso',hip,0,-4);
 const cape=joint('cape',torso,-14,-56);slots.cape=svg('g',{},cape);
 const back=joint('backArm',torso,-25,-57),bf=joint('backFore',back,0,30);
 path(back,'M-10 -5 L12 -5 12 23 5 34 -11 29Z','#405160');path(bf,'M-9 -4 L10 -4 12 23 3 30 -9 24Z','#2e3c49');
 const armor=svg('g',{},torso);slots.armor=armor;
 const head=joint('head',torso,0,-73);slots.head=svg('g',{},head);
 const arm=joint('frontArm',torso,27,-55),fore=joint('frontFore',arm,0,31);
 path(arm,'M-12 -5 L13 -5 15 11 8 29 -12 31 -15 12Z','#596d78');path(fore,'M-12 -4 L13 -4 12 21 5 29 -10 23Z','#354957');rect(fore,-6,3,12,16,'#81929b');circle(fore,0,27,6,'#16242e');
 const weapon=joint('weapon',fore,0,27);slots.weapon=svg('g',{},weapon);
 function equip(skinName){const s=SKINS[skinName];if(!s)throw Error('Unknown skin');
 for(const g of Object.values(slots))g.replaceChildren();
 if(kind!=='sentinel'){
 path(slots.cape,'M-12 -4 L12 0 3 34 -13 70 -42 93 -33 46 -28 13Z',skinName==='heavy'?'#514c37':'#263c4b');
 path(slots.cape,'M-12 5 L-22 49 -35 80 -19 65 0 18Z',skinName==='heavy'?'#827451':'#406071');
 }
 path(armor,'M-24 -66 L-11 -72 13 -72 27 -61 33 -39 21 -10 14 2 -17 2 -25 -15 -33 -43Z',s.dark);
 path(armor,'M-26 -61 L-8 -66 0 -55 10 -66 27 -58 22 -33 10 -23 -12 -23 -25 -35Z',s.shell);
 path(armor,'M-18 -20 L18 -20 16 -8 -16 -8Z',s.edge);rect(armor,-10,-49,20,4,s.light,1);
 path(armor,'M-22 -35 L-7 -26 -9 -12 -20 -17Z',s.edge);path(armor,'M22 -35 L7 -26 9 -12 20 -17Z',s.edge);
 path(armor,'M-16 -57 L0 -49 16 -57 12 -52 0 -43 -12 -52Z',s.dark);
 rect(armor,-3,-40,6,12,s.light,1);rect(armor,-4,-11,8,7,s.dark);
 if(skinName==='heavy'||skinName==='aegis'){path(armor,'M-37 -65 L-22 -77 -10 -54 -29 -41 -41 -49Z',s.shell);path(armor,'M23 -77 L40 -64 42 -45 25 -40 12 -55Z',s.shell);}
 if(kind==='sentinel'){if(skinName==='bulwark'||skinName==='warden'){path(armor,'M-49 -62 L-25 -78 -10 -46 -38 -28 -52 -41Z',s.edge);path(armor,'M25 -78 L49 -62 52 -41 38 -28 10 -46Z',s.edge);}if(skinName==='reaper'){path(armor,'M-28 -63 L-44 -81 -42 -45 -22 -36Z',s.edge);path(armor,'M28 -63 L44 -81 42 -45 22 -36Z',s.edge);}path(armor,'M-43 -59 L-25 -70 -15 -47 -32 -37Z',s.shell);path(armor,'M23 -67 L43 -57 37 -35 19 -44Z',s.shell);circle(armor,0,-39,11,s.dark);circle(armor,0,-39,8,s.edge);circle(armor,0,-39,5,s.light);rect(armor,-33,-56,8,4,s.light);rect(armor,27,-56,8,4,s.light);}
 else {path(armor,'M-24 -62 L-35 -49 -29 -35 -16 -47Z',s.edge);path(armor,'M19 -64 L34 -54 30 -39 16 -49Z',s.shell);}
 path(slots.head,kind==='sentinel'?'M-17 -23 L12 -25 23 -12 18 7 0 15 -18 6 -23 -11Z':'M-16 -23 L12 -23 20 -13 18 6 7 15 -9 13 -19 0 -21 -12Z',s.shell);
 path(slots.head,'M-16 -11 L19 -11 16 -1 -14 0Z',s.visor);
 rect(slots.head,-12,-8,27,3,s.light,1);
 if(kind==='sentinel'){
 path(slots.head,'M-19 -15 L-22 -32 -12 -30 -5 -21Z',s.dark);path(slots.head,'M11 -24 L16 -34 22 -32 23 -15Z',s.shell);
 path(slots.head,'M-15 3 L0 7 15 1 11 13 -4 17 -16 8Z',s.dark);rect(slots.head,0,-10,5,7,s.light,1);
 }else{
 path(slots.head,'M-17 -12 L-12 -24 7 -25 17 -17 9 -15 -10 -16Z',s.edge);
 path(slots.head,'M-15 1 L-3 5 15 0 10 12 -6 15Z',s.dark);rect(slots.head,-15,-1,3,8,s.light,1);
 }
 path(slots.weapon,'M-8 -12 L8 -12 8 12 -8 12Z',s.dark);
 if(kind==='sentinel'){
 path(slots.weapon,'M-10 -16 L-12 -69 -22 -80 -19 -96 0 -88 19 -96 22 -80 12 -69 10 -16Z',s.shell);
 path(slots.weapon,'M-5 -16 L-6 -73 0 -83 6 -73 5 -16Z',s.light,s.edge,1);
 }else{
 path(slots.weapon,'M-7 -14 L-8 -82 1 -105 12 -84 6 -14Z',s.edge);
 path(slots.weapon,'M-3 -18 L-3 -83 1 -98 6 -83 3 -18Z',s.blade,'#d7f4eb',1);
 }
 rect(slots.weapon,-14,-13,28,5,s.edge);
 }
 function equipWeapon(visual){
 if(kind==='sentinel'||visual==='basic')return;
 if(!['pulse','arc'].includes(visual))throw Error('Unknown weapon visual');
 slots.weapon.replaceChildren();
 const arc=visual==='arc',color=arc?'#c3b8ff':'#f3d37c';
 path(slots.weapon,'M-9 -12 L9 -12 9 14 -9 14Z','#293845');
 path(slots.weapon,arc?'M-12 -14 L-16 -96 3 -124 17 -98 11 -14Z':'M-9 -14 L-11 -89 2 -114 13 -89 9 -14Z','#9eb1ba');
 path(slots.weapon,arc?'M-5 -19 L-7 -94 3 -117 9 -94 5 -19Z':'M-4 -19 L-4 -88 2 -107 7 -88 4 -19Z',color,'#e4f6f7',1);
 rect(slots.weapon,-17,-13,34,6,color);
 }
 equip(kind);
 function pose(p){root.setAttribute('transform','translate('+p.x+' '+p.y+')');facing.setAttribute('transform','scale('+p.facing+' 1)');for(const [name,j] of Object.entries(joints))j.g.setAttribute('transform','translate('+j.x+' '+j.y+') rotate('+(p[name]??0)+')');body.setAttribute('transform','rotate('+(p.lean??0)+' 0 -87)');}
 return {root,pose,equip,equipWeapon,joints,slots};
}
