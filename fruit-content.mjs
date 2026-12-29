import {cropProfile} from "./vegetable-art.mjs";
import {canonicalFruitFamily,powerVegetableText,normalizeFruitDocument} from "./fruit-families.mjs";
import {fruitsA} from "./fruits-a.mjs";
import {fruitsB} from "./fruits-b.mjs";
import {fruitsC} from "./fruits-c.mjs";
import {FRUIT_RULES} from "./fruit-progression.mjs";

const escape=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const fruits=[...fruitsA,...fruitsB,...fruitsC].sort((a,b)=>a.n-b.n);
export const fruitSlug=x=>String(x).normalize("NFKD").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const fruitImage=f=>`systems/ocean-sovereigns-d20/assets/fruit-art/${String(f.n).padStart(3,"0")}-${fruitSlug(f.name)}.svg`;

export const commonFruitRules=[FRUIT_RULES.obtain,FRUIT_RULES.lottery,FRUIT_RULES.weaknesses].join(" ");
export const fruitSourcePages=[25,103,110,111,112,113,114];
// Each Elementwake's elemental relation is a campaign ruling, distinguishing
// awareness/Haki exceptions from the local manifestation's practical limit.
const elements={
  3:["sunlit motes","sharply backlit gaps and dry reflective surfaces","complete light-proof containment","heat"],
  23:["dry moving air","loose, light material and unobstructed passages","sealed confinement and a sustained stronger countercurrent","physical"],
  30:["cool morning mist","open-air sight lines and dry surfaces","dry heat sufficient to disperse the droplets","cold"],
  35:["fine glassy pollen","detecting cracks and tracing still air","a damp coating that clumps the grains","physical"],
  40:["amber grains of sleet","slick surfaces and brief cold contact","sustained heat that melts the grains","cold"],
  50:["static electricity","exposed conductive paths","adequate insulation that breaks the discharge path","electric"],
  60:["drying suspended foam","small slick patches and exposed damp surfaces","sustained saturation or a strong dispersing wind","physical"],
  66:["a coastal breeze","open leeward paths and loose airborne dust","a tight sealed enclosure or a stronger opposing airflow","physical"]
};
const animals={
  14:["eyed moth","glide","Spot"],29:["beaver","brace","Climb"],36:["shore crab","brace","Balance"],
  41:["lantern moth","glide","Spot"],45:["tree pangolin","grip","Climb"],54:["cold-weather gull","glide","Spot"],
  56:["flying gecko","glide","Climb"],57:["marsh hare","dash","Listen"],62:["musk ox","brace","Balance"],
  67:["dune ibex","grip","Balance"],69:["skymarten","grip","Listen"],70:["inkquail","dash","Hide"],
  71:["lamploom moth","glide","Listen"],72:["embernewt","grip","Climb"],73:["glass cicada","glide","Listen"],
  74:["ash gnat","glide","Spot"],75:["cinder otter","dash","Balance"],76:["fern eel","dash","Hide"],
  77:["reedfin eel","dash","Escape Artist"],78:["choir ray","brace","Perform"],79:["frostcap seal","brace","Balance"],
  80:["salt owl","glide","Move Silently"],81:["thorn dormouse","grip","Sleight of Hand"],
  82:["cabinet gecko","grip","Hide"],83:["mossback bison","brace","Balance"],84:["amber palp spider","grip","Sleight of Hand"],
  85:["bramble mole","grip","Search"],86:["rainribbon glider","glide","Balance"],88:["breakwater asp","grip","Balance"],
  89:["kiteclaw hawk","grip","Climb"],90:["glasswing crane","glide","Balance"],91:["nightvelvet bat","glide","Tumble"],
  92:["fossil snail","brace","Knowledge"],93:["bog kite","glide","Balance"],94:["copper lyrebird","dash","Perform"],
  95:["spindle gecko","grip","Climb"],97:["ribbon cricket","dash","Sleight of Hand"],98:["prism silkworm","grip","Perform"]
};
const skillDC="Campaign save DC: 10 + half the user’s level (round down) + Constitution modifier. Use the saving throw named in the feat; this is a starter-list convention, not a universal Ocean Sovereigns D20 formula.";
const isHostile=f=>/\b(failed|fails|must make)\b/i.test(f.effect)&&/save/i.test(f.effect);
const timing=f=>{
 if(isHostile(f))return "No daily pool. A target that succeeds on its saving throw cannot be targeted again with this technique this encounter.";
 if(/\bmove\s+(up to\s+)?5\s*(feet|ft)|slide|descent|falling damage/i.test(f.effect))return "No daily pool. At most once per turn; any movement uses the user’s existing movement allowance.";
 if(f.type==="Elementwake")return "No daily pool. This manifestation requires conscious use; only one instance of this technique can be active at a time.";
 if(/unattended|item|held object|rope|mundane object/i.test(f.effect))return "No daily pool. Only one affected object or mark may be active at a time.";
 if(f.type==="Wildblood")return "No daily pool. Only one Wildblood stance is active at a time; the starter effect is applied on entering this stance.";
 return "No daily pool. At most once per turn. Its bonus does not stack with itself.";
};
const makeFeat=(id,title,text,{requires=[],acquisition="list-choice",...more}={})=>({id,title,text,requires,acquisition,...more});
const staple=f=>makeFeat("starter",f.technique,`${f.effect} ${timing(f)}${isHostile(f)?` ${skillDC}`:""}`,{mode:"original-campaign"});
const stance=(i,title,text)=>makeFeat(`zoan-stance-${i}`,`Stance ${["","I","II","III","IV","V","VI","VII"][i]} — ${title}`,text,
 {requires:i===1?[]:[`zoan-stance-${i-1}`],acquisition:i===1?"automatic":"normal-purchase",mode:"original-campaign",ordinal:i});
