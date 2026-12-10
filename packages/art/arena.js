import {svg} from './rig.js';
// Original vector scenery, independent of character rigs.
export function drawArena(scene){
 const defs=svg('defs',{},scene);
 for(const [id,stops] of [['sky',['#090e19','#253746']],['floor',['#263943','#101820']],['window',['#172b3b','#435b65']]]){
 const g=svg('linearGradient',{id,x1:'0%',y1:'0%',x2:'0%',y2:'100%'},defs);
 svg('stop',{offset:'0%','stop-color':stops[0]},g);svg('stop',{offset:'100%','stop-color':stops[1]},g);
 }
 const r=(x,y,w,h,fill,attrs={})=>svg('rect',{x,y,width:w,height:h,fill,...attrs},scene);
 const p=(d,fill,attrs={})=>svg('path',{d,fill,...attrs},scene);
 const line=(d,stroke,opacity=1,width=1)=>p(d,'none',{stroke,opacity,'stroke-width':width});
 r(0,0,800,320,'url(#sky)');
 r(110,22,580,164,'url(#window)',{stroke:'#3d5462','stroke-width':3});
 for(let i=0;i<18;i++){
 const x=120+i*32,h=40+((i*37)%86),y=183-h;
 r(x,y,24,h,i%2?'#152630':'#1c303c');
 for(let j=0;j<4;j++)if(y+10+j*17<180)r(x+5,y+10+j*17,3,7,i%3?'#46636a':'#a4845e',{opacity:.65});
 }
 for(const x of [112,254,400,546,688])r(x,18,8,174,'#0f1b24');
 r(105,17,590,7,'#50616b');r(105,185,590,9,'#354954');
 for(const x of [0,704]){
 r(x,0,96,214,'#182630');p('M'+x+' 0 h96 l-22 32 h-52Z','#293c47');
 r(x+16,28,64,140,'#101d27',{stroke:'#384c57'});
 r(x+26,42,5,111,'#5daaaa',{opacity:.65});r(x+37,56,28,8,'#354e57');
 for(let j=0;j<5;j++)r(x+37,77+j*12,29,3,'#314450');
 }
 r(0,195,800,125,'url(#floor)');
 for(let i=0;i<11;i++)line('M400 195 L'+(i*132-260)+' 320','#52707a',.28);
 for(const y of [212,235,268,310])line('M0 '+y+' H800','#47616c',.4);
 r(0,195,800,4,'#70b3b6',{opacity:.65});
 for(const x of [0,690])for(let i=0;i<6;i++)p('M'+(x+i*18)+' 296 h9 l-12 11 h-9Z','#907c4f',{opacity:.7});
 for(const x of [220,580])svg('ellipse',{cx:x,cy:275,rx:62,ry:9,fill:'#050a10',opacity:.68},scene);
 // Scene label, not a transient effect text.
 svg('text',{x:400,y:15,'text-anchor':'middle','font-size':9,'letter-spacing':3,fill:'#8eabb6'},scene).textContent='SECTOR 01 / TRANSIT DECK';
}
