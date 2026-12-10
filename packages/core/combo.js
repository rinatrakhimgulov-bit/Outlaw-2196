// Experimental rules; not final balance. Sequence spans the actor's own turns.
export function advanceCombo(history,direction,patterns) {
  const max=Math.max(1,...patterns.map(p=>p.sequence.length));
  const next=[...history,direction].slice(-max);
  const match=patterns.filter(p=>p.sequence.length<=next.length&&p.sequence.every((d,i)=>d===next[next.length-p.sequence.length+i])).sort((a,b)=>b.sequence.length-a.sequence.length)[0];
  return {history:match?[]:next,match:match??null};
}
