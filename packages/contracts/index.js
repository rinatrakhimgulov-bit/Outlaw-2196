/** Combat protocol v1. All times are integer milliseconds. */
export const VERSION = 1;
export const DIRECTIONS = Object.freeze(['up','center','down']);
export const SIDES = Object.freeze(['hero','enemy']);
export const other = side => side === 'hero' ? 'enemy' : 'hero';
export function command(battleId, turn, actor, kind, direction) {
  return {version:VERSION,battleId,turn,actor,kind,...(kind==='attack'?{direction}:{})};
}
