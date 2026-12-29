import {sourceLine} from "./rule-references.mjs";
// Original campaign text and concise setting summaries based on the user's private OP D20 2.0.1 PDF.
// Foundry v14: JournalEntry.pages embeds JournalEntryPage sources, with text.format = 1 (HTML).
const escap = v => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const p = (...paragraphs) => paragraphs.map(s=>`<p>${escap(s)}</p>`).join("");
const list = (...entries) => `<ul>${entries.map(([lead, body])=>`<li><strong>${escap(lead)}</strong> ${escap(body)}</li>`).join("")}</ul>`;
const reference = pages => p(sourceLine(pages)+". This describes the source setting snapshot, not later continuity.");
const lore = (name, pages, body) => [name, body + reference(pages), "reference"];
const hook = (name, body) => [name, p("Original campaign material. These hooks and locations are not part of the rulebook’s setting history.") + body, "original"];

const entries = [
 [1,"history","History and Setting Pitch",[
   lore("Why ships set out", "9", p(
     "Gol D. Roger, the executed Pirate King, left behind the legendary treasure called One Piece. The search for it draws rival crews toward the Grand Line, where reaching the next island can be as much of a challenge as facing another crew.",
     "The rulebook uses Monkey D. Luffy’s voyage as an example of a crew whose members bring different skills to a shared dream. Use that premise for a new crew, not as a script to retell. A navigator, a cook, or someone who can win an island’s trust can change a voyage as decisively as the crew’s best fighter."
   )),
   lore("Whose story is this?", "9, 16", p(
     "A campaign can follow the treasure hunt, a crew’s search for a safe home, a rivalry, or their own part in the struggle over who controls the seas. Nakama are comrades whose loyalty makes them feel like family."
   )),
   hook("A first promise", p("Ask each player for one place their character wants to see, one person their character will not leave behind, and one reason they need this crew. Put two of those answers on opposite sides of the same voyage."))
 ]],
 [2,"world-seas","World and Geography",[
   lore("The Four Blues", "10–11", p("The East, West, North, and South Blue are great oceans full of island settlements. The rulebook describes East Blue as the least formidable in pirate strength, not as an ocean without dangerous people. Its charts leave plenty of room for unrecorded ports.") + list(
     ["Red Line.","A ring of mountains intersects the Grand Line. Its scale and currents make a simple crossing impractical."],
     ["Reverse Mountain.","Currents from the Four Blues meet at this crossing. The route brings ships up the mountain and down into the Grand Line."],
     ["Calm Belt.","The still waters beside the Grand Line are home to immense Sea Kings. Calm weather does not make the route safe."]
   )),
   lore("Paradise and the New World", "11", list(
     ["Paradise.","This is what New World sailors call the first half of the Grand Line. It is a relative name: weather, creatures, and navigation already make the islands a serious challenge."],
     ["New World.","The second half, beyond the next meeting with the Red Line. Weather and navigation become less predictable, and some island communities depend on an Emperor’s protection."],
     ["Sky Islands.","Communities live among clouds that can behave like water or land. Ordinary charts and sailing routes do not show how to reach them."]
   )),
   lore("Fishman Island", "9, 26–27", p(
     "Fishman Island is home to both Merfolk and Fishmen, who are distinct peoples in the rulebook. Merfolk society is described as a monarchy; Merfolk can speak with many sea creatures, as can Fishmen. Neither people is a single political faction.",
     "The rulebook makes mistreatment by humans part of the setting. When the crew visits, give local residents their own interests and reasons to disagree with one another, rather than reducing the entire island to that history."
   )),
   hook("Design an island", list(
     ["Give it a reason to exist.","What does the island make or provide that passing ships cannot easily get elsewhere?"],
     ["Give its residents a conflict.","Two local groups should disagree over who should have access to that resource."],
     ["Give the crew a deadline.","Tie the decision to departing supplies, a storm at sea, or a changing Log Pose rather than assuming a fight."]
   ))
 ]],
 [3,"navigation","Travel, Weather, and Navigation",[
   lore("Reading a Log Pose", "11, 136", list(
     ["Standard Log Pose.","A magnetic island route replaces ordinary compass bearings. The pose needs time at an island to acquire the next destination."],
     ["Eternal Log Pose.","Locked to one island. Useful for reaching a fixed destination or backtracking instead of following the next island in the chain."],
     ["New World Log Pose.","The three needles show different routes. In the rulebook, a needle that swings more erratically warns of greater danger; that is a clue, not a full weather forecast."],
     ["Special routes.","A South Bird gives a direction rather than an island destination. A Kame Pose is a specific exceptional guide, not a general replacement for a Log Pose."]
   )),
   lore("Prepare a crossing", "11, 136, 143–145", p("An instrument can indicate a route without resolving storms, supply shortages, or hostile waters. The Calm Belt presents a different problem from violent weather. The rulebook describes Seastone coating as one way a ship can pass through waters with Sea Kings without attracting their attention.") + p("The shipbuilding chapter lists top speeds, cargo, and crew capacity for common hulls. Treat those as ship properties; the story still has to account for how the vessel is powered and what conditions it is facing.")),
   hook("Three Needles at Dawn", p("The calmest needle leads toward a harbor with a week-long queue; a trembling one leads toward a lighthouse that can sell medicine tonight. The third route has no trustworthy chart. Ask what supplies, time, or favors the crew will risk to get there."))
 ]],
 [4,"factions","Factions at a Glance",[
   lore("Who has power?", "12–13", list(
     ["World Government.","Political authority linking many islands. Its reach comes partly through aligned organizations with very different jobs."],
     ["Marines.","Military and law enforcement. A remote patrol post is not the same opponent as the full organization."],
     ["Cipher Pol.","Government intelligence services. Their involvement can be hard to distinguish from an ordinary local investigation."],
     ["Shichibukai (Warlords).","Selected pirates with a Government arrangement. They can still pursue objectives of their own."],
     ["Yonko (Emperors).","Great pirate powers with New World territories and clients of their own."],
     ["Revolutionary Army.","Opposes the World Government and intervenes where its power harms people."]
   )),
   hook("Start with a local representative", p("Show each large faction through a person the crew can actually speak to. Give that person a concrete request, a limit to their authority, and something they need from a local rival."))
 ]],
 [5,"world-government","World Government",[
   lore("Council, nobles, and reach", "12–13", p(
     "The Government’s reach ties together member islands and organizations including the Marines, Cipher Pol, the Warlords, and the prison Impel Down. The Five Elders (Gorosei) are described as the highest council in this rulebook’s account. The Celestial Dragons, also called World Nobles, can exercise extraordinary power over the Marines.",
     "The rulebook presents a divide between public claims of order and the harm caused by a system that protects favored elites. An individual clerk or island resident is not interchangeable with that system."
   )),
   hook("The Charter Hearing", p("An island’s delegate has permission to speak for a port whose residents cannot afford to attend. The crew can ferry witnesses, look for a missing charter page, or negotiate with the official who controls the hearing date."))
 ]],
 [6,"marines","Marines",[
   lore("The uniform and the chain of command", "13, 65–66", p(
     "The Marines act as the World Government’s military force. The rulebook places the Fleet Admiral at the head of the organization, with three Admirals beneath. Island outposts and ordinary soldiers are the parts a beginning crew is more likely to meet.",
     "Marines can see protecting civilians as their duty even when Government orders demand a different priority. In the rulebook’s career material, even officers can choose sharply different interpretations of justice."
   )),
   hook("The Unclaimed Lifeboat", p("A junior Marine asks the crew to bring in a stranded lifeboat while the station waits for official permission to sail. The station commander will supply a chart but refuses to promise how the rescued people will be treated."))
 ]],
 [7,"cipher-pol","Cipher Pol",[
   lore("Investigations and secrecy", "13, 108", p(
     "Cipher Pol answers to the World Government and gathers intelligence as well as conducting covert operations. The rulebook describes numbered branches, including the secret CP9, and reports rumors of CP0. It associates higher branches with the Rokushiki discipline.",
     "The public should not automatically know what an agent’s assignment means. An apparent civil investigation can conceal a dispute about evidence, source protection, or who has access to a record."
   )),
   hook("The Duplicate Ledger", p("Two accountants hold identical harbor ledgers, except for one marked page. An investigator asks the crew to transport the clerk who noticed the difference. Their cargo, not their faction badge, becomes the center of the dispute."))
 ]],
 [8,"warlords","Shichibukai: Warlords",[
   lore("An alliance of convenience", "13", p(
     "The Government limits this arrangement to seven pirate positions. The Warlords retain substantial independence but owe the Government service when called. The status intimidates rivals and creates legal cover, without making the Warlords into a single cooperative crew."
   )),
   hook("A Flag for the Crossing", p("A Warlord’s quartermaster offers a flag to guarantee port access. The terms also require the captain to carry a public letter that would commit the crew to one side of a local dispute. The crew can negotiate a narrower bargain, accept, or sail elsewhere."))
 ]],
 [9,"emperors","Yonko: Emperors",[
   lore("Protection and territory", "11–12", p(
     "The title refers to four pirate powers in the New World rather than to Government office. An Emperor’s protection can matter to an island’s safety and commerce. The rulebook does not treat the Emperors as uniformly malicious; their personal obligations and rivalries can be as important as the search for treasure."
   )),
   hook("The Two Lanterns", p("An island hangs a lantern for its absent protector each evening. A competing flag arrives with food after the last harvest failed. The harbor asks the crew to deliver a message before anyone mistakes a second lantern for a change of allegiance."))
 ]],
 [10,"revolutionaries","Revolutionary Army",[
   lore("Resistance across islands", "12", p(
     "Under Monkey D. Dragon, the Revolutionary Army challenges the World Government. Its members disrupt Government projects and help people suffering under them. The book deliberately leaves much of the movement and its organization unknown."
   )),
   hook("Before the Tide Turns", p("An activist asks for passage for several families whose home is closing. A dock official can quietly authorize departures but wants a written assurance that their own name will not appear on the manifest. The crew has to decide who can credibly make that promise."))
 ]],
 [11,"campaigns","Campaigns and First Voyages",[
   hook("Campaign frames", list(
     ["Chartmakers.","Follow an incomplete route where each island wants a different version of the chart to reach the next shipping season."],
     ["Harbor Crew.","Keep one port supplied while a quarantine, a debt, and a rival crew pull the ship in different directions."],
     ["Letters of Passage.","Take passengers who cannot travel openly and decide what the crew will do when safe passage conflicts with loyalty."]
   )),
   hook("First voyage: The Tideglass Run", p("Tideglass is a small port where glassworkers once repaired Log Poses. Their last spare instrument is on a ferry that missed yesterday’s arrival. The harbor master can pay the crew in supplies, a local courier knows a shorter route, and the ferrymaster may have chosen to delay rather than lose their cargo.") + list(
     ["Opening choice.","Talk to the courier or inspect the dock log. Either provides a useful lead, but not the same one."],
     ["Voyage choice.","Use the more reliable chart and spend time, or ask a neighboring crew for guidance and owe a favor."],
     ["Arrival choice.","Prioritize bringing the people home, recovering the instrument, or securing a new route to Tideglass. Let the crew find an outcome you did not plan."]
   )),
   hook("After each session", p("Record where the ship is, the next known destination, outstanding promises, who knows the crew’s name, and a rumor the crew wants to follow. Update only the factions that had a reason to notice what happened."))
 ]]
];

function journal([number,key,name,parts]) {
 return [key,{
   _id:"GLSetting"+String(number).padStart(7,"0"),
   name,
   flags:{"ocean-sovereigns-d20":{settingJournal:key}},
   pages:parts.map(([name,content,kind],i)=>({
     _id:"GLPage"+String(number).padStart(4,"0")+String(i+1).padStart(6,"0"),
     name,type:"text",title:{show:true,level:1},sort:1000*(i+1),
     text:{format:1,content},
     flags:{"ocean-sovereigns-d20":{settingPage:kind}}
   }))
 }];
}
export const settingJournals = entries.map(journal);
