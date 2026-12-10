// Battle-local consumables. No persistent inventory or economy.
export const EFFECTS=Object.freeze({
 food:Object.freeze({amount:15}),
 heal:Object.freeze({amount:30}),
 power:Object.freeze({multiplier:1.5}),
 guard:Object.freeze({multiplier:0.6})
});
export const DEFAULT_EFFECT_RULES=Object.freeze({healAmount:30,powerMultiplier:1.5,guardMultiplier:.6,guardAttempts:1});
export function effectRules(input={}){
 const rules={...DEFAULT_EFFECT_RULES,...input};
 if(!Number.isSafeInteger(rules.healAmount)||rules.healAmount<1||!Number.isFinite(rules.powerMultiplier)||rules.powerMultiplier<1||!Number.isFinite(rules.guardMultiplier)||rules.guardMultiplier<=0||rules.guardMultiplier>1||!Number.isSafeInteger(rules.guardAttempts)||rules.guardAttempts<1||rules.guardAttempts>10)throw new RangeError('Invalid effect rules');
 return {healAmount:rules.healAmount,powerMultiplier:rules.powerMultiplier,guardMultiplier:rules.guardMultiplier,guardAttempts:rules.guardAttempts};
}
export function createEffects(spec={}){
 const items={};
 for(const k of Object.keys(EFFECTS)){const n=spec[k]??0;if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid item count');items[k]=n;}
 return {items,power:false,guard:false,guardLeft:0};
}
export function canUse(f,kind){
 if(!Object.hasOwn(EFFECTS,kind)||f.items[kind]<=0)return false;
 return (kind==='heal'||kind==='food')?f.hp<f.maxHp:!f[kind];
}
export function useEffect(f,kind,rules=DEFAULT_EFFECT_RULES){
 if(!canUse(f,kind))throw new Error('Unavailable item');
 f.items[kind]--;
 if(kind==='heal'||kind==='food'){const amount=Math.min(f.maxHp-f.hp,kind==='food'?EFFECTS.food.amount:rules.healAmount);f.hp+=amount;return amount;}
 f[kind]=true;if(kind==='guard')f.guardLeft=rules.guardAttempts;return 0;
}
export function attackFactor(a,d,rules=DEFAULT_EFFECT_RULES){
 const factor=(a.power?rules.powerMultiplier:1)*(d.guard?rules.guardMultiplier:1);
 // Consumed by the next attempted attack, including a miss.
 a.power=false;if(d.guard){d.guardLeft=Math.max(0,d.guardLeft-1);d.guard=d.guardLeft>0;}return factor;
}
