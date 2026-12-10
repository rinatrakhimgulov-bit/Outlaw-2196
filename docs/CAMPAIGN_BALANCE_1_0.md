# Integration & Balance 1.0 — campaign pilot (2026-12-10)

## Protocol
Baseline is actual 0.9 combat, activity, profile, shop and equipment rules. No production balance changes. 320 independent simulated seven-day profiles: two timing/training regimes × two session durations × with/without food × with/without Overdrive × 20 seeds per cell. New profile level 1, 100 CR, no consumables; all five enemies open. Each day starts 24h after previous scheduled start. Highest enemy level <= hero level, step down one tier when base HP <65%. Upgrade weapon/armor when available with 20 CR reserve. Food strategy buys/eats rations when missing >=15 HP; no-food strategy uses free emergency recovery after defeat. No in-battle consumables. Hero follows combo, enemy uses catalog policy. Training actual accepted strikes one per second with independent seeded RNG, not direct grant. Save/reload at day boundaries, settle every action, validate profile and wallet ledger after fights. End when time allowance is near or energy insufficient; does not wait for regeneration after energy depletion, so ordinary 120-minute arms stop early. A started battle may extend session beyond nominal end; 60s start buffer is not hard deadline. Timing assumptions are not observed real player durations. No real players or long-term economy; current 20-level cap and five enemies are provisional.

Fast: 2s/action, 10s transition, fixed session-start training even if 24h cooldown still running (shows average 5.9 grants in seven days). Slow: 5s/action, 20s transition, waits until cooldown becomes eligible before training within session; average 7 grants. Slow result differs in both timing AND scheduling, not isolated causal effect. Reproducible command npm run balance:campaign. Executed using exact standalone JS modules from baseline and JSON clone of state; all runs completed ledger checks, no unfinished battles. Total 159667 battles, 320 simulated profiles.

## Fast results (means per profile, 20 per cell)
| Session | Food | Boost | Battles | Win % | Day1 level | Day7 XP | CR | Food CR | Gear CR | Rest count | Grants |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|30m|yes|no|140|94.50|5.70|20479.75|8996.10|2800|305|7.70|0|
|30m|yes|yes|370.85|99.93|17.00|65764|34177.50|3835.50|305|0.25|5.90|
|30m|no|no|140|72.04|4.00|10670.50|6219.90|0|305|38.90|0|
|30m|no|yes|455.35|89.76|13.35|55048.75|32037.70|0|305|46.60|5.90|
|120m|yes|no|140|94.50|5.70|20479.75|8996.10|2800|305|7.70|0|
|120m|yes|yes|1680.55|100|20|314654.50|165357|16750.50|305|0|5.90|
|120m|no|no|140|72.04|4.00|10670.50|6219.90|0|305|38.90|0|
|120m|no|yes|2106|90.22|20|273893.25|159222.20|0|305|205.90|5.90|

## Slower results (means per profile, 20 per cell)
| Session | Food | Boost | Battles | Win % | Day1 level | Day7 XP | CR | Food CR | Gear CR | Rest count | Grants |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|30m|yes|no|147|94.76|5.75|21809.75|9649.35|2916.75|305|7.70|0|
|30m|yes|yes|142.65|100|8.75|22453.50|11531.25|1407.25|305|0|7|
|30m|no|no|146.75|72.57|4.00|11544.50|6727.40|0|305|40|0|
|30m|no|yes|167.15|89.38|6.65|17023.75|9938.70|0|305|17.70|7|
|120m|yes|no|147|94.76|5.75|21809.75|9649.35|2916.75|305|7.70|0|
|120m|yes|yes|857.45|100|20|158265.50|83120.75|8445.75|305|0|7|
|120m|no|no|146.75|72.57|4.00|11544.50|6727.40|0|305|40|0|
|120m|no|yes|1055.85|90.21|20|134788.75|78380.20|0|305|103.40|7|

319/320 reached level 20 by day 7. All 20 in both 120-minute bonus arms of both timing regimes reached level 20 on day 1 (mean exactly 20, cap 20). In slow food arms bonus at 30 min gives ~3% more XP, ~19.5% more ending CR, fewer fights, while at 120 min gives ~7.26x XP, ~8.61x ending CR; ordinary arms stop on energy, so these are policy comparisons, not pure bonus factor. Food improves win rate and final XP/credits across all matched conditions; free recovery is not a superior strategy on measured objectives, though no-food bonus arms have many more battles and lower spending. Free recovery may still make defeat too cheap. Current gear investment tops out at 305 CR and all progression arms obtain it; accumulating CR after equipment cap has limited purpose. This is not a validated production economy and does not demonstrate that a 20-level cap is inherently wrong. Do not nerf Overdrive without agreed pacing; user's intended strong free bonus remains intact.

## Decisions and next steps
1. Keep actual game version 0.9 unchanged until integration check and target pacing decisions. 1.0 is a research milestone, not a released build.
2. Keep open bestiary, swipe combat, backpack and free two-hour Overdrive. No XP multiplier.
3. Next controlled experiments: different progression curves and higher-level catalog/reward sinks; compare free defeat recovery with reasonable alternative, test slower and irregular play, actual in-fight consumable usage. Never impose level gates on enemy choice. Longer horizon needed after economy expanded.
4. Introduce first expedition using random-events and loot only after baseline is stable. Server authority and actual iPhone remain untested.
5. Tests campaign.test.js add three reproducible checks. CI status separate.
