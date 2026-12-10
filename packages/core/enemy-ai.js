import {DIRECTIONS,command} from '../contracts/index.js';
export function chooseEnemyAction(state,rng=Math.random) {
  if(state.winner||state.actor!=='enemy') return null;
  const roll=rng();
  if(!Number.isFinite(roll)||roll<0||roll>=1) throw new RangeError('Invalid RNG');
  return command(state.id,state.turn,'enemy','attack',DIRECTIONS[Math.floor(roll*DIRECTIONS.length)]);
}
