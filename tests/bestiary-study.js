import {BESTIARY} from '../packages/world/bestiary.js';
import {newProfile,buyGear,equipGear,fighterFromProfile} from '../packages/world/player.js';
import {xpThreshold,baseStats} from '../packages/core/progression.js';
import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {patterns,labRules} from '../packages/world/combat-lab.js';
function bestiaryRng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function studyProfile(level,gear){let p={...newProfile(),level,xp:xpThreshold(level),hp:baseStats(level).hp,maxHp:baseStats(level).hp,credits:1000};if(gear){for(const id of level>=5?['arcBlade','aegisArmor']:level>=2?['pulseBlade','tacticalArmor']:[])p=equipGear(buyGear(p,id).profile,id).profile;}return p;}
function studyDirection(s){const c=s.fighters.hero.combo;const pattern=patterns[0].sequence;for(let n=Math.min(c.length,pattern.length-1);n>=0;n--)if(pattern.slice(0,n).every((v,i)=>v===c[c.length-n+i]))return pattern[n];return 'up';}
export function bestiaryStudy(count=2000,seed=2196){return BESTIARY.flatMap(e=>[false,true].map(gear=>{const p=studyProfile(e.level,gear);let wins=0,unfinished=0,turns=0;for(let i=0;i<count;i++){const rng=bestiaryRng((seed+Math.imul(i+1,2654435761))>>>0);let s=startBattle({id:'study',hero:fighterFromProfile(p),enemy:e.stats,now:0,patterns,enemyPolicy:e.policy,rules:labRules});let n=0;while(!s.winner&&n<200){const a=s.actor==='hero'?command(s.id,s.turn,'hero','attack',studyDirection(s)):chooseEnemyAction(s,rng);const r=applyAction(s,a,s.lastAt+1,rng);if(!r.ok)throw Error(r.reason);s=r.state;n++;}wins+=Number(s.winner==='hero');unfinished+=Number(!s.winner);turns+=n;}return {enemy:e.id,level:e.level,gear,count,seed,wins,unfinished,meanTurns:turns/count};}));}
