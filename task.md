# Shooting Range prototype
- Approved: playable web prototype, all 50 requested weapons; dark/orange design; local guest saves.
- Build: data-driven weapon roster; procedural 3D models and synthesized audio; range simulation; responsive workstation UI.
- Screens: range, locker, workbench, stats, settings.
- Verify: weapon counts, attachment compatibility, save validation, build, browser interaction and mobile layout.
- Limitations: procedural models/audio, no Google/cloud saves or production asset pack.
- Complete: web server running on assigned port 4200; production build and lint passed.
- Tests: 9 unit tests, 290 assertions passed. Browser verified one fired/scored weapon in each of all seven categories; 50 locker entries; reload/automatic fire; all five mode selections; attachment restrictions; persisted settings/loadouts; help/Escape; mobile touch layout without horizontal overflow. No browser runtime errors.
- Data exports: public/data/weapons.json and public/data/attachment-compatibility.json. Weapon balance sheet downloadable from locker.

## Roster and licensed asset upgrade
- Replace roster with user's exact 50 slots; repeated Vector/M249/M82B retain independent IDs. Final group is Special weapons with actual kinds.
- No source-game names in website copy or data.
- Verified sources: 3dmodelscc0 CC0 pack, BoQsc GLB conversions; Casti_131 low-poly modern weapons CC BY 3.0; individually licensed Commons photos.
- Downloaded GLBs normalized/converted; textured models use 1024px textures. Imported assets used in gameplay and orbit-enabled workbench; schematic fallback only when missing or failed.
- Every model/photo carries identity, exact/family status, source, author, license and modification notice. Settings has per-slot coverage and missing-asset filters.
- Photos: original download rate-limited; supported thumbnail sizes worked for 29 unique photos. Unverified/unavailable photos remain schematic, not mislabeled.
- Coverage: 16/50 downloaded 3D slots (12 unique models), including 2 detailed textured models; 35/50 photo slots (29 unique photos). Missing 3D: 34 slots; missing detailed 3D: 48 slots; missing photos: 15 slots.
- Verified model assembly and forward orientation visually; fixed AK orientation. Added environment reflections and portrait viewport fit. New guest default is textured AK47.
- Verification: build and lint passed; 9 unit tests / 290 assertions passed. Browser verified all 12 unique downloaded models render in workbench and fire in gameplay; all 50 distinct roster slots fired and scored; duplicate IDs and persistent stats verified; photo loads, asset filters, correct special types/attachment restrictions, mobile no overflow, no runtime errors.
- Updated public weapons, attachment compatibility, asset library and per-slot asset status JSON.
- Ready for delivery; remaining unlicensed/unavailable exact detailed models are explicitly flagged rather than substituted silently.
 
## Approved combat expansion
- Keep paper/steel target practice; add separate Combat waves mode in existing Three.js range.
- Both character styles: licensed CC0 realistic-proportioned low-poly human rig and original stylized black tactical opponents. No photorealism claim.
- Human source: orange-juice-games / BoQsc Godot-3D-Male-Base-Mesh. Downloaded source GLB, original rifle-hold pose/Walk animation exported with Blender to public/models/combat/human-black.glb.
- Implemented moving armed characters, return-fire tracers, health, cover/strafe/dodge, waves, non-graphic defeat, restart; original target practice preserved.
- Complete: realistic-proportioned rig visually inspected from front and side; Walk clip verified loaded, ~1.99m including helmet. Refined black outfit, neckline and rifle grip height. Source/license and honest limitations shown in Settings and public/data/combat-assets.json.
- Verification: production build and lint passed; 10 unit tests / 295 assertions passed. Combat browser verified both styles render, return-fire health loss, cover blocks damage, enemy hits/defeats score, dodge avoids aimed tracer, pause freezes, waves advance, game-over/restart, paper practice still scores, responsive mobile touch controls and no runtime errors.
- Regression browser: all 12 imported weapon models rendered/fired, all 50 roster slots fired/scored, licensed photos and coverage filters, attachment restrictions and persisted stats passed. Parallel heavy browser runs timed out from resource contention; rerun sequentially passed.
- Assigned server remains live at port 4200; character GLB HTTP 200. Ready for updated website delivery.
 
