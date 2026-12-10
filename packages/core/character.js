import {createEffects} from './effects.js';
export function fighter(spec) {
  for (const key of ['hp','attack','armor','hitChance']) {
    if (!Number.isFinite(spec[key])) throw new TypeError('Invalid '+key);
  }
  if (!Number.isInteger(spec.hp)||spec.hp<1||spec.attack<=0||spec.armor<0||spec.hitChance<0||spec.hitChance>1) throw new RangeError('Invalid stats');
  return {id:spec.id,maxHp:spec.hp,hp:spec.hp,attack:spec.attack,armor:spec.armor,hitChance:spec.hitChance,combo:[],...createEffects(spec.items)};
}
export function damage(attacker, defender, multiplier=1) {
  return Math.max(1,Math.round(attacker.attack*multiplier*100/(100+defender.armor)));
}
