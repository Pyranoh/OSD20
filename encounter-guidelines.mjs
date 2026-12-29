// Original GM worksheet for the Ocean Sovereigns D20 combat rules. English, importable JournalEntry sources.
const p=(...lines)=>lines.map(x=>`<p>${x}</p>`).join("");
const ul=(...lines)=>`<ul>${lines.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const source=(pages,body)=>body+p(`<strong>Rulebook:</strong> Ocean Sovereigns D20, PDF pp. ${pages}.`);
const homebrew=body=>p("<strong>Original GM advice:</strong> Not a published challenge rating, XP budget, or new combat rule.")+body;
const sheets=[
 ["encounter-sizing","Encounter Sizing for Ocean Sovereigns D20",[
  ["What the book provides",source("17–18, 115–120, 190–192",p(
   "The creation chapter asks the DM to scale the game to the particular crew. The level table lists XP thresholds and progression benefits; it does not convert an enemy’s level into challenge rating or set an encounter XP budget.",
   "Secondary Crewmates are feat-granted companions with specific profiles, not generic enemy templates. The example scenario uses four player characters and one exceptional opponent; equipment, information, negotiation and special defenses matter as much as head count."))],
  ["Rules that affect a matchup",source("14–18, 22–23, 152–153, 170–178, 184–185",ul(
   "<strong>Use actual totals.</strong> Rank, attribute modifier, size, proficiency, equipment and temporary effects can differ sharply at the same level. Apply DR to each successful physical hit, and check the resistance relevant to nonphysical damage.",
   "<strong>Attack and Defense are opposed.</strong> A normal attack hits when its total meets or exceeds Defense. Natural rolls and critical confirmation can change the outcome. Taking 10 on Defense has no stated attack cost; taking 15 penalizes next turn’s attacks by 5, and taking 20 prevents those attacks. A taken 20 is not natural.",
   "<strong>Count available actions.</strong> The normal round permits a standard plus a move action, or a full-round action. Ranks 6, 11 and 16 normally add iterative attacks on a full attack. Check reach, range and movement before assuming all swings are available.",
   "<strong>Check the opening spike.</strong> At exactly 0 HP a creature is disabled. A big opening hit against the least durable PC can matter more than the mean."))],
  ["Using Encounter Builder",homebrew(ul(
   "Select PCs from the Actors Directory, or enter manual profiles for guests. Start with current HP unless planning for a fully rested crew. Check the representative weapon, expected per-hit damage, Defense and DR.",
   "Choose the faction, enemy cap and difficulty. The score compares expected damage after DR and usable full-attack swings, plus first-round focus and knockout risk. Compare the estimated tier with the requested tier: an exact match is not always possible, especially with very small crews or strict head-count limits.",
   "Treat the estimate and simulation as starting points. Movement, range, reloads, crits, surprise, terrain, companions and special abilities can change the outcome. Run the simulation both with current and full HP when planning ahead; look at incapacitations, not just wins.",
   "Write the objective and exit condition. Recovering a crate, rescuing people or keeping a passage open need not require defeating every opponent. An enemy unable to hurt the crew, or immune to all available crew attacks, needs a different profile or a visible alternative objective.",
   "Create Enemy NPCs saves editable copies in a new Actors folder. It does not place tokens, edit your PCs, or start combat."))],
  ["Worked examples",homebrew(p("In a calibration example, four level-1 PCs won 64% of 400 simulated Hard fights and 33% of Deadly fights, with at least one PC disabled in 92% and 98% respectively. These are sample outcomes, not promises for your crew. A solo level-1 test could not reach a genuinely easy tier with the available roster.")+ul(
   "<strong>Four level-1 crew members.</strong> If they each have 6 HP and 1 DR, a 1d4+1 physical hit deals at most 4 HP after DR. Two good hits on one PC can disable them. Having one opponent sound the alarm instead of attacking is a stronger safety lever than shaving one point of Defense.",
   "<strong>One elite with rank 6.</strong> Test whether a second swing can actually occur after repositioning. One initiative entry can still disable an injured target if both hits land.",
   "<strong>Uneven party.</strong> Compare an already wounded crew member with a full-HP one. A respectable team-wide HP total does not keep an exposed PC from going down under focus fire.",
   "After play, note the first knockout, actual actions used and any decisive special effect. Adjust the part that caused the surprise, rather than raising or lowering every enemy statistic."))]
 ]],
 ["faction-npc-templates","Faction NPC Templates",[
  ["Build and open the sheet",homebrew(p("Use the Faction NPCs compendium or select Faction Template in the NPC generator. Adjust identity and level without inventing combat bonuses for belonging to a faction. The template equipment is supplied, not a fictional shopping purchase.")+ul(
   "Each faction has a Skirmisher, Guard, Marksman and Captain. Skirmishers are light and mobile; Guards emphasize Defense; Marksmen favor Ranged Shot; Captains favor a primary weapon and coordination.",
   "Select the faction by its narrative role: Marines, World Government / Cipher Pol, Pirate Crews, Revolutionary Army, Warlord Retinues, or Emperor Crews. The title alone grants no extra attack or Special Ability.",
   "A template is editable after importing. Verify weapon and armor choices, the actual attack skill, access to targets and situational powers before play."
  ))],
  ["Define a reason to stop",homebrew(ul(
   "Give each side a public goal, a private pressure and a reason to stop. A lookout can sound the bell and withdraw; an escort can put civilians first; a captain can trade information for time.",
   "Stagger arrivals if several opponents can disable one PC in the opening round. Make retreats, surrender terms and alternate routes visible where the encounter allows them.",
   "Use the specific page 117 progression for the Marine Officer companion if granted by that feat. A regular officer NPC is not automatically that companion."
  ))]
 ]]
];
export const encounterGuidelines=sheets.map(([key,name,pages])=>[key,{name,flags:{"ocean-sovereigns-d20":{settingJournal:key}},pages:pages.map(([name,content],i)=>({_id:"EncounterPg"+String(key.length).padStart(3,"0")+String(i+1).padStart(2,"0"),name,type:"text",title:{show:true,level:1},sort:1000*(i+1),text:{format:1,content}}))}]);
