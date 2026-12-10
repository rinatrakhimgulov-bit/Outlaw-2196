// Experimental cumulative experience curve; no enemy auto-scaling.
export const MAX_LEVEL=20;
export const WIN_XP=25;
export function xpThreshold(level){
 if(!Number.isInteger(level)||level<1||level>MAX_LEVEL)throw new RangeError('Invalid level');
 return 25*(level-1)*level;
}
export function levelForXP(xp){
 if(!Number.isSafeInteger(xp)||xp<0)throw new RangeError('Invalid XP');
 let level=1;while(level<MAX_LEVEL&&xp>=xpThreshold(level+1))level++;
 return level;
}
export function baseStats(level){
 if(!Number.isInteger(level)||level<1||level>MAX_LEVEL)throw new RangeError('Invalid level');
 const n=level-1;
 return {hp:100+8*n,attack:22+6*n,armor:12+3*n,hitChance:.85};
}
export function progressInfo(xp){const level=levelForXP(xp);return {level,current:xp-xpThreshold(level),required:level===MAX_LEVEL?0:xpThreshold(level+1)-xpThreshold(level),max:level===MAX_LEVEL};}
