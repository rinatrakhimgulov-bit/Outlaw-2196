import {svg,createRig} from './rig.js';
import {idlePose,eventMotion,DURATION} from './motion.js';
export function createScene(host){
 const scene=svg('svg',{viewBox:'0 0 800 320',role:'img','aria-label':'Технологическая арена: герой слева, робот справа'},host);
 const defs=svg('defs',{},scene);
 const sky=svg('linearGradient',{id:'sky',x2:0,y2:1},defs);
 svg('stop',{offset:'0%','stop-color':'#111a2a'},sky);svg('stop',{offset:'100%','stop-color':'#26333c'},sky);
 svg('rect',{width:800,height:320,fill:'url(#sky)'},scene);
 for(let i=0;i<9;i++){const x=i*100-20;svg('path',{d:'M'+x+' 0 h52 l-18 205 h-42Z',fill:i%2?'#17232f':'#1c2b36'},scene);svg('rect',{x:x+14,y:24,width:3,height:140,fill:i%2?'#34545b':'#344250'},scene);}
 svg('rect',{x:0,y:208,width:800,height:112,fill:'#131e27'},scene);
 for(let i=0;i<9;i++)svg('path',{d:'M400 208 L'+(i*170-280)+' 320',stroke:'#273a44','stroke-width':1},scene);
 for(const y of [228,254,286,319])svg('path',{d:'M0 '+y+' H800',stroke:'#2d414b'},scene);
 svg('path',{d:'M0 207 H800',stroke:'#63a6a8','stroke-width':2,opacity:.6},scene);
 const rigs={hero:createRig(scene,'outlaw'),enemy:createRig(scene,'sentinel')};
 const fx=svg('g',{'pointer-events':'none'},scene);
 const beam=svg('path',{fill:'none','stroke-width':5,'stroke-linecap':'round',opacity:0},fx);
 const label=svg('text',{'font-family':'system-ui','font-size':24,'font-weight':800,'text-anchor':'middle',fill:'#fff',opacity:0},fx);
 let playing=null,raf=0,disposed=false,fallen=null;
 function frame(now){
 if(disposed)return;
 if(playing){
 const {event,start}=playing,m=eventMotion(event,now-start);
 rigs[event.actor].pose(m.actor);rigs[event.target].pose(m.target);
 if(m.contact&&m.flash>0&&['heal','power','guard'].includes(event.kind)){
 beam.setAttribute('opacity',0);label.setAttribute('x',m.actor.x);label.setAttribute('y',95);label.setAttribute('opacity',m.flash);label.setAttribute('fill',event.kind==='heal'?'#86e5a5':'#f4d28a');label.textContent=event.kind==='heal'?'+'+event.healing:event.kind==='power'?'УСИЛЕНИЕ':'ЩИТ';
 }else if(m.contact&&m.flash>0&&event.kind==='attack'){
 const y={up:132,center:174,down:224}[event.direction],x=m.actor.x+m.actor.facing*38,tx=m.target.x;
 beam.setAttribute('d','M'+x+' '+y+' Q'+((x+tx)/2)+' '+(y-28)+' '+tx+' '+y);
 beam.setAttribute('stroke',event.actor==='hero'?'#86f5eb':'#ff9679');beam.setAttribute('opacity',event.hit?m.flash:0);
 label.setAttribute('x',tx);label.setAttribute('y',y-22-(1-m.flash)*18);label.setAttribute('opacity',m.flash);label.setAttribute('fill',event.combo?'#f4d28a':'#e9f4f3');
 label.textContent=event.hit?(event.combo?'COMBO ':'')+'−'+event.damage:'ПРОМАХ';
 }else{beam.setAttribute('opacity',0);label.setAttribute('opacity',0);}
 if(m.done){if(event.kind==='attack'&&event.hp?.[event.target]===0)fallen=event.target;playing=null;beam.setAttribute('opacity',0);label.setAttribute('opacity',0);}
 }else for(const side of ['hero','enemy']){const p=idlePose(side,now);if(side===fallen){p.lean=-72;p.y=290;}rigs[side].pose(p);}
 raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
 return {play(event){playing={event,start:performance.now()};},reset(){playing=null;fallen=null;beam.setAttribute('opacity',0);label.setAttribute('opacity',0);},equip(side,skin){rigs[side].equip(skin);},dispose(){disposed=true;cancelAnimationFrame(raf);scene.remove();},duration:DURATION};
}
