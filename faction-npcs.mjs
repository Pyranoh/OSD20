import {displayFields,displayTerm} from "./terminology.mjs";
import {actorArtwork} from "./system-art.mjs";
import {buildCharacter, featState, quickDraft, skillsFor, validateCharacter} from "./creation-rules.mjs";
import {bookEquipment} from "./creation-equipment.mjs";

/** Homebrew roster archetypes built with ordinary player-character math.
 *  Recommended levels are generator defaults, not official challenge ratings.
 */
export const ENCOUNTER_MAX_LEVEL=20;
export const npcRoles = Object.freeze({
  skirmisher: Object.freeze({label:"Skirmisher",level:1,baseClass:"Rogue",melee:"dagger",ranged:"sling",armor:"leather",
    blurb:"Light equipment and favored skills for mobility and awareness."}),
  guard: Object.freeze({label:"Guard",level:2,baseClass:"Warrior",melee:"spear",ranged:"javelin",armor:"scale-mail",
    blurb:"A steady defender with heavier equipment and a favored Defense skill."}),
  marksman: Object.freeze({label:"Marksman",level:2,baseClass:"Marksman",melee:"dagger",ranged:"light-crossbow",armor:null,
    blurb:"A ranged specialist trained in Ranged Shot and Spot."}),
  captain: Object.freeze({label:"Captain",level:5,baseClass:"Swordsman",melee:"longsword",ranged:"sling",armor:"studded-leather",
    blurb:"A veteran with a favored Weapon Attack skill and a practical command profile."}),
  duelist: Object.freeze({label:"Duelist",level:3,baseClass:"Swordsman",melee:"rapier",ranged:"dart",armor:null,blurb:"A lightly protected fencer that trades armor for threat range."}),
  breaker: Object.freeze({label:"Breaker",level:4,baseClass:"Warrior",melee:"greataxe",ranged:"javelin",armor:"leather",blurb:"A heavy melee hitter that can threaten higher Damage Reduction."}),
  bulwark: Object.freeze({label:"Bulwark",level:3,baseClass:"Warrior",melee:"heavy-mace",ranged:"sling",armor:"chainmail",blurb:"A heavily protected line holder with a compact weapon."}),
  sharpshooter: Object.freeze({label:"Sharpshooter",level:4,baseClass:"Marksman",melee:"dagger",ranged:"sniper-rifle",armor:null,blurb:"A precision ranged opponent with strong critical damage."}),
  diver: Object.freeze({label:"Diver",level:2,baseClass:"Rogue",race:"Fishman",melee:"trident",ranged:"hand-crossbow",armor:null,blurb:"A Tidekin hunter with strong swimming and two attack options."}),
  rigger: Object.freeze({label:"Rigger",level:2,baseClass:"Specialist",race:"Longarm Tribesman",melee:"guisarme",ranged:"boomerang",armor:"leather",blurb:"A Spanhand ropeworker whose long-hafted weapon suits boarding."})
});