## Indoor realism / locker animation / firing effects
- User approved more realistic indoor range and animated 3D locker previews with clearly labeled schematics where licensed models are absent.
- Plan: new room surface/detail module; single shared WebGL renderer feeding visible locker canvases (avoid 50 WebGL contexts); persistent Shift+L latch independent of mouse release/reload; original projectile/muzzle/smoke/casing effects; higher pixel density and target clarity.
- Implemented: original concrete textures, acoustic wall panels/ceiling baffles, steel rails, expansion joints, firing mat/partition trim, overhead light pools and shadows. Sharper 1024×1280 paper target maps and thicker contrasting rings.
- Locker: 50 animated turntables with 2× canvas resolution and larger model framing; 16 imported slots/34 clearly labeled procedural slots. A single persistent offscreen renderer serves only visible cards; reduced-motion preferences are respected. Existing photo assets/credits remain available elsewhere.
- Scope: Shift+L (or explicit scope button / Z) latches ADS through firing, reload, left/right mouse release, blur and weapon equip. Second toggle exits; repeated keydown ignored. Added scope lens/reticle, tooltip and tutorial, mobile persistent scope control.
- Effects: barrel location resolved from model vertices; muzzle flash/smoke, outgoing tracer and brass casing ejection with bounded cleanup. Bow/crossbow omit firearm flash/casings. Cosmetic steps capped so brief effects remain visible on slower devices.
- Performance: merged room-detail batches, skip hidden/paused range rendering, retain one gallery context across navigation, static shadow caching with bounded dynamic updates. Initial software-renderer regression timed out; optimized and rerun with a bounded longer suite.
- Verified: realism browser checks (scope firing/reload/repeat/toggle, effect lifecycle, animated imported/schematic cards, mobile, no runtime errors); all 50 slots fired/scored and persisted; all 12 unique imported models rendered in locker/workbench and fired; missing-asset filters and attachment restrictions preserved; both combat styles, return fire, cover, dodge, pause, waves, restart and practice regression passed.
- Build/lint and 10 unit tests / 295 assertions passed. Final website delivery pending.

## Full custom 3D locker
- User approved original custom approximations for missing detailed models.
- Preserved detailed licensed AK47/M4A1 in locker. Other 48 slots now use original rounded, multi-material 3D display geometry with category/weapon-specific barrel, furniture, magazines, optics, cylinders, bow limbs and rotary barrels. Duplicated roster entries remain independent slots.
- Locker labels distinguish custom approximations from licensed models; existing gameplay/workbench models and asset provenance records remain unchanged.
- Batched meshes by material, normalized indexed geometry before merging, retained shared animated renderer and reduced-motion behavior.
- Verified production build/lint and 10 unit tests/295 assertions; browser all 50 previews contain rendered pixels, animation changes frames, correct custom/licensed labels, scope/effects regression and responsive mobile, no runtime errors. Representative screenshots visually inspected. Original custom models are stylized approximations, not equivalent to textured manufacturer models.

## Curated textured roster — supersedes custom roster
- User approved fewer than 20 additions rather than procedural substitutes. Active roster: Luger, Makarov, AK47, M4A1, Grease Gun M3, Suomi KP, Pump Shotgun, Scoped Rifle. Eight total / six additions, all detailed textured CC0 models. Generic shotgun/rifle explicitly labeled.
- Removed procedural placeholders from locker, workbench and firing view. Preserved AK/M4 saved IDs; retired loadouts pruned without clearing stats. Source pistol spare magazines omitted for assembled display; Luger forward orientation corrected.
- Verification pending final regression runs.

- Final verification passed: eight textured models rendered/fired with color/normal maps; locker/workbench, scope/effects, mobile and combat regression. Fixed combat opponent weapon lookup to stable M4A1 name. Build/lint and 11 unit tests / 94 assertions passed; server HTTP 200.

## Approved 28-gun expansion and passive live targets
- Keep current eight saved IDs; add 20 distinct licensed Quaternius low-poly designs with honestly labeled source-color baked textures. No manufacturer identity claims.
- Pointer-follow / camera-look aim selector. Gun points at cursor aim point. Passive stationary/moving black rifle-holding commandos selectable under Target type, separated from hostile combat.
- Verification in progress.

- Final verification: all 28 unique licensed model paths rendered in animated locker/workbench and fired, actual color textures checked. Both aim modes tested including gun/cursor alignment; stationary/moving live targets tested with no incoming shots or health loss over 30 simulated seconds, actual hits, saved settings and mobile layout. Existing scope/effects and hostile combat regression suites passed. Licensed M4A1 now used for commando-held rifles.
- Quality disclosure: original eight detailed imports retained; 20 Quaternius low-poly generic designs use baked source-color textures, not detailed manufacturer textures. Source https://quaternius.com/packs/ultimategun.html explicitly CC0.

## Detailed-only roster — supersedes 28-gun expansion
- Latest quality requirement: keep the eight detailed textured models; remove all 20 lower-detail weapon designs from selection, asset records and public roster. No new low-poly substitutes.
- Preserve IDs, attachments, pointer-follow/camera-look aiming and stationary/moving live commandos with licensed M4A1 rifles. Generic shotgun/rifle identity remains disclosed.
- Verification in progress.

- Final verification passed: all eight models render and fire with color + normal maps; zero missing detailed models; retired low-poly save selection falls back safely. Pointer-follow/camera-look, passive live targets, scope/effects, mobile and hostile combat suites passed without runtime errors. Build/lint and 12 unit tests / 108 assertions passed.

## Expansion preview gate
- Target about 50 additions, custom approximations permitted by user. First create seven interactive category samples and existing AK/M4 comparisons.
- Do not bulk-add before user approves preview. Preserve eight-gun game and aiming/live-target features.
- Preview verified: seven custom samples and two imported comparisons load in rotatable viewer; desktop/mobile layout and unchanged eight-gun locker checked, no runtime errors. Restarted dev server after discovering stale transformed module; reran strict status checks and inspected rendered AKM screenshot. Build/lint and 12 unit tests passed. Custom samples remain noticeably simplified compared with detailed imports; user approval required, no bulk additions yet.

