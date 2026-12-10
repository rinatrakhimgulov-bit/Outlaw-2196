import {createScene} from '../../packages/art/scene.js';
import {swipeDirection} from '../../packages/art/input.js';
import {advanceCombo} from '../../packages/core/combo.js';
import {patterns} from '../../packages/world/combat-lab.js';
export function createTrainingController({isVisible,onStrike,getLook}){
 const host=document.getElementById('training-stage'),status=document.getElementById('training-hit'),scene=createScene(host);
 let gesture=null,combo=[],busy=0,serial=0;
 function reset(){gesture=null;combo=[];busy=0;serial=0;scene.reset();const look=getLook();scene.equip('hero',look.armor,look.weapon);scene.equip('enemy','sentinel');status.textContent='Проведи пальцем по сцене';}
 host.addEventListener('pointerdown',e=>{if(!isVisible()||!e.isPrimary||performance.now()<busy)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointercancel',()=>gesture=null);
 host.addEventListener('pointerup',e=>{
  const g=gesture;gesture=null;if(!g||g.id!==e.pointerId||!isVisible()||performance.now()<busy)return;
  const direction=swipeDirection(e.clientX-g.x,e.clientY-g.y);if(!direction)return;
  const r=onStrike();if(!r.ok)return;
  const next=advanceCombo(combo,direction,patterns);combo=next.history;serial++;
  scene.play({actor:'hero',target:'enemy',kind:'attack',direction,hit:true,combo:next.match?.id??null,damage:0,hp:{hero:100,enemy:100}});
  busy=performance.now()+scene.duration;
  status.textContent=r.granted?'OVERDRIVE АКТИВИРОВАН':(next.match?'КОМБО! · ':'')+'Удар '+serial+' · '+(combo.map(d=>({up:'↑',center:'→',down:'↓'}[d])).join(' ')||'—');
 });
 return {reset};
}
