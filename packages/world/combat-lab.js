// Test-only fixtures, not production progression or lore.
export const hero={id:'outlaw',hp:100,attack:22,armor:12,hitChance:0.85};
export const enemy={id:'sentinel',hp:100,attack:20,armor:15,hitChance:0.80};
export const patterns=[{id:'crush',sequence:['up','up','down','center'],multiplier:2}];

// Experimental loadouts for interactive lab; baseline fixtures above stay unchanged.
export const labHero={...hero,items:{heal:2,power:1,guard:1}};
export const labEnemy={...enemy,items:{heal:1,power:1,guard:1}};

// Candidate only: stronger effects compensate for spending a full turn.
export const labRules={healAmount:30,powerMultiplier:2.5,guardMultiplier:.35,guardAttempts:2};
