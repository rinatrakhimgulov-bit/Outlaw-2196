// Original vector test rigs; replaceable artwork, shared joints and visual slots.
const ns='http://www.w3.org/2000/svg';
export function svg(tag,attrs={},parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e;}
const path=(p,d,fill,stroke='#0c131d',width=2)=>svg('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'},p);
const rect=(p,x,y,w,h,fill,rx=2)=>svg('rect',{x,y,width:w,height:h,fill,rx},p);
const circle=(p,cx,cy,r,fill)=>svg('circle',{cx,cy,r,fill},p);
export const SKINS=Object.freeze({
 outlaw:{shell:'#526778',dark:'#253746',edge:'#8da4ad',light:'#6fe9e2',visor:'#13232c',blade:'#8eeae5'},
 sentinel:{shell:'#756a67',dark:'#37383d',edge:'#9a8b7b',light:'#ff735e',visor:'#291a20',blade:'#ff9275'},
 heavy:{shell:'#9a8c68',dark:'#30393e',edge:'#d0c49d',light:'#92f2e8',visor:'#14252d',blade:'#f2e6a3'}
});
export function createRig(parent,kind='outlaw'){
 const root=svg('g',{},parent), facing=svg('g',{},root), body=svg('g',{},facing);
 const joints={},slots={};
 function joint(name,p,x,y){const g=svg('g',{},p);joints[name]={g,x,y};return g;}
 const hip=joint('hip',body,0,-87);
 function leg(name,x){const a=joint(name,hip,x,0);const b=joint(name+'Shin',a,0,42);
 path(a,'M-12 -3 L14 -3 13 32 6 45 -12 39 -16 13Z','#435362');
 path(b,'M-11 -3 L12 -2 10 34 22 40 22 46 -13 46 -16 35Z','#263746');rect(b,-8,3,14,24,'#778995');return a;}
 leg('backLeg',-16);leg('frontLeg',16);
 const torso=joint('torso',hip,0,-4);
 const back=joint('backArm',torso,-25,-57),bf=joint('backFore',back,0,30);
 path(back,'M-10 -5 L12 -5 12 23 5 34 -11 29Z','#405160');path(bf,'M-9 -4 L10 -4 12 23 3 30 -9 24Z','#2e3c49');
 const armor=svg('g',{},torso);slots.armor=armor;
 const head=joint('head',torso,0,-73);slots.head=svg('g',{},head);
 const arm=joint('frontArm',torso,27,-55),fore=joint('frontFore',arm,0,31);
 path(arm,'M-12 -5 L13 -5 15 11 8 29 -12 31 -15 12Z','#596d78');path(fore,'M-12 -4 L13 -4 12 21 5 29 -10 23Z','#354957');rect(fore,-6,3,12,16,'#81929b');circle(fore,0,27,6,'#16242e');
 const weapon=joint('weapon',fore,0,27);slots.weapon=svg('g',{},weapon);
 function equip(skinName){const s=SKINS[skinName];if(!s)throw Error('Unknown skin');
 for(const g of Object.values(slots))g.replaceChildren();
 path(armor,'M-24 -66 L-11 -72 13 -72 27 -61 33 -39 21 -10 14 2 -17 2 -25 -15 -33 -43Z',s.dark);
 path(armor,'M-26 -61 L-8 -66 0 -55 10 -66 27 -58 22 -33 10 -23 -12 -23 -25 -35Z',s.shell);
 path(armor,'M-18 -20 L18 -20 16 -8 -16 -8Z',s.edge);rect(armor,-10,-49,20,4,s.light,1);
 if(kind==='sentinel'){path(armor,'M-43 -59 L-25 -70 -15 -47 -32 -37Z',s.shell);path(armor,'M23 -67 L43 -57 37 -35 19 -44Z',s.shell);circle(armor,0,-39,8,s.light);}
 else {path(armor,'M-24 -62 L-35 -49 -29 -35 -16 -47Z',s.edge);path(armor,'M19 -64 L34 -54 30 -39 16 -49Z',s.shell);}
 path(slots.head,kind==='sentinel'?'M-17 -23 L12 -25 23 -12 18 7 0 15 -18 6 -23 -11Z':'M-16 -23 L12 -23 20 -13 18 6 7 15 -9 13 -19 0 -21 -12Z',s.shell);
 path(slots.head,'M-16 -11 L19 -11 16 -1 -14 0Z',s.visor);
 rect(slots.head,-12,-8,27,3,s.light,1);
 path(slots.weapon,'M-8 -12 L8 -12 8 12 -8 12Z',s.dark);
 path(slots.weapon,'M-5 -14 L-5 -86 0 -96 6 -84 5 -14Z',s.blade,'#d7f4eb',1);
 rect(slots.weapon,-14,-13,28,5,s.edge);
 }
 equip(kind);
 function pose(p){root.setAttribute('transform','translate('+p.x+' '+p.y+')');facing.setAttribute('transform','scale('+p.facing+' 1)');for(const [name,j] of Object.entries(joints))j.g.setAttribute('transform','translate('+j.x+' '+j.y+') rotate('+(p[name]??0)+')');body.setAttribute('transform','rotate('+(p.lean??0)+' 0 -87)');}
 return {root,pose,equip,joints,slots};
}
