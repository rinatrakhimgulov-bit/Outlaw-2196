// Translate a gesture to one direction, without calculating damage.
export function swipeDirection(dx,dy,minimum=24){
 if(Math.max(Math.abs(dx),Math.abs(dy))<minimum)return null;
 return Math.abs(dx)>=Math.abs(dy)?'center':dy<0?'up':'down';
}