const factions=[
  ["marines","Marines","Marine",["Deck Runner","Watch Guard","Deck Marksman","Patrol Captain"],{
    skirmisher:{ranged:"flintlock"},marksman:{ranged:"musket"},captain:{ranged:"flintlock"}
  }],
  ["cipher-pol","World Government / Cipher Pol","Marine",["Field Agent","Archive Guard","Signals Marksman","Section Chief"],{
    skirmisher:{melee:"sap",ranged:"hand-crossbow"},guard:{melee:"longsword"},marksman:{ranged:"heavy-crossbow"},captain:{melee:"rapier"}
  }],
  ["pirate-crews","Pirate Crews","Pirate",["Deck Skirmisher","Hold Guard","Crow’s Nest Marksman","Roving Captain"],{
    skirmisher:{melee:"shortsword"},guard:{melee:"trident",armor:"chainmail"},marksman:{ranged:"shortbow"},captain:{melee:"cutlass",ranged:"flintlock"}
  }],
  ["revolutionary-army","Revolutionary Army","Bounty Hunter",["Courier Scout","Safehouse Guard","Lookout Marksman","Cell Captain"],{
    skirmisher:{ranged:"blowgun"},guard:{melee:"quarterstaff",armor:"chainmail"},marksman:{ranged:"longbow"},captain:{melee:"scimitar"}
  }],
  ["warlord-retinues","Warlord Retinues","Pirate",["Harbor Skirmisher","Retinue Guard","Retinue Marksman","Retinue Captain"],{
    skirmisher:{melee:"light-mace"},guard:{melee:"warhammer",armor:"chainmail"},marksman:{ranged:"heavy-crossbow"},captain:{melee:"falchion"}
  }],
  ["emperor-crews","Emperor Crews","Pirate",["Flagship Skirmisher","Flagship Guard","Flagship Marksman","Division Captain"],{
    skirmisher:{melee:"kukri"},guard:{melee:"morningstar",armor:"chainmail"},marksman:{ranged:"hunting-rifle"},captain:{melee:"katana",ranged:"revolver"}
  }]
];
const fauna=[
 ["Kelpglass Sneak","An octopus-like ambusher that flattens against stones. Pale bands ripple down its arms a heartbeat before it moves.","Hooked Arms","Ink Pebble"],
 ["Breakwater Shellback","A barnacle-crusted crab that shelters young in the tide pools beneath its carapace. Give it room and it will defend the pools, not pursue the crew.","Pincer Crush","Shell Fragment"],
 ["Spindlefin Spitter","A shoal fish that aims narrow jets from beneath the surface. Watch for ripples moving against the current.","Gill Spines","Water Jet"],
 ["Keelcoil Matriarch","This original sea-serpent turns broadside to warn ships away from its nursery. Floating white scales make a trail before it surfaces.","Coil Slam","Wake Lash"],
 ["Lanternjaw Raker","A reef predator whose blue lure can look like a lost mooring light. The light goes still just before it strikes.","Lure Bite","Barbed Spit"],
 ["Pistonclaw","A mantis-shrimp-inspired hunter that hammers shellfish open. Hollow knocks from a submerged ledge warn crews away.","Hammer Claw","Hardshell Shard"],
 ["Griefmane Tide Steed","A kelpie-inspired shore beast with a mane like trailing eelgrass. It leaves hoofprints that fill from below even on a falling tide.","Tide Hoof","Foam Shot"],
 ["Glassspine Surf Sentry","A territorial fish whose clear spines flicker when it turns. At low tide it guards submerged channels rather than open sea.","Spine Rake","Needle Volley"],
 ["Undertow Sawfin","A sawfish-inspired swimmer that noses through soft silt before lashing. Clear water and high footing spoil its favorite approach.","Sawfin Sweep","Needle Spit"],
 ["Mastfall Tentacle","A cephalopod inspired by giant-sea-monster tales. It curls around drifting timber; a plank dropping out of sight may be the first warning.","Long Arm Sweep","Stone Toss"]
];
const faunaArt=Object.fromEntries(Object.keys(npcRoles).map((r,i)=>[r,[
 "kelpglass-sneak.svg","breakwater-shellback.svg","spindlefin-spitter.svg","keelcoil-matriarch.svg","lanternjaw-raker.svg","pistonclaw.svg","griefmane-tide-steed.svg","glassspine-surf-sentry.svg","undertow-sawfin.svg","mastfall-tentacle.svg"
][i]]));
const faunaByRole = Object.fromEntries(Object.keys(npcRoles).map((role,i)=>[role,{
 title:fauna[i][0],blurb:fauna[i][1],strike:fauna[i][2],shot:fauna[i][3],
 ...(role==="diver"?{melee:"trident",ranged:"hand-crossbow"}:{})
}]));
factions.push(["wild-waters","Wild Waters","Pirate",fauna.map(v=>v[0]),faunaByRole]);
const roleKeys=Object.keys(npcRoles);
export const factionProfiles=Object.freeze(Object.fromEntries(factions.map(([key,label,career,titles,extras])=>[
  key,Object.freeze({key,label:displayTerm(label),career,roles:Object.freeze(Object.fromEntries(roleKeys.map((r,i)=>[
    r,Object.freeze({key:r,title:titles[i]??label+" "+npcRoles[r].label,...extras[r]})
  ])))})
])));

