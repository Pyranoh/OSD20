# Tideglass and rulebook test build

This is a test branch, not a release. The system ID, item types and saved characters do not change.

## Sheet and chat
- Tideglass brings the portrait, vitals and quick actions to the top. Use the icon dock to switch between Combat, Skills, Abilities, Equipment and Logbook.
- After rolling an attack, use **Roll Damage** on its chat card. A generic Weapon Attack or Ranged Shot can ask which applicable weapon to use. Damage is rolled separately and does not apply itself to a target; the resulting roll preserves the attack’s visibility.
- Primary skills and saves can be marked **Favored** from the sheet.

## Rule reference
Page numbers refer to the rulebook sections used by OSD20. On the Combat tab, **Apply Damage** accepts one confirmed hit, split by damage type. Physical reduction and other resistances are applied separately; a vulnerability cannot more than double its matching component (p. 172). Nonlethal damage is tracked separately from HP (p. 185). **Heal / Rest** applies an already-resolved effect or valid rest; cyborgs cannot heal naturally (p. 31). **Stabilization** appears when a character is dying (p. 184). Saving throws can be rolled against a chosen DC (p. 171). Initiative supports Take 10; Defense supports Take 10, 15 and 20, with their next-turn consequences shown in the roll (pp. 153, 170).

The rulebook power-prompt roll table has 354 prompts (p. 112). These are ideas, not ready-made powers. Optional campaign powers and balance changes are not in the default power catalogue. Nothing is removed from existing world data.

The referee still adjudicates attack hits and secondary effects, combat timing, action penalties, individual powers and other rules not automated here. No claim of exhaustive rules coverage or live Foundry playtesting is made.

**Resistances:** Use **Add / Edit** in Combat or Skills. Choose one of the six rulebook types, or opt into a custom damage type for that actor. Negative values are vulnerabilities; zero removes the entry. Custom types appear as separate inputs in **Apply Damage** and are not matched automatically by the encounter planner.

In **Equipment**, use **+ Weapon**, **+ Armor** or **+ Gear** to add an item directly.