## Quality-only candidate research
- Reject prior seven custom samples; quantity secondary. OpenGameArt Benelli lacks textures; simple Crossbow lacks required detail; do not add them. Existing source pack has no unused requested gun/bow other than flare gun, not included.
- Downloaded CC0 Revolver Game Asset by loafbrr_1 (https://opengameart.org/content/revolver-game-asset), 1K color/normal/metallic/roughness textures, source reports 4028 triangles. Converted assembled static revolver only to GLB, detached ammo props removed. Preview gate, active roster unchanged.
- Verified revised review: AK47, M4A1 and authored-texture revolver load; desktop/mobile, unchanged eight-gun locker, no runtime errors. Inspected revolver screenshot: shaped cylinder/frame, trigger/hammer and textured grip visible. Build/lint and 12 unit tests/108 assertions passed. Await candidate quality approval; no new active guns or bows yet.

## Approved detailed revolver addition
- User approved imported six-shot revolver quality; add to active roster (nine total), retaining all prior IDs and functionality. CC0 authored textures, no schematic/custom substitutes. This is the minimum quality for future additions. Bow/crossbow models not yet verified.
- Verification in progress.
- Final verification: all nine textured models render in locker/workbench and fire with actual color/normal maps. Both aiming modes, live commandos, scope/reload/effects, mobile and hostile combat regressions passed without runtime errors. Effects test initially saw an older lingering tracer; explicitly aged prior effects before checking new shot, then passed. Build/lint and 12 unit tests/118 assertions passed.

## Missions
- Separate Missions tab, existing industrial dark/orange visual language. One red-centered numbered board, 10 sequential goals (50–500), unlimited shots and local completion saves. Separate engine/settings so ordinary range and stats remain unchanged.

- Missions verified: real shots complete all ten objectives; ring scores 10/6/0, pause, sequential unlocks, local persistence, scope/reload, mobile layout, nine-gun locker and Range navigation. Build/lint and 14 tests (133 assertions) passed.

## Dual mission options
- Target shooting preserves existing ten-level progress. Defense shooting adds separate ten-level saved progression: survive armed attackers and protect a position (100 integrity, 25 lost per breach), defeat 3–21 enemies. Reuse licensed actors/combat controls; both threats operate together.

- Dual mission options verified: both threats, cover/damage, advancing attackers, breach failure/retry, actual shots, all ten defense unlocks, independent persistence and mobile. Target missions and existing combat browser regressions passed. Build/lint and unit tests passed.

## Further detailed locker expansion
- Quality-only: five additional distinct authored-texture imports under CC0/CC BY 4.0 (Scorpion-inspired SMG, Silent Nail Gun, Hunting Rifle, Lee Enfield, Flare Gun). Preserve all existing IDs and missions. Credits on each asset; no procedural aliases or flat icons. Verify rendered geometry/textures/orientation before final inclusion.
- Final active expansion is three additions / twelve total: Silent Nail Gun (Pavel Kutejnikov, CC BY 4.0), Hunting Rifle and Lee Enfield (Lucian Pavel, CC0). Withheld exploded Scorpion SMG and break-open flare gun because assembled firing poses were not verified. No aliases or schematic substitutes added. Corrected hunting/Lee forward orientation.
- Build/lint and 14 unit tests / 157 assertions passed. Twelve-model browser suite reached completion before the chained mission test timed out; separate final browser run verified all three new models render in rotating locker/workbench and fire with color+normal maps and >500 vertices, twelve-slot coverage, handgun restrictions and mobile with no runtime errors. Final mission browser regression timed out, so no new mission verification claim; mission code unchanged.

## Additional detailed imports
Research found Lucian Pavel CC0 PBR Flamethrower, Pavel Kutejnikov CC BY 4.0 Double-barreled machine gun, Lotnik CC BY 3.0 textured Beretta 92. Inspect rendered assembled poses and detail before final inclusion; preserve twelve existing saved IDs.
- Final inclusion: all three candidates accepted after visual inspection of assembled textured meshes. Locker now fifteen distinct detailed imports: Beretta 92 (Lotnik, CC BY 3.0, authored photo-based diffuse/specular maps), Double-barreled Machine Gun (Pavel Kutejnikov, CC BY 4.0, PBR maps), Flamethrower (Lucian Pavel, CC0, PBR maps). Credits and downloads included. Flamethrower uses simulated sandbox projectile firing, explicitly disclosed; no continuous flame mechanic claimed.
- Verified all fifteen models render in animated locker/workbench and fire, actual authored texture maps and >500 mesh vertices, coverage filters, handgun attachment restrictions and mobile with no runtime errors. New model orientations visually inspected. Existing twelve IDs preserved; 14 unit tests / 186 assertions pass, build and lint pass. Source research and conversion scripts in /home/user/weapon-sources/expansion-two; browser-verification.log records full suite.

## Ten-model Locker request and 400-round balance
- Check source licenses and actual closed, exterior-only game meshes. Reject duplicates or visibly lower-detail replacements. Verify capacity and all changes in the existing range.
