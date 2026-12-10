import {svg,createRig} from './rig.js';
import {idlePose,eventMotion,DURATION} from './motion.js';
import {drawArena} from './arena.js';
import {createVfx} from './vfx.js';
export function createScene(host){
 const scene=svg('svg',{viewBox:'0 0 800 320',role:'img','aria-label':'Технологическая арена: герой слева, робот справа'},host);
 drawArena(scene);
 const rigs={hero:createRig(scene,'outlaw'),enemy:createRig(scene,'sentinel')};
 const fx=createVfx(scene);
 let playing=null,raf=0,disposed=false,fallen=null;
 function frame(now){
 if(disposed)return;
 if(playing){
 const {event,start}=playing,m=eventMotion(event,now-start);
 rigs[event.actor].pose(m.actor);rigs[event.target].pose(m.target);fx.draw(event,m);
 if(m.done){if(event.kind==='attack'&&event.hp?.[event.target]===0)fallen=event.target;playing=null;fx.hide();}
 }else for(const side of ['hero','enemy']){const p=idlePose(side,now);if(side===fallen){p.lean=-72;p.y=290;}rigs[side].pose(p);}
 raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
 return {play(event){playing={event,start:performance.now()};},reset(){playing=null;fallen=null;fx.hide();},equip(side,skin,weapon='basic'){rigs[side].equip(skin);rigs[side].equipWeapon(weapon);},dispose(){disposed=true;cancelAnimationFrame(raf);scene.remove();},duration:DURATION};
}
