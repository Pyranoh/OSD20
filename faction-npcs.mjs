import {actorArtwork} from "./system-art.mjs";
import {buildCharacter, featState, quickDraft, skillsFor, validateCharacter} from "./creation-rules.mjs";
import {bookEquipment} from "./creation-equipment.mjs";

/** Homebrew roster archetypes built with ordinary player-character math.
 *  Recommended levels are generator defaults, not official challenge ratings.
 */
export const npcRoles = Object.freeze({
  skirmisher: Object.freeze({label:"Skirmisher",level:1,baseClass:"Rogue",melee:"dagger",ranged:"sling",armor:"leather",
    blurb:"Light equipment and favored skills for mobility and awareness."}),
  guard: Object.freeze({label:"Guard",level:2,baseClass:"Warrior",melee:"spear",ranged:"javelin",armor:"scale-mail",
    blurb:"A steady defender with heavier equipment and a favored Defense skill."}),
  marksman: Object.freeze({label:"Marksman",level:2,baseClass:"Marksman",melee:"dagger",ranged:"light-crossbow",armor:null,
    blurb:"A ranged specialist trained in Ranged Shot and Spot."}),
  captain: Object.freeze({label:"Captain",level:5,baseClass:"Swordsman",melee:"longsword",ranged:"sling",armor:"studded-leather",
    blurb:"A veteran with a favored Weapon Attack skill and a practical command profile."})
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
const roleKeys=Object.keys(npcRoles);
export const factionProfiles=Object.freeze(Object.fromEntries(factions.map(([key,label,career,titles,extras])=>[
  key,Object.freeze({key,label,career,roles:Object.freeze(Object.fromEntries(roleKeys.map((r,i)=>[
    r,Object.freeze({key:r,title:titles[i],...extras[r]})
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
  captain:["intimidate","senseMotive","diplomacy","sailing","balance","concentration"]
};
function tuneDraftForRole(draft,role,gear){
  const access=new Set(skillsFor(draft));
  draft.favSecondary=[...new Set([...roleTraining[role].filter(k=>access.has(k)),...draft.favSecondary])].slice(0,7);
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
  const draft=quickDraft({name:title,level:n,class:roleDef.baseClass,career:profile.career,race:"Human",
    alignment:"Neutral",size:"Medium",faction:profile.label,biography:roleDef.blurb,
    prof_watk:melee?.name??"",prof_ratk:ranged?.name??""},
    {random:false});
  const source=buildCharacter(tuneDraftForRole(draft,r,[melee,ranged]),"npc");
  source.flags={...source.flags,"ocean-sovereigns-d20":{...source.flags?.["ocean-sovereigns-d20"],factionNpc:{version:1,faction:f,role:r,seed:token}}};
  source.items.push(...[powerGear(melee),powerGear(ranged),powerGear(armor)].filter(Boolean));
  return actorArtwork(source,{generated:true});
}
export const factionNpcRows = Object.entries(factionProfiles).flatMap(([faction])=>roleKeys.map(role=>[
  `${faction}:${role}`, {...buildFactionNpc({faction,role}),img:"systems/ocean-sovereigns-d20/assets/compendium-art/"+({skirmisher:"compass-0",guard:"crest-0",marksman:"compass-2",captain:"crest-2"}[role])+".svg"}
]));
