import {fruitFamilyText} from "./fruit-families.mjs";
import {displayTerm,raceKey,raceLabel} from "./terminology.mjs";
// English references use physical PDF pages (cover = page 1). The PDF is not linked or redistributed.
export const REFERENCE_TITLE="Ocean Sovereigns D20";
export const SOURCE_ID="ocean-sovereigns-d20";
const CAMPAIGN="Original campaign content — no direct PDF entry.";
const NO_PAGE="No verified PDF page is recorded for this entry.";
const bands=[[3,5,"Table of Contents"],[6,8,"Change Log"],[9,9,"History and Plot"],[10,11,"The World"],[12,13,"World Factions"],[14,15,"Key Terms Explained"],[16,16,"Forming a Crew"],[17,17,"Leveling Up"],[18,18,"Character Creation"],[19,20,"The Nine Alignments"],[21,21,"Disadvantages"],[22,22,"Attributes"],[23,23,"Character Sizes"],[24,32,"Races"],[33,57,"Classes"],[58,76,"Careers"],[77,91,"Prestige Classes"],[92,101,"Prestige Careers"],[102,107,"General Feats"],[108,108,"Six Forms Feats"],[109,109,"Spirit Will Feats"],[110,111,"Power Vegetables"],[112,112,"Power Vegetable Powers"],[113,114,"Setting Up Vegetable Feat Lists"],[115,120,"Secondary Crewmates"],[121,122,"General Items"],[123,123,"Career Kits"],[124,125,"Weapons"],[126,126,"Armor and Shields"],[127,127,"Advanced Equipment"],[128,129,"Poisons"],[130,131,"Medicines"],[132,132,"Ammo"],[133,133,"Burst Seeds"],[134,135,"Traps"],[136,136,"Tidepath Compasses / Navigation Tools"],[137,138,"Resonance Shells"],[139,139,"Weapon Dial Imbedding"],[140,140,"Armor Dial Imbedding"],[141,142,"Shellcasters"],[143,143,"Shipbuilding / Ship Types"],[144,144,"Parts of the Ship"],[145,145,"Engine and Advanced Parts"],[146,146,"Mini Ships and Advanced Parts"],[147,147,"Building Cannons"],[148,148,"Ship Leveling"],[149,150,"Cyborg Implants"],[151,151,"Hunger and Thirst"],[152,153,"Primary Skills"],[154,169,"Secondary Skills"],[170,170,"Defending"],[171,171,"Save Skills and Cover"],[172,172,"Resistances"],[173,174,"Combat"],[175,175,"Combat Rounds"],[176,176,"Standard Actions"],[177,177,"Movement Actions"],[178,178,"Full-Round, Free and Swift Actions"],[179,183,"Advanced Combat"],[184,184,"Injury and Death"],[185,185,"Healing"],[186,186,"Strength Tables"],[187,189,"Status Effects"],[190,192,"Example Scenario"],[193,193,"Credits"],[194,194,"GNU Free Documentation License"]];
const phrase=(x)=>String(x??"").trim();
const normal=x=>phrase(x).toLowerCase().replace(/[^a-z0-9]/g,"");
const suppress=(s)=>s===""||s==="1"||s===1||s==null;
export function pdfLocation(input){
 if(suppress(input))return null;
 const s=phrase(input).replace(/[–—−]/g,"-");
 if(!/^\d{1,3}(?:\s*-\s*\d{1,3})?(?:\s*,\s*\d{1,3}(?:\s*-\s*\d{1,3})?)*$/.test(s))return null;
 const groups=s.split(",").map(token=>token.split("-").map(Number));
 if(groups.some(([a,b=a])=>a<2||b<a||b>195))return null;
 return {pages:groups.map(([a,b=a])=>a===b?String(a):a+"–"+b).join(", "),single:groups.length===1&&groups[0].length===1,groups};
}
export function pageSection(input){
 const loc=pdfLocation(input);if(!loc)return "";
 const out=new Set();
 for(const [a,b=a] of loc.groups)for(const [start,end,label] of bands)
  if(a<=end&&b>=start)out.add(label);
 return out.size?[...out].join("; "):"General Reference";
}
export function sourceLine(input,section=""){
 const loc=pdfLocation(input);
 if(!loc)return "";
 return REFERENCE_TITLE+" · PDF "+(loc.single?"page ":"pages ")+loc.pages+" · Section: "+(section||pageSection(input));
}
const primary={watk:[152,"Weapon Attack"],weaponattack:[152,"Weapon Attack"],uatk:[152,"Unarmed Strike"],unarmedstrike:[152,"Unarmed Strike"],ratk:[152,"Ranged Shot"],rangedshot:[152,"Ranged Shot"],def:[153,"Defense"],defense:[153,"Defense"],initiative:[153,"Initiative"],fort:[153,"Fortitude Save"],fortitudesave:[153,"Fortitude Save"],ref:[153,"Reflex Save"],reflexsave:[153,"Reflex Save"],will:[153,"Willpower Save"],willpowersave:[153,"Willpower Save"]};
const skills={"appraise":[154,"Appraise"],"balance":[154,"Balance"],"bluff":[155,"Bluff"],"climb":[156,"Climb"],"concentration":[157,"Concentration"],"cooking":[157,"Cooking"],"diplomacy":[158,"Diplomacy"],"engineering":[159,"Engineering"],"escapeartist":[159,"Escape Artist"],"gatherinformation":[160,"Gather Information"],"heal":[160,"Heal"],"hide":[161,"Hide"],"intimidate":[161,"Intimidate"],"invent":[162,"Invent"],"jump":[162,"Jump"],"knowledge":[163,"Knowledge"],"listen":[164,"Listen"],"movesilently":[164,"Move Silently"],"navigation":[164,"Navigation"],"perform":[165,"Perform"],"research":[165,"Research"],"ride":[166,"Ride"],"sailing":[166,"Sailing"],"search":[167,"Search"],"sensemotive":[167,"Sense Motive"],"sleightofhand":[167,"Sleight of Hand"],"spot":[168,"Spot"],"trapping":[168,"Trapping"],"tumble":[169,"Tumble"],"inventdials":[137,"Resonance Shells"],"knowledgedials":[137,"Resonance Shells"]};
export function skillReference(key,label){
 const k=normal(key),l=normal(label);
 const p=primary[k]??primary[l];if(p)return sourceLine(p[0],"Primary Skills / "+p[1]);
 if(k==="userope"||l==="userope")return "Related rules: "+sourceLine(160,"Escape Artist / Rope Bindings");
 const row=skills[k]??skills[l]??((k||l).startsWith("knowledge")?skills.knowledge:null);
 return row?sourceLine(row[0],row[0]===137?"Resonance Shells":"Secondary Skills / "+row[1]):"";
}
function flags(doc){return doc.flags?.[SOURCE_ID]??{};}
const note=(line,original=false)=>({line,original});
const related=(pages,section)=>note("Related rules: "+sourceLine(pages,section),true);
function inherited(s){return [note(s)];}
export function itemSources(doc,pack=""){
 const s=doc.system??{}, f=flags(doc), page=s.rulePage, name=phrase(doc.name);
 if(f.fruitDesign)return [note(CAMPAIGN,true),related("110–114","Power Vegetables / Acquisition, Families and Advancement")];
 if(f.fruitRelic)return [note(CAMPAIGN,true),related(110,"Power Vegetables / Objects That Consume Vegetables")];
 if(f.originalEncounterItem||f.bookReferences?.[0]===CAMPAIGN||((doc.type==="weapon"||doc.type==="power")&&flags(doc.parent??{}).encounterProfile)||["tide-bestiary","sea-legends"].includes(pack))return [note(CAMPAIGN,true),related(doc.type==="weapon"?"152–153":"170–178", doc.type==="weapon"?"Primary Skills / Attack Rolls":"Combat")];
 if(doc.type==="skill"){
  const l=skillReference(f.skillKey,name);if(l)return inherited(l);return pdfLocation(page)&&Number(page)!==154?inherited(sourceLine(page,"Secondary Skills")):[note(NO_PAGE),related("154–169","Secondary Skills")];
 }
 const loc=pdfLocation(page);
 if(loc){
  let section=pageSection(page);
  if(f.creationFeat?.source)section="Feats / "+phrase(f.creationFeat.source).replace(/Power Vegetable/gi,"Power Vegetable").replace(/\bHaki\b/gi,"Spirit Will").replace(/\bRokushiki\b/gi,"Six Forms");
  else if(doc.type==="disadvantage")section="Disadvantages";
  else if(pack==="creation-reference"&&/\((?:Race|Class|Career)\)$/.test(name))section+=" / "+name.replace(/\s*\([^)]*\)$/,"");
  else if(doc.type==="devilFruit")section="Power Vegetables / "+fruitFamilyText(phrase(s.type));
  return inherited(sourceLine(page,section));
 }
 if(doc.type==="devilFruit")return [note(NO_PAGE),related("110–114","Power Vegetables")];
 return [note(NO_PAGE)];
}
const careerPages={"bountyhunter":59,chef:61,doctor:63,marine:65,musician:67,navigator:69,pirate:71,scientist:73,shipwright:75};
export function actorSources(doc,{races={},classes={},shipChoices={}}={}){
 const f=flags(doc),s=doc.system??{};
 if(f.encounterProfile)return [note(CAMPAIGN,true),related("152–153, 170–178","Primary Skills and Combat")];
 if(doc.type==="ship"){const p=f.shipProfile?.page??shipChoices[s.shipType]?.page;return pdfLocation(p)?inherited(sourceLine(p,Number(p)===146?"Auxiliary Vessels":"Ship Types")):[note(NO_PAGE),related("143–147","Ships and Vehicles")];}
 if(!s.generated)return [note(NO_PAGE),related("17–24","Character Creation and Character Sizes")];
 const refs=[];
 if(f.factionNpc)refs.push(note(CAMPAIGN,true));
 const pageRace=races[raceKey(s.race)]?.[5],pageClass=classes[s.class]?.[4],pageCareer=careerPages[normal(s.career)];
 for(const [p,section] of [[pageRace,"Playable Races / "+raceLabel(s.race)],[pageClass,"Base Classes / "+s.class],[pageCareer,"Starting Careers / "+s.career]])
  if(pdfLocation(p))refs.push(f.factionNpc?related(p,displayTerm(section)):note(sourceLine(p,displayTerm(section))));
 refs.push(related("17–23","Character Creation and Size"));
 return refs;
}
const oldMarker=/(?:Rules reference:\s*|Setting reference:\s*)?(?:[A-Z]{2}\s*D20\s*2[.]0[.]1|OSD20)\s*,?\s*(?:PDF\s*)?(?:pp[.]?|p[.]?|pages?)\s*(\d{1,3}(?:\s*[-–—]\s*\d{1,3})?(?:\s*,\s*\d{1,3}(?:\s*[-–—]\s*\d{1,3})?)*)/gi;
export function normalizedReferenceText(input,{strip=false}={}){
 if(typeof input!=="string")return input;
 let text=fruitFamilyText(input).replace(oldMarker,(match,num)=>strip?"":sourceLine(num)||match);
 if(strip)text=text.replace(/<p>\s*[.]?\s*<\/p>/gi,"").replace(/\s+\.(?=\s|$|<)/g," ").trim().replace(/^\.\s*$/,"");
 text=text.replace(/(?<![·] )\bPDF p[.]\s*(\d{2,3})\b/g,(match,page)=>sourceLine(page)||match);
 return text.replace(/\b(?:[A-Z]{2}\s*D20\s*2[.]0[.]1|OSD20)\b/g,REFERENCE_TITLE);
}
