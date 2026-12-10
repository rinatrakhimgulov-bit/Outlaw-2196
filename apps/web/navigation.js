// Explicit screen graph. Combat results return to their source, not a new battle.
const edges={hub:['arena','shop','inventory','chat','profile','bestiary','training','expedition'],arena:['hub','battle'],battle:['result'],result:['arena','expedition'],shop:['hub'],inventory:['hub'],chat:['hub'],profile:['hub'],bestiary:['hub'],training:['hub'],expedition:['hub','battle']};
export function nextScreen(current,target){return edges[current]?.includes(target)?target:current;}
