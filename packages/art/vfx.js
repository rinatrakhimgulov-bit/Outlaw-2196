import {svg} from './rig.js';
export function createVfx(scene){
 const group=svg('g',{'pointer-events':'none'},scene);
 const arc=svg('path',{fill:'none','stroke-width':6,'stroke-linecap':'round',opacity:0},group);
 const sparks=Array.from({length:8},()=>svg('path',{fill:'none','stroke-width':2,'stroke-linecap':'round',opacity:0},group));
 const ring=svg('ellipse',{rx:58,ry:84,fill:'none','stroke-width':3,opacity:0},group);
 const label=svg('text',{'font-family':'system-ui','font-size':24,'font-weight':800,'text-anchor':'middle',fill:'#fff',opacity:0},group);
 const hide=()=>{for(const e of [arc,...sparks,ring,label])e.setAttribute('opacity',0);};
 function draw(event,m){
  hide();if(!m.contact||m.flash<=0)return;
  const opacity=m.flash;
  if(['food','heal','power','guard'].includes(event.kind)){
   const color=(event.kind==='heal'||event.kind==='food')?'#86e5a5':event.kind==='power'?'#f4d28a':'#82b9ff';
   ring.setAttribute('cx',m.actor.x);ring.setAttribute('cy',182);ring.setAttribute('stroke',color);ring.setAttribute('opacity',opacity*.85);
   label.setAttribute('x',m.actor.x);label.setAttribute('y',85-15*(1-opacity));label.setAttribute('fill',color);label.setAttribute('opacity',opacity);
   label.textContent=(event.kind==='heal'||event.kind==='food')?'+'+event.healing:event.kind==='power'?'УСИЛЕНИЕ':'ЩИТ';return;
  }
  if(event.kind!=='attack')return;
  const y={up:132,center:174,down:224}[event.direction]??174;
  const x=m.actor.x+m.actor.facing*38,tx=m.target.x,dir=m.actor.facing,heavy=Boolean(event.combo);
  const color=heavy?'#ffe09b':event.actor==='hero'?'#86f5eb':'#ff9679';
  if(event.hit){
   const bend={up:-53,center:-12,down:37}[event.direction]??0;
   arc.setAttribute('d','M'+x+' '+(y-bend/2)+' Q'+((x+tx)/2)+' '+(y+bend)+' '+tx+' '+y);
   arc.setAttribute('stroke',color);arc.setAttribute('stroke-width',heavy?11:5);arc.setAttribute('opacity',opacity);
   for(let i=0;i<sparks.length;i++){
    const a=i*Math.PI/4+.2,rad=(heavy?55:32)*(1-opacity)+8;
    const dx=Math.cos(a)*rad,dy=Math.sin(a)*rad;
    sparks[i].setAttribute('d','M'+(tx+dx*.5)+' '+(y+dy*.5)+' L'+(tx+dx)+' '+(y+dy));
    sparks[i].setAttribute('stroke',color);sparks[i].setAttribute('opacity',opacity*.9);
   }
  }
  label.setAttribute('x',tx);label.setAttribute('y',y-26-(1-opacity)*22);label.setAttribute('opacity',opacity);
  label.setAttribute('fill',event.hit?color:'#d2dbe1');
  label.textContent=event.hit?(heavy?'COMBO ':'')+'−'+event.damage:'ПРОМАХ';
 }
 return {draw,hide};
}
