# Ocean Sovereigns D20 1.6.0

## What changed

- **Tide Bestiary**: 26 original illustrations and editable NPC profiles, including seven Leviathan Kings.
- **Sea Legends**: 16 reimagined captains and other major figures. Matriarch Brinebell, Galehorn the Mountain Admiral, Hushwake Marrow, and the Night Ferry Regent have their own stories, portraits, attack profiles, tactical tells, and weaknesses.
- **Bestiary and Legend Tables**: three native tables, 42 linked results: Wildlife by Tide, Leviathan King Sightings, and Sea Legends at Large.
- **Artwork:** custom straw-hat skull portrait and token defaults for generated PCs and NPCs, hull art for generated ships, art for new items, illustrations on all 36 existing text Journal pages, and banners for every system pack. The 98 existing original Power Fruit illustrations were retained. Creatures and legends imported from their own packs instead use their individual portraits.
- **Naming:** Ocean Sovereigns D20 is the visible name. Power Fruits, Alteration / Beastform / Elementform, Shellcasters, the Stormglass Passage, and other terms are presentation aliases. The internal system ID, type identifiers, existing pack IDs, and UUIDs are unchanged. These are private campaign adaptations, not a rights clearance or a statement of official affiliation.

## Use in Foundry

Open **Compendium Packs → Bestiary and Sea Legends**. Import any actor into your world to edit it, or drag an actor to a scene to place it. On the actor's **Combat** tab, its primary attack and damage are rollable. **Abilities** and **Profile** document the manually adjudicated signature, tells, and alternate ways to end an encounter. Use the linked random tables to discover a profile, not to auto-place enemies.

Threat bands describe original prep guidance, not an official challenge rating. Primary attack dice, Health Points, and Damage Reduction on these profiles are hand-tuned for the scenario, and are not changes to the core generator. Large Leviathan King tokens are intended for a map scaled to their encounter. Use navigation, negotiation, retreat, or terrain to resolve a naval sighting; the bestiary does not automatically apply a creature's strikes to ship Structure Points.

## Balance check

A reproducible calibration ran 16,800 final simulated fights: 200 solo and 200 with two lower-level escorts for each of the 42 profiles, against four same-level reference combatants with standard system gear. These are samples, not forecasts for a particular party.

| Profile | Solo: crew win / member down | With escorts: crew win / member down |
| --- | --- | --- |
| Bell-Ring Behemoth | 96.5% / 94.5% | 30% / 100% |
| Matriarch Brinebell | 100% / 46% | 98% / 95.5% |
| Galehorn | 100% / 61.5% | 87.5% / 99% |

Terrain, flight, ship damage and signature abilities are not simulated. An escort can make a scene drastically harder; start with the solo profile or offer a clear exit before adding reinforcements. Full results and the method are in `bestiary-benchmark.json` and `bestiary-benchmark-method.json`.

## Changed files

Core artwork and display: `system-art.mjs`, `artwork-covers.mjs`, `terminology.mjs`, `main.mjs`, the creation and encounter modules, English labels and the rendered templates. Content: `bestiary-data.mjs`, `bestiary.mjs`, `bestiary-art.mjs`, `build-bestiary.mjs`, `bestiary-calibration.mjs`, `system.json`, `assets/system-art/`, `assets/bestiary/`, `packs/system-art/`, and `packs/bestiary/`. Inspection and validation: `artwork-audit.json`, `system-art.test.mjs`, `bestiary.test.mjs`, and the benchmark reports. Existing production world files and characters were not modified.
