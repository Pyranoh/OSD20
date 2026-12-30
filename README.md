<h1 align="center">Ocean Sovereigns D20</h1>

<p align="center">
  <strong>A nautical fantasy RPG for Foundry VTT 14</strong>
</p>

<p align="center">
  <a href="https://github.com/Pyranoh/OSD20/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Pyranoh/OSD20?style=flat-square&amp;label=Release&amp;labelColor=163044&amp;color=94611c"></a>
  <a href="https://github.com/Pyranoh/OSD20/releases"><img alt="Release asset downloads" src="https://img.shields.io/github/downloads/Pyranoh/OSD20/total?style=flat-square&amp;label=Downloads&amp;labelColor=163044&amp;color=12756e"></a>
  <a href="https://github.com/Pyranoh/OSD20/forks"><img alt="GitHub forks" src="https://img.shields.io/github/forks/Pyranoh/OSD20?style=flat-square&amp;label=Forks&amp;labelColor=163044&amp;color=316b96"></a>
</p>

<img src="assets/osd20-cover.webp" width="100%" alt="The Ocean Sovereigns crew aboard a pirate ship off a coast of towering cliffs">

<p align="center">
  <a href="#installation"><strong>Install in Foundry</strong></a> &nbsp; · &nbsp;
  <a href="#at-the-table">At the table</a> &nbsp; · &nbsp;
  <a href="#a-first-night-at-sea">First adventure</a> &nbsp; · &nbsp;
  <a href="https://github.com/Pyranoh/OSD20/releases">Release notes</a>
</p>

## Installation

1. Open Foundry VTT 14 and go to **Setup → Game Systems → Install System**.
2. Paste the link below into **Manifest URL** and click **Install**.

   ```text
   https://github.com/Pyranoh/OSD20/releases/latest/download/system.json
   ```

3. Go to **Game Worlds → Create World** and choose **Ocean Sovereigns D20**.

Moving an older campaign? [Back up your world and check the migration guide](Ocean-Sovereigns-1.6.1-Migration.md) before you start.

## Crew Deck

![Crew Deck preview with a shared ship and five character slots](docs/crew-deck.webp)

Open **Scenes → Ocean Sovereigns Crew Deck** as GM. The first click creates a scene. Activate it when everyone is ready to board.

- **Manage Berths** assigns up to five players. Each player can drop an owned character onto their berth or use **Choose Character**.
- **Ship Generator** creates a vessel. The GM can drag it into the ship slot or use **Choose Vessel**.
- **World & Geography** and **First Voyage** open the setting journals. Click a crew member’s name to open their sheet. Foundry permissions apply.

## At the table

*Current Tideglass layout rendered with example character data.*

[Controls and rule references](docs/Tideglass-rulebook-preview.md).

<table>
<tr>
<td width="48%" valign="top">
<img width="1008" height="765" alt="image" src="https://github.com/user-attachments/assets/4b32384e-1194-42f2-8eee-56c6cabf0c6d" />

</td>
<td valign="top">

### Build your crew

Generate a character, choose their gear, and explore the strange abilities a Power Vegetable can grant. When trouble starts, open **Combat** to roll attacks and damage.

### Take the helm

Use the ship generator to give your crew a vessel. Generate a rival ship and a few NPCs, then decide what their captain wants badly enough to risk a fight.

### Plan an encounter

Pick an opponent from **Bestiary and Sea Legends**. Use the Encounter Builder to see how adding escorts might change the odds for your party.

</td>
</tr>
</table>

## A first night at sea

> A ship is drifting toward the reef. Its lights are on, its deck is empty, and someone below is ringing the dinner bell.

Open **Compendium Packs → Bestiary and Sea Legends** and roll on **Wildlife by Tide**. Is the creature hunting the missing sailors, or is it hiding from the same thing they are?

<p align="center">
  <img src="assets/bestiary/brassfin-kettle-eel.svg" width="26%" alt="Brassfin Kettle Eel">
  <img src="assets/bestiary/bell-ring-behemoth.svg" width="26%" alt="Bell-Ring Behemoth">
  <img src="assets/bestiary/glass-keel-ray.svg" width="26%" alt="Glass Keel Ray">
</p>

Follow the table result to the creature’s profile. Look for a tell the crew can spot from the deck, then drag the actor onto the scene. Give the players time to decide whether to board, tow the ship clear, or follow the sound.

The compendiums include **26 creatures and 16 sea legends**. The [bestiary notes](Ocean-Sovereigns-D20-1.6-Release.md) explain how to run a sighting and when a second opponent can tip the odds.

## Feedback and development

[Report a bug](https://github.com/Pyranoh/OSD20/issues/new) with your Foundry build, system version, and the steps that led to the problem. For an unexpected roll, a screenshot of the chat card helps.

To run the automated tests from the repository root with Node.js 24, use `node --test *.test.mjs`.

AI tools helped with coding, debugging, writing, content adaptation, and artwork. See the [MIT license](LICENSE) for terms.

### Ancestry labels

The character creator, sheet and compendium use the same OSD20 names, including Tidekin, Ribbonfin and Cloudwing. Characters created with older versions retain their existing rules and bonuses; no world migration is required for these labels.

### Encounter opponent library (test build)

The **Faction NPCs** compendium contains 70 archetypes across seven groups, with exactly one NPC per archetype at each level from 1 to 20 (1,400 total). Open **Wild Waters** for ten original animals and sea monsters. Browse by faction, then by archetype; or choose **Opponent Role** in Encounter Builder. **Enemy Level** defaults to within two levels of the crew median, and supports an exact level or the entire roster. The planner screens every eligible level analytically, then dice-tests shortlisted lineups and independently reruns its recommendation. It only creates actors when you press **Create**.

The standard advancement schedule ends at level 20 (rulebook p. 17); the XP note beyond the table is not treated as an additional published NPC progression schedule. Wildlife uses ordinary NPC statistics and existing weapon and armor math with natural-attack labels. Terrain, special behaviors, and reload timing are not automated. See [the build notes](docs/encounter-roster-playtest.md).
