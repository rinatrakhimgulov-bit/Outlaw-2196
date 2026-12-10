import {BESTIARY} from '../packages/world/bestiary.js';
import {newProfile,practice,beginEncounter,fighterFromProfile} from '../packages/world/player.js';
import {baseStats,xpThreshold} from '../packages/core/progression.js';
import {startBattle,applyAction,chooseEnemyAction} from '../packages/core/index.js';
import {command} from '../packages/contracts/index.js';
import {patterns,labRules} from '../packages/world/combat-lab.js';
function studyRng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function direction(s){const c=s.fighters.hero.combo,seq=patterns[0].sequence;for(let n=Math.min(c.length,seq.length-1);n>=0;n--)if(seq.slice(0,n).every((v,i)=>v===c[c.length-n+i]))return seq[n];return 'up';}
export function overdriveStudy(count=2000,seed=2196){
 const output=[];
 for(const enemy of BESTIARY){for(const boost of [false,true]){let wins=0,turns=0,unfinished=0;const now=1000000,level=enemy.level;const b=baseStats(level);let p={...newProfile(now),level,xp:xpThreshold(level),hp:b.hp,maxHp:b.hp};if(boost)p=practice(p,now,()=>0).profile;const q=beginEncounter(p,enemy.id,now).profile;for(let i=0;i<count;i++){const rng=studyRng((seed+Math.imul(i+1,2654435761))>>>0);let s=startBattle({id:q.active,hero:fighterFromProfile(q),enemy:enemy.stats,now:0,patterns,enemyPolicy:enemy.policy,rules:labRules});let n=0;while(!s.winner&&n<200){const a=s.actor==='hero'?command(s.id,s.turn,'hero','attack',direction(s)):chooseEnemyAction(s,rng);const z=applyAction(s,a,s.lastAt+1,rng);if(!z.ok)throw Error(z.reason);s=z.state;n++;}wins+=Number(s.winner==='hero');turns+=n;unfinished+=Number(!s.winner);}output.push({id:enemy.id,boost,wins,count,meanTurns:turns/count,unfinished});}}
 return output;
}
console.log(JSON.stringify(overdriveStudy(),null,2));
