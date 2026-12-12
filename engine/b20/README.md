# B20 — PixiJS character rig experiment

Status: isolated foundation, not wired into the production game. No visual or device test yet.

Keep B19.3 and the main branch intact. Keep existing HTML UI, combat rules, saved item IDs, enemies and campaign. Replace only visual adapters after acceptance.

## Dependency
Run npm install in this directory. PixiJS 8.23.0 is pinned; upstream MIT license: https://github.com/pixijs/pixijs . For the standalone HTML build, bundle locally rather than requiring a CDN at runtime.

## Rig
Create a Pixi Application and initialize WebGL; add createCharacterRig(PIXI).root to its stage. Preload transparent textures. setSlot accepts only leaf art slots: back, legs, feet, torso, leftHand, upperArm, forearm, palmRear, weapon, fingersFront, head, helmet, accessory. Do not call it on structural joint containers. All joint offsets are local to their parent, angles in radians. Use setPose for shoulder, elbow and wrist. setGrip uses authored weapon grip pixels, matching rear palm and foreground fingers, and a wrist-local socket. Closed helmets hide the separate head layer; helmet art must include a correct silhouette. Do not use the flattened full-body art as the modular base without removing the overlapping body regions. A separate head/neck treatment is required for closed helmets.

## Migration
B19.3 already has visualPorts and arsenalProfile. First prepare one realistic hero in front and combat views: separate head, torso, legs, shoes, arms, fingers, cape and helmet. Reuse original art where possible. Calibrate matching hand poses for swords, axes, clubs and other families. Introduce the new profile adapter behind a feature flag; later migrate the battle adapter. Existing battle timing and damage stay unchanged.

## Acceptance
- Sword handle genuinely enclosed by fingers in front and side views, including during swing.
- Closed helmet covers face; removing helmet restores original head.
- Cape, gloves, boots and armor change independently with no duplicated or floating parts.
- No visual regression versus approved art; no fake 360 rotation. Front view is sufficient.
- Test on real iPhone Safari / Telegram WebView, record results and retain fallback.
- Do not merge until these checks pass. No 3D migration planned.
