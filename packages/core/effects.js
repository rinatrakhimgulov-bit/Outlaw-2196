// Battle-local consumables. No persistent inventory or economy.
export const EFFECTS=Object.freeze({
 heal:Object.freeze({amount:30}),
 power:Object.freeze({multiplier:1.5}),
 guard:Object.freeze({multiplier:0.6})
});
export function createEffects(spec={}){
 const items={};
 for(const k of Object.keys(EFFECTS)){const n=spec[k]??0;if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid item count');items[k]=n;}
 return {items,power:false,guard:false};
}
export function canUse(f,kind){
 if(!Object.hasOwn(EFFECTS,kind)||f.items[kind]<=0)return false;
 return kind==='heal'?f.hp<f.maxHp:!f[kind];
}
export function useEffect(f,kind){
 if(!canUse(f,kind))throw new Error('Unavailable item');
 f.items[kind]--;
 if(kind==='heal'){const amount=Math.min(f.maxHp-f.hp,EFFECTS.heal.amount);f.hp+=amount;return amount;}
 f[kind]=true;return 0;
}
export function attackFactor(a,d){
 const factor=(a.power?EFFECTS.power.multiplier:1)*(d.guard?EFFECTS.guard.multiplier:1);
 // Consumed by the next attempted attack, including a miss.
 a.power=false;d.guard=false;return factor;
}