const adaptations={
  glide:"For the active stance, reduce one instance of falling damage by 1d4, once per round. It does not grant flight or stop a fall.",
  brace:"For the active stance, gain +2 on the first opposed Strength check each round to stay planted on firm footing. Voluntary movement ends the benefit for that round.",
  grip:"For the active stance, gain +2 on the first Climb check each round involving a rough or naturally edged surface. No benefit on a ceiling or slick surface.",
  dash:"For the active stance, up to 5 ft of each round’s normal land movement ignores one patch of non-magical difficult ground. It never grants extra movement."
};
function zoanFeats(f){
 const spec=animals[f.n];
 if(!spec)throw Error("Missing Wildblood model for "+f.name);
 const [animal,adapt,skill]=spec, technique=f.technique;
 return [
  stance(1,technique,`${f.effect} This free opening stance manifests a ${animal} trait and ends at the end of your next turn unless its specific effect expires sooner. It affects one check or target as printed, has no daily pool and never stacks with another stance. ${f.limit}${isHostile(f)?` ${skillDC}`:""}`),
  stance(2,"Animal Shape",`Use a standard action to assume recognizable ${animal} shape. For up to 1 minute or until you switch stances, gain +2 on one ${skill} check made with the animal’s natural anatomy. No swimming is granted, and the form does not increase your reach or equipment capacity.`),
  stance(3,"Hybrid Shape",`Use a standard action to enter a humanoid hybrid of your ${animal} model for up to 1 minute. Gain +1 Defense against the first attack you are aware of in each round; no benefit while helpless or surprised. No size, damage or health change.`),
  stance(4,"Specialized Anatomy",`Assume the ${animal} adaptation with a standard action, for up to 1 minute. ${adaptations[adapt]}`),
  stance(5,"Measured Pounce",`As a standard action, enter an offensive ${animal} hybrid stance and make one ordinary Unarmed Strike against a target already in reach as part of activating it. On a hit, add 1d4 physical damage. The stance ends after this one attack. No extra attack, approach, or free movement.`),
  stance(6,"Focused Instinct",`Use a standard action to enter an alert ${animal} stance for up to 1 minute. Once each round, add +2 to the first ${skill} check relying on an existing ordinary cue in reach or within the skill’s normal scope; no new supernatural sense. It does not stack with Stance II.`),
  stance(7,`Giant ${animal}`,`Use a standard action to take the giant form of the ${animal}, combining the abilities of Stances I–VI. The GM determines suitable size and resultant space and reach from the size rules, controls the form, and selects targets at random without distinguishing allies from enemies. It gets no extra actions or attacks beyond its normal turn. The GM adjudicates a natural end to the giant form until Domesticated is learned.`),
  makeFeat("domesticated","Domesticated","While in Stance VII you control the giant form, can distinguish allies and enemies, and can end that stance as a full-round action. Current and maximum HP are doubled while in Stance VII only. Do not treat toggling the form as a source of permanent healing; adjudicate any excess or current-HP conversion with the GM.",
   {requires:["zoan-stance-7"],mode:"core-rule"}),
 ];
}
const branches={
  reach:["Extended Pattern","Once per encounter, when using the starting technique with a positive listed range, increase that range by 5 ft. Touch remains touch. Targets and areas do not increase."],
  precision:["Repeatable Mark","Once per encounter, increase the starting technique’s single friendly skill-check bonus by +1. It still applies to one check and never stacks with another use."],
  tempo:["Practiced Timing","Once per encounter, begin the starting technique without ending it early when taking an ordinary movement action. It still expires after the next printed check or duration and cannot exceed 1 minute."],
  guard:["Counter Pattern","As a standard action, gain +2 on one opposed check to retain a held mundane object before your next turn. No benefit to attacks, grapples, or carrying capacity. Once per encounter."],
};
function parameciaFeats(f){
 const hostile=isHostile(f);
 const supportive=/gain(?:s)? \+1/i.test(f.effect)&&/check|save|roll/i.test(f.effect)&&!hostile;
 const touch=/\btouch\b|\breach\b/.test(f.effect);
 const distant=/\bwithin \d+\s*(feet|ft)\b/.test(f.effect)&&!touch;
 const objectMotion=/object|container|object(s)? you|item/.test(f.effect)&&/pivot|slide|draw|move/.test(f.effect);
 const linger=/until|round|minute/.test(f.effect);
 const [name,details]=branches[supportive?"precision":distant?"reach":touch?"guard":"tempo"];
 const change=supportive?"Using the starter, increase its bonus to one check, save, or roll by +1; the extra bonus never stacks with Repeatable Mark."
    :hostile?"When using the starter, increase its stated save DC by 1. This applies to one affected creature."
    :objectMotion?"When using the starter to move one unattended object, increase total displacement by up to 5 ft along the same legal path. Existing weight, target and obstacle limits remain."
    :"As a standard action, steady one unattended object within reach using a trace of the fruit’s effect. Gain +2 to the next opposed Strength check to prevent its displacement before your next turn.";
 const reprise=linger?"You may sustain a non-damaging mark for one additional round as a standard action. It affects only the original object or willing target, cannot refresh a spent single-check bonus and does not affect creatures that previously saved."
    :objectMotion?"As a standard action after the starter has moved an ordinary object, briefly hold the object in place until the start of your next turn. It has no additional weight or durability and any creature able to move it normally may pull it free."
    :"After using the starter, use a separate standard action to retain one faint and harmless visual trace for up to 1 minute. Gain +1 on one Search check related to that trace. Covering or moving the marked surface removes the trace.";
 return [
  staple(f),
  makeFeat("expression",`${f.technique}: ${name}`,`${details} ${f.limit}`,{requires:["starter"],mode:"original-campaign"}),
  makeFeat("reinforcement",`${f.technique}: Reinforcement`,`${change} Once per encounter. Only one Reinforcement effect may be active at a time.`,
   {requires:["expression"],minimumLevel:6,mode:"original-campaign"}),
  makeFeat("impact",`${f.technique}: Directed Impact`,"As a standard action, focus the fruit’s effect into a single brief impact against a creature within reach. Make one normal close-range attack; on a hit deal 2d4 physical damage, with no additional condition or extension of reach. Once per encounter. This does not also perform the starting technique.",
   {requires:["reinforcement"],minimumLevel:10,mode:"original-campaign"}),
  makeFeat("refinement",`${f.technique}: Controlled Reprise`,`${reprise} Once per encounter.`,
   {requires:["reinforcement"],minimumLevel:10,mode:"original-campaign"})
 ];
}
function logiaFeats(f){
 const spec=elements[f.n];
 if(!spec)throw Error("Missing Elementwake affinity for "+f.name);
 const [element,strength,weakness,damageType]=spec;
 return [
  makeFeat("logia-body","Elementwake Body",`${FRUIT_RULES.logia} This fruit manifests as ${element}; its suggested natural counter is ${weakness}. It is particularly suited to ${strength}. No resistance is inferred from that descriptive advantage.`,
   {acquisition:"automatic",excludedFromLimit:true,mode:"core-rule"}),
  {...staple(f),requires:["logia-body"]},
  makeFeat("focused-manifestation",`${f.technique}: Focused Manifestation`,`As a standard action, direct ${element} at one visible creature within 10 ft. On a failed Reflex save, deal 1d4 ${damageType} damage; otherwise no effect. Once per round. An effective elemental counter prevents the technique. ${skillDC}`,{requires:["starter"],mode:"original-campaign"}),
  makeFeat("elemental-screen",`${f.technique}: Elemental Screen`,`As a standard action, create a brief screen of ${element}. Gain +2 to the next Reflex save against a targeted effect you perceive before your next turn. Once per encounter; no automatic dodge, cover, movement through barriers, or exemption from natural counters.`,{requires:["starter"],minimumLevel:6,mode:"original-campaign"}),
  makeFeat("directed-surge",`${f.technique}: Directed Surge`,`As a standard action, send a concentrated wave of ${element} at one creature within 15 ft. It takes 2d6 ${damageType} damage on a failed Reflex save, or half on a success. Once per encounter. The natural counter still applies. ${skillDC}`,{requires:["focused-manifestation"],minimumLevel:10,mode:"original-campaign"})
 ];
}
export const buildFruitFeatList=f=>{
 f={...f,type:canonicalFruitFamily(f?.type)};
 return f.type==="Wonderweave"?parameciaFeats(f):f.type==="Wildblood"?zoanFeats(f):f.type==="Elementwake"?logiaFeats(f):[];
};

