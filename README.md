# Ocean Sovereigns D20

An English nautical fantasy system for Foundry Virtual Tabletop v14. Internal ID: ocean-sovereigns-d20.

## Install locally

Place this checkout in your Foundry user-data directory as Data/systems/ocean-sovereigns-d20, then restart Foundry. Create a test world using Ocean Sovereigns D20. Existing worlds using the predecessor system require a separately migrated copy; see Ocean-Sovereigns-1.6.1-Migration.md. Do not remove the predecessor installation while old worlds still use it.

The Actors directory includes PC, NPC, ship, and encounter creation tools. The Compendium Packs sidebar contains 19 packs under Ocean Sovereigns D20 Compendium and Ocean Sovereigns D20: Bestiary & Sea Legends. These include Power Fruits, vehicles, setting journals, 26 creatures, 16 legends, and linked roll tables.

The project contains system code and package assets. It does not include world data, credentials, or the source rulebook PDF. For licensed personal use, the local Book link expects assets/OP_D20_2.0.1.pdf; do not commit that file.

Run node test.mjs to validate the system. Foundry runtime checks were run against version 14.371. The included combat benchmark models dice and damage, not movement, ship structure damage, or conditional powers.

For terminology, package contents, migration, and balance examples, see the included release and migration notes.
