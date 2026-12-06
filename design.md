# Shooting Range — design direction
A precision-training game, not a marketing landing page. Charcoal tactical workstation with warm orange accents and restrained olive status indicators.
Typography: Poppins interface/headings, monospace telemetry. Background #101113, surfaces #18191c/#202125, borders #2c2d31, orange #fa8a45, text #f1f0ed, muted #929397, green #a5bc82.
Desktop: 80px icon rail, header, two-column workspace with large live 3D canvas, right controls, bottom weapon loadout. Mobile: stacked range and settings. Technical weapon silhouettes, precise dividers, 8px corners. No marketing hero or decorative gradients.
Screens: range, locker, workbench, stats, settings. All 50 weapons available. Guest progress locally saved. No pretend authentication. Settings update the simulation immediately. Orange active states, labeled buttons, keyboard hints, visible focus.
Architecture: React/Three.js web package; localStorage saves versioned and validated. No account API/database in prototype.
Combat expansion: retain the charcoal/orange workstation. Separate Combat waves selection, health/wave telemetry at upper left of canvas, non-graphic orange damage vignette, black tactical fictional opponents. Sidebar switches between Realistic (licensed low-poly human proportions, not photorealistic) and Stylized; provides dodge/cover/restart. Responsive touch dodge/cover alongside existing firing controls. Target-board practice remains separate and unchanged.
Indoor realism upgrade: original procedural concrete/grain surface maps, expansion joints, acoustic baffles, neutral overhead pools of light, steel target rails and nearfield lane partitions. Higher-resolution rendering, crisp target maps and single-renderer animated locker turntables with honest imported/schematic labels. Persistent Shift+L scope latch and non-graphic muzzle flash, smoke, visible projectile streaks and brass ejection. Keep existing roster and combat.
Full 3D locker: preserve detailed imported AK47/M4A1; all other slots use original custom display approximations with rounded geometry, metallic finishes, wood/polymer furniture, weapon-specific silhouettes and visible mechanical detailing. Label every custom preview explicitly. Keep existing gameplay and licensed asset coverage records unchanged; custom locker geometry is not exact manufacturer CAD.

## Curated textured roster — supersedes custom roster
- User approved fewer than 20 additions rather than procedural substitutes. Active roster: Luger, Makarov, AK47, M4A1, Grease Gun M3, Suomi KP, Pump Shotgun, Scoped Rifle. Eight total / six additions, all detailed textured CC0 models. Generic shotgun/rifle explicitly labeled.
- Removed procedural placeholders from locker, workbench and firing view. Preserved AK/M4 saved IDs; retired loadouts pruned without clearing stats. Source pistol spare magazines omitted for assembled display; Luger forward orientation corrected.
- Verification pending final regression runs.

## Approved 28-gun expansion and passive live targets
- Keep current eight saved IDs; add 20 distinct licensed Quaternius low-poly designs with honestly labeled source-color baked textures. No manufacturer identity claims.
- Pointer-follow / camera-look aim selector. Gun points at cursor aim point. Passive stationary/moving black rifle-holding commandos selectable under Target type, separated from hostile combat.
- Verification in progress.

## Detailed-only roster — supersedes 28-gun expansion
- Latest quality requirement: keep the eight detailed textured models; remove all 20 lower-detail weapon designs from selection, asset records and public roster. No new low-poly substitutes.
- Preserve IDs, attachments, pointer-follow/camera-look aiming and stationary/moving live commandos with licensed M4A1 rifles. Generic shotgun/rifle identity remains disclosed.
- Verification in progress.

## ~50-addition quality preview gate
- User approved detailed custom approximations as well as imports, with preview approval before bulk expansion. Include bows and crossbows.
- Preview seven representative categories alongside unchanged AK47/M4A1 reference models. Rounded original geometry, varied PBR finishes, surface wear/normal maps, visible hardware; label as custom approximations, not manufacturer replicas or equal photorealism.
- Separate /model-review route; original eight remain active until quality direction is approved. No database/API changes.

## Quality-only expansion — supersedes custom preview
- User rejected simplified custom samples; fewer than 50 accepted. Withdraw all seven custom samples from review. Detailed textured imported candidates only, shown alongside AK47/M4A1.
- Found CC0 authored-texture six-shot revolver by loafbrr_1. Preview only pending visual approval. No verified bow/crossbow additions yet.

## Approved detailed revolver addition
- User approved imported six-shot revolver quality; add to active roster (nine total), retaining all prior IDs and functionality. CC0 authored textures, no schematic/custom substitutes. This is the minimum quality for future additions. Bow/crossbow models not yet verified.
- Verification in progress.

## Missions
- Separate Missions tab, existing industrial dark/orange visual language. One red-centered numbered board, 10 sequential goals (50–500), unlimited shots and local completion saves. Separate engine/settings so ordinary range and stats remain unchanged.

## Dual mission options
- Target shooting preserves existing ten-level progress. Defense shooting adds separate ten-level saved progression: survive armed attackers and protect a position (100 integrity, 25 lost per breach), defeat 3–21 enemies. Reuse licensed actors/combat controls; both threats operate together.

## Further detailed locker expansion
- Quality-only: five additional distinct authored-texture imports under CC0/CC BY 4.0 (Scorpion-inspired SMG, Silent Nail Gun, Hunting Rifle, Lee Enfield, Flare Gun). Preserve all existing IDs and missions. Credits on each asset; no procedural aliases or flat icons. Verify rendered geometry/textures/orientation before final inclusion.

## Additional authored-texture imports
Preserve existing twelve IDs and game modes. Add verified distinct machine gun, flamethrower and pistol imports only, with per-asset credits and honest simulated balance/effects. No flat icons or procedural models.

## Expanded textured Locker and capacity label
Keep the existing Locker and Loadout layout, with rotating, nonfunctional exterior game meshes only. Add up to ten distinct licensed 3D imports after checking appearance, textures, performance and integrity. Show the double-barreled machine gun's sandbox load as 400 total (2 × 200); leave firing behavior, missions and existing save IDs unchanged.