export function describeFruit(f){
 f=f&&{...f,type:canonicalFruitFamily(f.type)};
 if(!f || !["Wonderweave","Wildblood","Elementwake"].includes(f.type))throw new Error("Missing supported fruit family.");
 const feats=buildFruitFeatList(f);
 const s=feats.find(x=>x.id==="starter"||x.id==="zoan-stance-1");
 const family={
  Wonderweave:"This Wonderweave changes only what its currently learned feats say. It remains physical and gains no general damage immunity.",
  Wildblood:FRUIT_RULES.zoan,
  Elementwake:feats[0].text
 }[f.type];
 return normalizeFruitDocument({version:2,index:f.n,family:f.type,look:cropProfile(f).look,form:family,starter:f.technique,starterRules:f.effect,counterplay:f.limit,
   pool:timing(f),save:isHostile(f)?skillDC:"",sourcePages:[...fruitSourcePages],
   progressionRules:[FRUIT_RULES.advancement, FRUIT_RULES.firstLevel],
   featList:feats,
   growth:feats.filter(x=>x.id!==s.id).map(x=>({...x,text:`${x.minimumLevel?`Campaign prerequisite: level ${x.minimumLevel}. `:""}${x.text}`})),
   common:commonFruitRules});
}
export function fruitItem(f){
 const card=describeFruit(f), crop=cropProfile(f);
 const description=[
  card.look,
  `${card.starter}: ${card.starterRules}`,
  `Counterplay: ${card.counterplay}`,
  `Use: ${card.pool}`,
  card.save,
  card.form,
  ...card.progressionRules,
  card.common,
 ].filter(Boolean).join("\n\n");
 return {name:crop.name,type:"devilFruit",img:fruitImage(f),
  system:{name:crop.name,rulePage:110,type:card.family,description,feats:card.featList.map(x=>x.title)},
  flags:{"ocean-sovereigns-d20":{fruitDesign:card}}};
}
export const originalFruitRows=fruits.map(f=>[`original-fruit-${String(f.n).padStart(3,"0")}`,fruitItem(f)]);
export function fruitDiscoveryTable(documents){
 const rows=documents.filter(d=>d.flags?.["ocean-sovereigns-d20"]?.fruitDesign).sort((a,b)=>a.flags["ocean-sovereigns-d20"].fruitDesign.index-b.flags["ocean-sovereigns-d20"].fruitDesign.index);
 if(!rows.length)throw Error("A Power Vegetable discovery table requires at least one fruit document.");
 return {name:"Discover an Original Power Vegetable",img:fruitImage(fruits[0]),formula:`1d${rows.length}`,replacement:true,displayRoll:true,
  description:`${FRUIT_RULES.table} ${FRUIT_RULES.lottery}`,
  flags:{"ocean-sovereigns-d20":{rollTable:"original-devil-fruits"}},
  results:rows.map((d,i)=>({_id:"FRUITDRAW"+String(i+1).padStart(7,"0"),type:"document",name:d.name,
   description:`${escape(d.system.type)} · Original campaign option`,documentUuid:`Compendium.ocean-sovereigns-d20.devil-fruits.Item.${d._id}`,img:d.img,range:[i+1,i+1],weight:1,drawn:false}))};
}

export function vegetableDisplay(doc){
 const raw=doc.flags?.["ocean-sovereigns-d20"]?.fruitDesign;
 const source=raw?fruits.find(f=>f.n===raw.index):undefined;
 const crop=source?cropProfile(source):null;
 const name=crop&&doc.name===source.name?crop.name:powerVegetableText(doc.name);
 if(!raw)return {name};
 const card=normalizeFruitDocument(raw);
 if(crop&&card.look!==crop.look){
  const prior=raw.look;card.look=crop.look;
  const description=typeof doc.system?.description==="string"&&prior?doc.system.description.replace(prior,crop.look):undefined;
  return {name,card,look:crop.look,description};
 }
 return {name,card};
}