const stock=new Map(bookEquipment.map(record=>[record.id,record.item]));
const findGear=(type,key)=>{
  if(!key)return null;
  const item=stock.get(`ocean-sovereigns-d20-buch-${type}-${key}`);
  if(!item) throw new RangeError(`Unknown faction equipment: ${type}/${key}`);
  return item;
};
const powerGear=(item,equipped=true)=>{
  if(!item)return null;
  const src=structuredClone(item);
  // These are pre-equipped encounter NPCs, not shopping transactions. Unpriced
  // entries remain reference assets; leave the persistence field to its default.
  if(src.system.price===null) delete src.system.price;
  src.system.equipped=equipped;
  return src;
};
const rolesSeedNames=["Alder","Bracken","Cairn","Dale","Ember","Flint","Gale","Harbor","Indigo","Jade","Kestrel","Larch","Moss","North","Oriel","Pike","Quill","Reed","Shale","Tern","Vale","Wren","Yarrow"];
const hash = text => {
  let n=2166136261;
  for (const c of String(text)) n=Math.imul(n^c.codePointAt(0),16777619)>>>0;
  return n;
};
const normalizeLabel=value=>String(value??"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const archiveRole=(value,roles)=>{
  const key=normalizeLabel(value);
  return Object.hasOwn(roles,key)?key:Object.keys(roles).find(k=>normalizeLabel(roles[k].label)===key);
};
const roleTraining={
  skirmisher:["tumble","hide","moveSilently","balance","climb","listen","spot"],
  guard:["spot","intimidate","balance","senseMotive","climb"],
  marksman:["spot","hide","listen","concentration","balance"],
  captain:["intimidate","senseMotive","diplomacy","sailing","balance","concentration"],
  duelist:["tumble","senseMotive","balance"],breaker:["climb","intimidate","balance"],
  bulwark:["spot","senseMotive","intimidate"],sharpshooter:["spot","listen","concentration"],
  diver:["swim","moveSilently","spot"],rigger:["climb","balance","engineering"]
};
function tuneDraftForRole(draft,role,gear){
  const access=new Set(skillsFor(draft));
  draft.favSecondary=[...new Set([...roleTraining[role].filter(k=>access.has(k)),...draft.favSecondary])].slice(0,draft.race==="Human"?7:6);
  const required=Math.max(0,...gear.filter(Boolean).map(g=>g.system.reqStr??0));
  const stats=["cha","int","wis","con","dex"];
  const score=()=>featState(draft,"npc").attributes.str;
  // Reallocate, rather than grant, the strength needed to use supplied weapons.
  // Keep the original creation budget and each class prerequisite intact.
  while(score()<required){
    const donor=stats.toSorted((a,b)=>Number(draft["base_"+b]>8)-Number(draft["base_"+a]>8)).find(k=>{
      const key="base_"+k;
      if(draft[key]<=1) return false;
      draft[key]--;draft.base_str++;
      const invalid=validateCharacter(draft,"npc",[],1).length>0;
      if(invalid){draft[key]++;draft.base_str--;}
      return !invalid;
    });
    if(!donor) throw Error("Cannot meet starting weapon Strength within the character rules.");
  }
  return draft;
}
export function profileForNpc(source) {
  const marker=source?.flags?.["ocean-sovereigns-d20"]?.factionNpc;
  const faction=marker?.faction,role=marker?.role;
  return Object.hasOwn(factionProfiles,faction)&&Object.hasOwn(npcRoles,role)?
    {faction,role,profile:factionProfiles[faction],roleProfile:npcRoles[role]}:null;
}
export function buildFactionNpc({faction="marines",role="guard",level,seed,name}={}) {
  const f=archiveRole(faction,factionProfiles),r=archiveRole(role,npcRoles);
  if(!f||!r) throw new RangeError("Choose a supported faction and NPC role.");
  const profile=factionProfiles[f], roleDef=npcRoles[r], unit=profile.roles[r];
  const n=level==null || level===""?roleDef.level:Number(level);
  if(!Number.isSafeInteger(n)||n<1||n>99) throw new RangeError("NPC level must be between 1 and 99.");
  const token=String(seed??"").slice(0,200);
  const title=String(name??"").trim()||`${unit.title}${token?` ${rolesSeedNames[hash(`${f}:${r}:${token}`)%rolesSeedNames.length]}`:""}`;
  const melee=findGear("weapon",unit.melee??roleDef.melee),ranged=findGear("weapon",unit.ranged??roleDef.ranged);
  const armor=findGear("armor",unit.armor??roleDef.armor);
  const draft=quickDraft({name:title,level:n,class:roleDef.baseClass,career:profile.career,race:roleDef.race??"Human",
    alignment:"Neutral",size:"Medium",faction:profile.label,biography:unit.blurb??roleDef.blurb,
    prof_watk:unit.strike??melee?.name??"",prof_ratk:unit.shot??ranged?.name??""},
    {random:false});
  const source=buildCharacter(tuneDraftForRole(draft,r,[melee,ranged]),"npc");
  source.flags={...source.flags,"ocean-sovereigns-d20":{...source.flags?.["ocean-sovereigns-d20"],factionNpc:{version:1,faction:f,role:r,seed:token}}};
  const kit=[powerGear(melee),powerGear(ranged),powerGear(armor)];
  if(f==="wild-waters") {
    // Natural strikes reuse existing formulas, proficiency and minimum attributes.
    // These are numerical NPC chassis, not new monster combat rules.
    for(const [i,label] of [unit.strike,unit.shot,"Natural Carapace"].entries())if(kit[i]){
      kit[i].name=label;
      kit[i].system.name=label;
      kit[i].system.description="Natural profile using a rulebook equipment baseline. Not loot.";
      kit[i].system.price=0;
    }
  }
  source.items.push(...kit.filter(Boolean));
  const result=actorArtwork(displayFields(source),{generated:true});
  if(f==="wild-waters") {
    const img="systems/ocean-sovereigns-d20/assets/bestiary/"+faunaArt[r];
    result.img=img;result.prototypeToken.texture.src=img;
  }
  return result;
}
export function rosterKey(faction,role,level){
 return level===npcRoles[role].level?faction+":"+role:faction+":"+role+":"+level;
}
export function buildRosterNpc(faction,role,level){
 if(!Object.hasOwn(factionProfiles,faction)||!Object.hasOwn(npcRoles,role)||
   !Number.isInteger(level)||level<1||level>ENCOUNTER_MAX_LEVEL)throw RangeError("Choose a roster level from 1 to "+ENCOUNTER_MAX_LEVEL+".");
 const unit=factionProfiles[faction].roles[role];
 return buildFactionNpc({faction,role,level,name:unit.title+" (Lv "+level+")"});
}
export function* rosterEntries(){
 for(const faction of Object.keys(factionProfiles))for(const role of roleKeys)
  for(let level=1;level<=ENCOUNTER_MAX_LEVEL;level++)
   yield {key:rosterKey(faction,role,level),faction,role,level};
}
// One representative per archetype for catalogue consumers; the native
// compendium build iterates all levels via rosterEntries().
export const factionNpcRows = Object.entries(factionProfiles).flatMap(([faction])=>roleKeys.map(role=>[
  rosterKey(faction,role,npcRoles[role].level),buildRosterNpc(faction,role,npcRoles[role].level)
]));
