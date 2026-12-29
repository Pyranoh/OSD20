# One Piece D20 — Foundry VTT 14 System (Version 1.0.0)

Komplette Neuprogrammierung des OP D20-Systems für **Foundry VTT 14** auf Basis des Regelwerks
**OP_D20 2.0.1** (195 Seiten). Alle sichtbaren Begriffe sind die **originalen englischen
Bezeichnungen** aus dem Regelwerk.

## Was ist neu

- **Neues Datenmodell** (`systems.mjs`, `catalog.mjs`): Actor-Typen `character`, `npc`, `ship`;
  Item-Typen `weapon`, `armor`, `equipment`, `devilFruit`, `feat`, `disadvantage`, `skill`, `power`.
  Alte Listen-Felder (JSON-Arrays) sind ersetzt durch echte eingebettete Dokumente.
- **ApplicationV2-Sheets** mit Tabs (Main / Combat / Skills / Gear & Feats / Biography),
  `submitOnChange`, responsivem Layout und DialogV2 für „Take 10" bei Defense & Initiative (S. 153).
- **Abgeleitete Werte nach Regelwerk:**
  - Attribute: Score = Base + Bonus, Modifier = ⌊(Score−10)/2⌋ (+ Temp-Mod) (S. 14/22)
  - HP-Max = (CON-Mod + 5) × Level + Bonus, wird live neu berechnet (S. 14)
  - DR = Level (max. 20) + Misc; nur gegen physischen Schaden (S. 14)
  - Defense & Initiative nutzen das **höhere** von DEX/INT (S. 153)
  - Rüstung: Defense Bonus aufs Defense-Skill, Max DEX Bonus, Armor Check Penalty (STR/DEX Secondary Skills),
    Speed Adjustment (S. 126); Resistances aus Ausrüstung werden eingerechnet (S. 172)
  - Größenmodifikatoren: Space/Reach und Attack/Defense-Bonus (S. 23)
  - XP-Tabelle & Level-up-Buttons (S. 17); Brawler Damage-Tabelle für Unarmed Strike (S. 152)
- **Alle Skills:** 8 Primary Skills (inkl. Fortitude/Reflex/Willpower Saves, S. 171) und 30 Secondary
  Skills mit Regelwerk-Attribut (S. 154), freischaltbar per Class/Career, mit Favored-Schaltern.
- **Schaden anwenden:** DR und typisierte Resistances (Corrosive, Cold, Electric, Energy, Heat, Sonic)
  werden automatisch abgezogen, negative Resistances erhöhen Schaden (S. 172). Heilung inklusive.
- **Schiffe:** Shipbuilding-Tabelle (S. 143) setzt Basiswerte für 15 Schiffstypen, Parts-Qualität,
  Engine Room mit Fuel Barrels, und Klabautermann/Ship Leveling mit Ship Feats (S. 148).
- **Teufelsfrüchte** (Paramecia/Zo an/Logia), **Haki**, **Rokushiki** als Power-Feats; Feat-Kategorien
  farbcodiert wie im Regelwerk (BUFF, DAMAGE, DEBUFF, CRAFTING, STANCE, STAT BONUS, SKILL BONUS, MISC, S. 14).
- **Migration:** `await game.OP.migrate()` in der Konsole überführt Welten des alten 0.3.x-Schemas
  (`PC/NPC/Ship`) in das neue Modell. Vorher unbedingt die Weltdateien sichern — Migration ist eine
  Einbahnstraße; für den Rückweg die Sicherung mit der alten Version verwenden.
- **Self-Check:** `await game.OP.check()` prüft Dokumente, Sheets und Würfe ohne Speicherung/Chat.

## Installation

1. Foundry beenden, Benutzerdatenordner sichern.
2. Den Ordner `opd20` nach `Data/systems/` entpacken, sodass `Data/systems/opd20/system.json` existiert.
3. Foundry 14 starten, **neue Welt** mit „One Piece D20" anlegen (für bestehende Welten zuerst migrieren, siehe oben).

## Spieltest (wie im alten README, jetzt mit 1.0-Werten)

- Character anlegen: STR Base 16, CON Base 14, Level 3 → STR-Mod +3, HP-Max 21, DR 3.
- Weapon Attack Rank 6 + Misc 1 → Total 10; der W20-Knopf würfelt `1d20 + (10)` im Chat.
- Defense Rank 4 bei DEX +1 / INT ±0 → Total 5 (höherer Mod zählt); „Take 10" anbieten.
- Waffe mit `2d6+1` Schaden hinzufügen, Schaden würfeln, dann im Combat-Tab Schaden mit Typ
  Heat anwenden → DR wird nicht auf Heat angewandt, Heat Resistance 3 reduziert.
- Rüstung anlegen, ausrüsten → Defense steigt, Land Speed sinkt um die Speed Adjustment.
- Ship anlegen, Typ „Galleon" wählen → HP 600, DR 8, 30 Cannons; Klabautermann-Level/XP pflegen.
- Werte ändern, Bogen schließen, Welt neu laden → alles bleibt bestehen.

## Technik

- Zielbuild laut Manifest: **14.371** (Kompatibilität: minimum 14, verified 14.371).
- ES-Module: `main.mjs` (Actor/Item-Klassen, Sheets, Rolls), `systems.mjs` (DataModels),
  `catalog.mjs` (Regelwerk-Katalog), `migrate.mjs`, `check.mjs`, Templates in `templates/`,
  Styles in `sheet.css`, Sprache `lang/en.json`.
- Tests mit Node.js (handlebars + jsdom im Systemordner installiert): `node test.mjs`.
  Geprüft werden Katalog, abgeleitete Daten (Attribute, HP, DR, Skills, Schiffe), Manifest
  und das Rendern aller Templates ohne doppelte Feldnamen.
- Kein Live-Test in Foundry durch den Autor — bitte ersten Start mit einer Testwelt prüfen
  und ggf. die erste rote Konsolenmeldung melden.