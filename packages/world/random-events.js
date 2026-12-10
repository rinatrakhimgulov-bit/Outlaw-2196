/*
MIT License

Copyright (c) 2026 Arif Enes Aydin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// Weighted selection adapted from Medieval Quest, system.js Util.weightedPick.
// Copyright (c) 2026 Arif Enes Aydin, MIT; see third-party/medieval-quest-MIT.txt.
// OUTLAW changes: explicit RNG, validation, zero-weight exclusion, empty result.
export function checkedRoll(rng){
 if(typeof rng!=='function')throw new TypeError('RNG required');
 const value=rng();
 if(!Number.isFinite(value)||value<0||value>=1)throw new RangeError('RNG must return [0,1)');
 return value;
}
export function weightedPick(entries,weightOf,rng){
 if(!Array.isArray(entries)||typeof weightOf!=='function')throw new TypeError('Invalid event pool');
 const pool=entries.map(entry=>{const weight=weightOf(entry);if(!Number.isFinite(weight)||weight<0)throw new RangeError('Invalid weight');return {entry,weight};}).filter(e=>e.weight>0);
 const total=pool.reduce((sum,e)=>sum+e.weight,0);
 if(!Number.isFinite(total))throw new RangeError('Weight overflow');
 if(!pool.length)return null;
 let roll=checkedRoll(rng)*total;
 for(const {entry,weight} of pool){if(roll<weight)return entry;roll-=weight;}
 return pool.at(-1).entry;
}
// Pure selector: caller commits a resolved event only once. No game state mutation.
export function selectWorldEvent(events,counts,rng){
 if(!Array.isArray(events)||!counts||typeof counts!=='object')throw new TypeError('Invalid exploration state');
 const ids=new Set();
 const pool=events.filter(e=>{
  if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)||!Number.isFinite(e.weight)||e.weight<0)throw new RangeError('Invalid event');
  ids.add(e.id);
  if(e.maxVisits!==undefined&&(!Number.isSafeInteger(e.maxVisits)||e.maxVisits<0))throw new RangeError('Invalid visit limit');
  const visits=Object.hasOwn(counts,e.id)?counts[e.id]:0;
  if(!Number.isSafeInteger(visits)||visits<0)throw new RangeError('Invalid visit count');
  return e.maxVisits===undefined||visits<e.maxVisits;
 });
 return weightedPick(pool,e=>e.weight,rng);
}
