import {buildCharacter,quickDraft} from "./creation-rules.mjs";
import {actorArtwork} from "./system-art.mjs";
import {creatures,legends} from "./bestiary-data.mjs";
const levels={creature:[1,3,6,9,13],legend:[2,4,7,10,14]};
const damage=["1d4","1d8","2d6","3d6","4d6"];
const key=name=>name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const nonlethal=/limpet|skimmer|cormorant|heron|grazers|snail/i;
const boosted=["leviathan","eel","turtle"];
export const encounterEntries=[
 ...creatures.map((r,i)=>({kind:"creature",group:i<7?"Leviathan King":"Coastal and Island Wildlife",name:r[0],tier:r[1],art:r[2],place:r[3],hook:r[4],counter:r[5],attack:r[6],i})),
 ...legends.map((r,i)=>({kind:"legend",group:"Sea Legend",name:r[0],tier:r[1],role:r[2],place:r[3],art:r[4],hook:r[5],attack:r[6],signature:r[7],counter:r[8],i}))
].map(r=>({...r,id:key(r.name),img:"systems/ocean-sovereigns-d20/assets/bestiary/"+key(r.name)+".svg"}));
export const expansionPacks=[
 {name:"tide-bestiary",label:"Tide Bestiary",type:"Actor",entries:encounterEntries.filter(e=>e.kind==="creature")},
 {name:"sea-legends",label:"Sea Legends",type:"Actor",entries:encounterEntries.filter(e=>e.kind==="legend")}
];
export function buildLegendEncounter(e){
 const creature=e.kind==="creature", royal=e.group==="Leviathan King", aquatic=creature&&(/leviathan|eel|ray|squid/i.test(e.art)||royal), flying=creature&&(/bird|insect/.test(e.art)||e.name==="Sail-Edge Manta");
 const ranged=!creature&&e.role==="Marksman", martial=creature||e.role==="Brute"||e.role==="Skirmisher";
 const level=levels[e.kind][e.tier-1], baseClass=ranged?"Marksman":martial?"Brawler":"Warrior";
 const actualGiant=royal||e.name.startsWith("Galehorn");
 const size=royal?e.tier===5?"Colossal":"Gargantuan":actualGiant?"Huge":creature&&e.tier===1?"Small":creature&&e.tier>=3?"Large":"Medium";
 const race=actualGiant?"Giant":"Human";
 const draft=quickDraft({name:e.name,level,race,size,class:baseClass,career:"Pirate",mainAttack:ranged?"ratk":martial?"uatk":"watk",alignment:"Neutral",faction:creature?e.group:e.place,biography:[
  "Original Ocean Sovereigns D20 campaign profile. Threat band "+e.tier+"/5 is table guidance, not an official challenge rating. This encounter uses custom Health Points, Damage Reduction and weapon dice, not character creation adjustments.",
  creature?"Habitat: "+e.place:"Faction: "+e.place,e.hook,"Counterplay: "+e.counter,
  ...(royal?["For ship scenes, use its telegraph and allow escape via the charted lane. These strikes use actor HP; the GM must separately adjudicate hull damage."]:[])
 ].join("\n")});
 const data=buildCharacter(draft,"npc");
 if(creature){
  data.system.race=e.group==="Leviathan King"?"Leviathan King":"Wild Creature";
  data.system.speed={land:aquatic?0:(e.art==="snail"?10:25),water:aquatic?30+10*e.tier:/crab|hound|snail/.test(e.art)?15:0,air:flying?25+5*e.tier:0};
  if(e.name==="Sail-Edge Manta")data.system.speed={land:0,water:0,air:45};
 }
 // Scenario calibration only; creature scale is not a new character-generation rule.
 const bulk=royal?2:creature&&boosted.includes(e.art)?1:0;
 data.system.hpMax=royal?20+level*5:Math.min(data.system.hpMax,14+level*5)+(bulk?4:0);
 if(e.tier===5)data.system.hpMax+=royal?25:20;
 data.system.hp=data.system.hpMax;
 data.system.hpNonlethal=data.system.hpMax;
 data.system.dr=Math.min(data.system.dr,Math.max(1,e.tier-1))+(royal?1:0)+(e.tier===5?1:0);
 if(martial&&data.system.primarySkills.uatk?.attribute)data.system.primarySkills.uatk.attribute.primary="str";
 const type=/scald|cinder/.test(e.attack.toLowerCase())?"heat":/col[d]|frost/.test(e.attack.toLowerCase())?"cold":/mirror/.test(e.attack.toLowerCase())?"energy":/rivet/.test(e.attack.toLowerCase())?"electric":"physical";
 const dice=creature&&nonlethal.test(e.name)?"1d3":e.tier===5&&type==="physical"?"5d6":damage[e.tier-1];
 const say=creature?e.hook+" Counterplay: "+e.counter:"Primary strike for "+e.name+". Signature effects are separate and do not trigger on an ordinary hit.";
 data.items=[
  {name:e.attack,type:"weapon",img:e.img,system:{name:e.attack,description:say,type:martial?"Natural Strike":"Special Weapon",category:ranged?"Ranged":martial?"Martial":"Melee",quantity:1,equipped:true,melee:ranged?0:1,range:ranged?30:0,dmg:dice,damageType:type,attackBonus:royal?4:e.tier===5&&type==="physical"?2:0,critRng:"20",critDmg:"x2"},flags:{"ocean-sovereigns-d20":{proficient:true}}},
  {name:creature?"Behavior and Counterplay":"Signature Technique",type:"power",img:e.img,system:{name:creature?"Behavior and Counterplay":"Signature Technique",description:creature?e.hook+" "+e.counter:(e.signature+" Suggested homebrew save DC: "+(10+Math.ceil(level/2))+". Use once per scene; do not stack it with a normal attack. Counterplay: "+e.counter)}},
  ...data.items
 ];
 data.img=e.img;data.prototypeToken={...data.prototypeToken,width:royal?e.tier===5?5:4:size==="Huge"?3:size==="Large"?2:1,height:royal?e.tier===5?5:4:size==="Huge"?3:size==="Large"?2:1,texture:{...data.prototypeToken.texture,src:e.img}};
 data.flags={...data.flags,"ocean-sovereigns-d20":{...data.flags?.["ocean-sovereigns-d20"],encounterProfile:{id:e.id,band:e.tier,habitat:e.place,group:e.group,original:true}}};
 return actorArtwork(data);
}
