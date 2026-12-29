import { ATTRIBUTE_KEYS, PRIMARY_SKILLS, SECONDARY_SKILL_CATALOG, CLASSES, CAREERS, RACES, PRESTIGE_CLASSES, PRESTIGE_CAREERS, RESISTANCES } from "./catalog.mjs";
import { FEAT_ROWS } from "./creation-feat-data.mjs";

export const featId = (value) => String(value?.id ?? value?.name ?? value ?? "").normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fixedId = value => ({
  "craft-specialist-weapon": "specialist-weapon",
  "chore-boy": "chore-boy-girl", "chore-girl": "chore-boy-girl",
  "stunning-shout": "stunning-roar", "will-save": "willpower-save",
  "fort-save": "fortitude-save", "ref-save": "reflex-save", "elemental-restistance": "elemental-resistance", paddlewheels:"paddle-wheels"
}[featId(value)] ?? featId(value));

const disadvantages = `
Aggression
Ambitious
Amnesia
Animal enmity
Anxiety disorder
Asthma
Attention deficit disorder
Bad luck
Bad reputation
Black sheep
Blindness
Brash
Chronic pain
Compulsive Judas
Compulsively healthy/hygienic
Consuming hobby
Covetous
Cowardice
Cruel
Curse
Cynic
Deafness
Death wish
Debt
Delusions
Dependant
Depression
Diabetic
Domineering
Drug addiction
Dyslexia
Eating disorder
Ecomaniac
Egotist
Fanaticism
Fixation
Flashbacks
Forgotten
Greedy
Guilt
Gullible
Habitual liar
Haemophilia
Haemophobia
Hatred
Haunted
Health/Hygiene negligent
Hypoallergenic
Hypochondriac
Illness
Impotence
Insomnia
Intolerance
Jealousy
Lack of Orientation
Lecherousness
Low pain threshold
Low self esteem
Maimed
Mania
Manic-depression
Manipulative
Martyr
Mental compulsion
Mental constriction
Migraine
Mistaken identity
Mortal enemy
Narcolepsy/Epilepsy
Needy
Nightmares
Oath of revenge
Oedipal
Panic disorder
Paranoia
Persecuted
Perverted
Phobia
Poltergeist
Post-traumatic stress disorder
Pretentious
Rationalist
Reactionary
Rebellious
Reckless gambler
Rival
Scarred
Schizophrenia
Secret
Self-injury
Sexual neurosis
Sexually repressed
Sexually tantalizing
Sleepwalker
Speech impediment
Split personality
Socially inept
Sociopath
Stalker
Sterile
Stoic
Submissive
Symbiotic link
Tourette's syndrome
Unwilling medium
Vain
Wanted
Weak immune system
`;
export const DISADVANTAGES = Object.freeze(disadvantages.trim().split("\n").map(line => {
  const name=line;
  const label=name[0].toUpperCase()+name.slice(1);
  return Object.freeze({id:featId(name),name,label,page:21});
}));

// Stances, actions, equipment, and situational bonuses do not modify base statistics.
const permanent = {
  fame: {skills:{intimidate:3}},
  barista: {skills:{cooking:1}},
  "sous-chef": {skills:{cooking:2}},
  "executive-chef": {skills:{cooking:2}},
  "skilled-hands": {skills:{sleightOfHand:2}},
  vitamins: {resistances:Object.fromEntries(Object.keys(RESISTANCES).map(key=>[key,1]))},
  "bedside-manner": {skills:{diplomacy:1,gatherInformation:1,senseMotive:1}},
  "daily-vitamins": {skills:{fortitudeSave:1,willpowerSave:1}},
  "law-and-order": {skills:{diplomacy:1,intimidate:1}},
  "chore-boy-girl": {skills:{fortitudeSave:1}},
  "petty-officer": {attributes:{con:1},skills:{fortitudeSave:1}},
  commander: {skills:{defense:2}},
  "peace-main-pirate": {skills:{diplomacy:3,intimidate:-3}},
  "morganeer-pirate": {skills:{intimidate:3,diplomacy:-3}},
  "iron-skin": {dr:1},
  "improved-speed": {land:5}
};
const overrides = {
  "devil-fruit-user": "GM approval to start with a Devil Fruit",
  "haoshoku-haki": "Will Save 18 Ranks, GM confirmation of rare innate Haki potential",
  "intelligent-defense":"",
  "dial-mastery":"Sky Tribesman"
};
const translations = {
  "brawlers-unarmed-strike":"Brawler’s Unarmed Strike",
  "weapon-proficiency-martial-weapons":"Weapon Proficiency: Martial Weapons",
  "weapon-proficiency-ranged":"Weapon Proficiency: Ranged",
  "weapon-proficiency-light-melee-weapons":"Weapon Proficiency: Light Melee Weapons",
  "weapon-proficiency-swords":"Weapon Proficiency: Swords",
  "weapon-proficiency-all-melee-weapons":"Weapon Proficiency: All Melee Weapons",
  "weapon-proficiency-shield-light-and-medium":"Weapon Proficiency: Shield (Light and Medium)",
  "armor-proficiency-light":"Armor Proficiency: Light",
  "armor-proficiency-light-and-medium":"Armor Proficiency: Light and Medium"
};
const nameFixes = {"it-s-bigger-on-the-inside":"It’s Bigger on the Inside","hunters-patience":"Hunter’s Patience","elemental-resistance":"Elemental Resistance"};
const featDefs = new Map();
for (const [rawName,source,page,category,rawPrereq] of FEAT_ROWS) {
  const id = fixedId(rawName);
  if (!id) continue;
  const name = nameFixes[id] ?? rawName.replaceAll("’S","’s");
  const feat = {id,name,label:translations[id] ?? name,source,page,category,prereq:overrides[id] ?? rawPrereq};
  if (!featDefs.has(id)) featDefs.set(id,[]);
  featDefs.get(id).push(feat);
}
export const FEATS = Object.freeze([...featDefs.values()].flat().map(x=>Object.freeze(x)));
const norm = x => featId(x).replaceAll("-"," ");
const requiredOptions={
  "ability-focus":"Choose the feat that calls for an opposing saving throw",
  "ancient-bloodline":"Choose a race other than your own",
  "critical-focus":"Choose the main attack skill",
  "elemental-resistance":"Select the resistance type adjudicated by the GM",
  "heroic-attribute":"Choose the attribute to increase",
  "selective-amnesia":"Choose the two affected skills",
  "skill-affinity":"Choose two related secondary skills",
  "skill-focus":"Choose one secondary skill",
  "skill-mastery":"Choose three secondary skills",
  "talented":"Choose two secondary skills you do not already have access to",
  "weapon-proficiency":"Assign weapon proficiency from the class description"
};
const labels = {
  str:"Strength",dex:"Dexterity",con:"Constitution",int:"Intelligence",wis:"Wisdom",cha:"Charisma",
  ...RESISTANCES,
  ...Object.fromEntries([...Object.entries(PRIMARY_SKILLS), ...Object.entries(SECONDARY_SKILL_CATALOG)].map(([k,v])=>[k,v.label]))
};
const skills = Object.fromEntries([...Object.entries(PRIMARY_SKILLS), ...Object.entries(SECONDARY_SKILL_CATALOG)]
  .map(([k,v])=>[norm(v.label),k]));
Object.assign(skills,{"will save":"willpowerSave","fort save":"fortitudeSave","ref save":"reflexSave","weapon attacks":"weaponAttack","ranged attack":"rangedShot","unarmed attack":"unarmedStrike"});
const attackKeys=["weaponAttack","unarmedStrike","rangedShot"];
const saveKeys=["fortitudeSave","reflexSave","willpowerSave"];
const abilityAliases={strength:"str",constitution:"con",dexterity:"dex",intelligence:"int",wisdom:"wis",charisma:"cha"};
const tagKeys = Object.fromEntries([...CLASSES,...CAREERS,...RACES,...PRESTIGE_CLASSES,...PRESTIGE_CAREERS].map(x=>[norm(x),x]));
Object.assign(tagKeys,{fishmen:"Fishman",humans:"Human",giants:"Giant","sky tribesmen":"Sky Tribesman",cyborgs:"Cyborg",
  "longarm tribesmen":"Longarm Tribesman","longleg tribesmen":"Longleg Tribesman"});
const classLabel = value => value;
const knownSelections = state => [...(state.granted ?? []), ...(state.selected ?? [])].map(fixedId);
const number = (obj,property) => Number(obj?.[property] ?? obj ?? 0);
const level = state => Number(state.level ?? 1);
const keyLabels = key => labels[key] ?? PRIMARY_SKILLS[key]?.label ?? SECONDARY_SKILL_CATALOG[key]?.label ?? key;
const checkSkill = (concept, amount, state) => {
  let key = skills[concept];
  const specialized = concept.match(/^knowledge (.+)$/)?.[1];
  if (specialized) {
    const ranks = state.ranks ?? {};
    key=Object.keys(ranks).find(k=>norm(k.replace(/([A-Z])/g," $1"))===concept) ??
      ["knowledge."+featId(specialized), "knowledge_"+featId(specialized), "knowledge"+specialized.replace(/\b[a-z]/g,m=>m.toUpperCase()).replaceAll(" ","")].find(k=>Object.hasOwn(ranks,k));
    return {pass:key !== undefined && number(ranks[key],"rank")>=amount,text:`Knowledge (${specialized}) rank ${amount}`};
  }
  if(/^(main attack skill)$/.test(concept)) {
    if (attackKeys.includes(state.mainAttack)) return {pass:number(state.ranks?.[state.mainAttack],"rank")>=amount,text:`Main attack skill at rank ${amount}`};
    return {pass:false,manual:false,text:`Choose a main attack skill at rank ${amount}`};
  }
  if (/^(any |one )?(primary )?attack (skill|skills)$/.test(concept)) return {pass:attackKeys.some(x=>number(state.ranks?.[x],"rank")>=amount),text:`Any attack skill at rank ${amount}`};
  if (/^(any )?two save skills$/.test(concept)) return {pass:saveKeys.filter(x=>number(state.ranks?.[x],"rank")>=amount).length>=2,text:`Two saving throw skills at rank ${amount}`};
  if (!key) return null;
  return {pass:number(state.ranks?.[key],"rank")>=amount,text:`${keyLabels(key)} rank ${amount}`};
};
const selectedHas = (state,name) => {
  const id=fixedId(name);
  if (knownSelections(state).includes(id)) return true;
  if (id==="armor-proficiency-medium" && knownSelections(state).some(x=>/^armor-proficiency-light-and-medium$|^armor-proficiency-all$/.test(x))) return true;
  if (id==="armor-proficiency-light" && knownSelections(state).some(x=>/^armor-proficiency-light-and-medium$|^armor-proficiency-all$/.test(x))) return true;
  if ((id==="weapon-proficiency-shield-light" || id==="weapon-proficiency-shield-medium") && knownSelections(state).includes("weapon-proficiency-shield-light-and-medium")) return true;
  return false;
};
const attributeScore=(state,k)=>{
  const o=state.attributes?.[k];
  return number(typeof o==="object" ? (o.value??o.base??0):o,"value");
};
function condition(raw,state) {
  const original=raw.trim().replace(/\.$/,"");
  const key=norm(original).replace(/^(must be an? |must have an? )/,"").replace(/ (?:race|class|career)$/,"")
    .replace(/\b(strength|constitution|dexterity|intelligence|wisdom|charisma)\b/g,(_,k)=>abilityAliases[k]);
  if (!key || /^(none|no prerequisite|n a)$/.test(key)) return {pass:true};
  if (Object.hasOwn(tagKeys,key)) {
    const tag=tagKeys[key];
    return {pass:[state.race,state.class,state.career,state.prestigeClass,state.prestigeCareer].some(x=>norm(x)===norm(tag)),text:classLabel(tag)};
  }
  let m;
  if ((m=key.match(/^(?:character )?(?:level|lvl) (\d+)(?: or (?:higher|above))?$/)) || (m=key.match(/^character (\d+)$/))) {
    return {pass:level(state)>=Number(m[1]),text:`Level ${m[1]}`};
  }
  if (/^must be chosen at first level$/.test(key))
    return {pass:level(state)===1,text:"First level only"};
  if ((m=key.match(/^(str|con|dex|int|wis|cha)(?: or (str|con|dex|int|wis|cha))? (\d+)$/))) {
    const attrs=[m[1],m[2]].filter(Boolean);
    return {pass:attrs.some(a=>attributeScore(state,a)>=Number(m[3])),text:`${attrs.map(a=>labels[a]).join(" or ")} at least ${m[3]}`};
  }
  if ((m=key.match(/^(\d+) (str|con|dex|int|wis|cha)$/)))
    return {pass:attributeScore(state,m[2])>=Number(m[1]),text:`${labels[m[2]]} at least ${m[1]}`};
  if ((m=key.match(/^(good|evil|neutral) (good|evil|neutral)$/))) {
    const moral=norm(state.alignment).split(" ").at(-1);
    return {pass:[m[1],m[2]].includes(moral),text:"Compatible alignment (see feat)"};
  }
  if ((m=key.match(/^(.+?) (\d+)(?: ranks?)?$/)) && checkSkill(m[1],+m[2],state)) return checkSkill(m[1],+m[2],state);
  // "Diplomacy or Intimidate 5 Ranks": both alternatives share the same threshold.
  if ((m=key.match(/^(.+ or .+?) (\d+)(?: ranks?)?$/))) {
    const choices=m[1].split(" or ").map(k=>checkSkill(k,+m[2],state));
    if (choices.every(Boolean)) return {pass:choices.some(x=>x.pass),text:choices.map(x=>x.text).join(" or ")};
  }
  if ((m=key.match(/^cannot (have|be) (?:a |an )?(.+)$/))) {
    if (m[1]==="be" && ["good","evil","neutral","lawful","chaotic"].includes(m[2]))
      return {pass:Boolean(state.alignment) && !norm(state.alignment).split(" ").includes(m[2]),text:`Not ${m[2]}`};
    if(m[1]==="have"||featDefs.has(fixedId(m[2]))) return {pass:!selectedHas({...state,selected:[...(state.selected??[]),...(state.allSelected??[])]},m[2]),text:`Must not have "${translations[fixedId(m[2])] ?? m[2]}"`};
  }
  if (/^(must have at least one haki feat|one haki feat|any haki feat)$/.test(key))
    return {pass:knownSelections(state).some(id=>featDefs.get(id)?.some(f=>f.source==="Haki")),text:"At least one Haki feat"};
  if ((m=key.match(/^(\d+) (?:ranks|levels) (?:in|of) (.+)$/))) {
    return {pass:knownSelections(state).filter(id=>id===fixedId(m[2])).length>=Number(m[1]),text:`${m[1]} ranks in ${m[2]}`};
  }
  if (featDefs.has(fixedId(key)) || /^((weapon|armor) proficiency)\b/.test(key))
    return {pass:selectedHas(state,key),text:`Feat "${translations[fixedId(key)] ?? featDefs.get(fixedId(key))?.[0]?.label ?? original}"`};
  const alternatives=original.split(/\s+or\s+/i);
  if (alternatives.length>1) {
    const parts=alternatives.map(x=>condition(x,state));
    if(parts.some(x=>x.pass)) return {pass:true};
    return {pass:false,manual:parts.some(x=>x.manual),text:parts.map(x=>x.text).join(" or ")};
  }
  if (/^this feat can only be specially attained/.test(key)) return {pass:false,manual:false,text:"Only granted automatically by a class or prestige class"};
  if ((m=key.match(/^(\d+) crafting feats purchased in your career path$/)))
    return {pass:knownSelections(state).filter(id=>featDefs.get(id)?.some(f=>f.source===state.career&&f.category==="CRAFTING")).length>=Number(m[1]),text:`${m[1]} crafting feats from your career`};
  // Unknown statements and editorially incomplete lines are explicit SL gates,
  // never treated as successfully checked numerical prerequisites.
  const manual = {
    "must have fought at least one pirate crew":"Must have fought at least one pirate crew",
    "must have seen a devil fruit before in person":"Must have seen a Devil Fruit in person"
  };
  if((m=key.match(/^must have a specialist weapon which deals (cold|heat|electrical) damage$/))) {
    const kind={cold:"cold",heat:"heat",electrical:"electric"}[m[1]];
    const element={cold:"Cold",heat:"Heat",electric:"Electricity"}[kind];
    return {pass:(state.items??[]).some(i=>i.type==="weapon"&&i.system?.damageType===kind&&i.system?.specialist===true),
      manual:true,text:`Requires a specialist weapon that deals ${element.toLowerCase()} damage`};
  }
  return {pass:false,manual:true,text:manual[key]??original};
}
function scoped(feat,state) {
  const source=feat.source;
  if (CLASSES.includes(source)) return norm(state.class)===norm(source);
  if (CAREERS.includes(source)) return norm(state.career)===norm(source);
  if (PRESTIGE_CLASSES.includes(source)) return norm(state.prestigeClass)===norm(source);
  if (PRESTIGE_CAREERS.includes(source)) return norm(state.prestigeCareer)===norm(source);
  if (RACES.includes(source)) return norm(state.race)===norm(source);
  return true;
}
const choiceOptions = {
  "heroic-attribute": [1,ATTRIBUTE_KEYS],
  "skill-affinity": [2,Object.keys(SECONDARY_SKILL_CATALOG)],
  "skill-focus": [1,Object.keys(SECONDARY_SKILL_CATALOG)],
  "skill-mastery": [3,Object.keys(SECONDARY_SKILL_CATALOG)],
  "talented": [2,Object.keys(SECONDARY_SKILL_CATALOG)],
  "ancient-bloodline": [1,RACES],
  "elemental-resistance": [1,Object.keys(RESISTANCES)]
};
export function featChoiceSpec(value,state={}) {
  const id=fixedId(value);
  const choice=Object.hasOwn(choiceOptions,id)?choiceOptions[id]:null;
  if(!choice) return null;
  let [count,keys]=choice;
  if(id==="ancient-bloodline") keys=keys.filter(k=>norm(k)!==norm(state.race));
  if(id==="talented") keys=keys.filter(k=>!Object.hasOwn(state.ranks??{},k));
  return {count,label:requiredOptions[id],options:keys.map(k=>({key:k,label:labels[k]??classLabel(k)??k}))};
}
export function featPrereqIssues(feat,state={}) {
  if(typeof feat==="string") {
    const variants=featDefs.get(fixedId(feat)) ?? [];
    feat=variants.find(f=>scoped(f,state)) ?? variants[0];
  }
  if(!feat) return [{reason:"Unknown feat.",manual:false}];
  const issues=[];
  if(!scoped(feat,state)) issues.push({reason:`Only available to ${classLabel(feat.source)}`,manual:false});
  if(feat.prereq===null) issues.push({reason:`Check the prerequisite on PDF page ${feat.page}`,manual:true});
  for(const raw of (feat.prereq??"").split(/,(?![^()]*\))/)) {
    const r=condition(raw,state);
    if(!r.pass) issues.push({reason:r.text,manual:!!r.manual});
  }
  const choiceSpec=featChoiceSpec(feat.id,state);
  if(choiceSpec && state.choices?.[feat.id]?.length) {
    const chosen=state.choices[feat.id];
    const valid=new Set(choiceSpec.options.map(o=>o.key));
    if(chosen.length!==choiceSpec.count||new Set(chosen).size!==choiceSpec.count||!chosen.every(x=>valid.has(x)))
      issues.push({reason:choiceSpec.label,manual:false});
  } else if (requiredOptions[feat.id] && feat.id!=="weapon-proficiency" && !(feat.id==="critical-focus"&&attackKeys.includes(state.mainAttack))) {
    issues.push({reason:requiredOptions[feat.id],manual:true});
  }
  if(feat.id==="skill-affinity"&&state.choices?.[feat.id]?.length)
    issues.push({reason:"The GM must confirm that both skills are related",manual:true});
  if (feat.id==="improved-speed") {
    const required=12+2*knownSelections(state).filter(id=>id===feat.id).length;
    if(attributeScore(state,"con")<required) issues.push({reason:`Constitution at least ${required}`,manual:false});
  }
  if (feat.id==="specialist-weapon-attack") {
    const count=knownSelections(state).filter(id=>id===feat.id).length;
    const required=4+2*count;
    if(number(state.ranks?.invent,"rank")<required) issues.push({reason:`Invent at rank ${required}`,manual:false});
  }
  return issues;
}
const repeats = {blooded:2,"armor-proficiency":3,"improved-speed":Infinity,"specialist-weapon-attack":Infinity};
export function validateFeats(ids,state={}) {
  const errors=[];
  const picked=(ids??[]).map(fixedId);
  const approved=new Set((state.approved??[]).map(fixedId));
  const l=level(state);
  const limit=5+Math.max(0,l-1)+Math.floor(Math.min(20,l)/3);
  if (picked.length>limit) errors.push(`At most ${limit} selectable feats at level ${l}.`);
  const previous=[];
  const granted=(state.granted??[]).map(fixedId);
  const known=picked.flatMap(id=>{
    const variants=featDefs.get(id)??[];
    const feat=variants.find(f=>scoped(f,state))??variants[0];
    if(!feat) { errors.push(`Unknown feat: ${id}.`); return []; }
    return [{id,feat}];
  });
  const armorGrants = granted.some(v=>v==="armor-proficiency-light-and-medium")?2:granted.includes("armor-proficiency-light")?1:0;
  let queue=known;
  // Resolve a legal acquisition order independently from checkbox/display order.
  // Only previously acquired talents may satisfy positive prerequisites.
  while(queue.length) {
    const waiting=[];
    const priorCount=previous.length;
    for(const {id,feat} of queue) {
      const owned=previous.filter(x=>x===id).length+granted.filter(x=>x===id).length+(id==="armor-proficiency"?armorGrants:0);
      if(owned>=(repeats[id]??1)) {
        errors.push(`"${feat.label}" has reached the supported selection limit.`);
        continue;
      }
      const ctx={...state,granted,selected:previous,allSelected:picked};
      const bonuses=featBonuses([...granted,...previous],state);
      ctx.attributes=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,attributeScore(state,k)+(bonuses.attributes[k]??0)]));
      const issues=featPrereqIssues(feat,ctx).filter(i=>!i.manual || !approved.has(id));
      if(issues.length) waiting.push({id,feat,issues});
      else previous.push(id);
    }
    if(previous.length===priorCount) {
      for(const {feat,issues} of waiting)
        for(const i of issues) errors.push(`${feat.label}: ${i.manual?"GM approval required: ":"Requires: "}${i.reason}.`);
      break;
    }
    queue=waiting;
  }
  return [...new Set(errors)];
}
export function featBonuses(ids=[],state={}) {
  const result={attributes:{},skills:{},resistances:{},hp:0,dr:0,land:0,defenseMode:"",unlocked:{}};
  const passives={alertness:["senseMotive"],athletic:["climb","jump","balance"],
    persuasive:["diplomacy","intimidate"],stealthy:["escapeArtist","moveSilently"]};
  const add=(target,k,val)=>{target[k]=(target[k]??0)+val;};
  for(const id of ids.map(fixedId)) {
    const features=permanent[id]??{};
    for(const k of ["attributes","skills","resistances"])
      for(const [name,value] of Object.entries(features[k]??{})) result[k][name]=(result[k][name]??0)+value;
    result.hp+=features.hp??0;
    result.dr+=features.dr??0;
    result.land+=features.land??0;
    if(id==="blooded") result.hp+=2*level(state);
    if(id==="lightning-reflexes") add(result.skills,"reflexSave",2+Math.floor(level(state)/5));
    if(passives[id]) for(const key of passives[id]) add(result.skills,key,number(state.ranks?.[key],"rank")>=10?4:2);
    if(id==="insight-defense") result.defenseMode=result.defenseMode==="dex-int"?"dex-int-wis":"dex-wis";
    if(id==="intelligent-defense") result.defenseMode=result.defenseMode==="dex-wis"?"dex-int-wis":"dex-int";
    if(id==="dial-mastery") Object.assign(result.unlocked,{knowledgeDials:"wis",inventDials:"int"});
    const optionSpec=featChoiceSpec(id,state);
    const chosen=[...new Set(state.choices?.[id]??[])].slice(0,optionSpec?.count??0);
    for(const choice of chosen) {
      if(id==="heroic-attribute"&&ATTRIBUTE_KEYS.includes(choice)) add(result.attributes,choice,2);
      if(id==="skill-focus"&&Object.hasOwn(SECONDARY_SKILL_CATALOG,choice)) add(result.skills,choice,3);
      if(id==="skill-affinity"&&Object.hasOwn(SECONDARY_SKILL_CATALOG,choice)) add(result.skills,choice,2);
      if(id==="elemental-resistance"&&Object.hasOwn(RESISTANCES,choice)) add(result.resistances,choice,level(state)+5);
      if(id==="talented"&&Object.hasOwn(SECONDARY_SKILL_CATALOG,choice)) result.unlocked[choice]=SECONDARY_SKILL_CATALOG[choice].attribute;
    }
  }
  return result;
}
const escape = s => String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
export function createFeatItems(ids=[],granted=[],state={}) {
  const copies={};
  return [...granted,...ids].map(raw=>[fixedId(raw),raw]).map(([id,raw])=>{
    const candidates=featDefs.get(id)??[];
    const feat=candidates.find(f=>scoped(f,state))??candidates[0];
    const page=Number(raw?.page)||feat?.page||18;
    const fallback=raw?.label??raw?.name??String(raw);
    const desc=raw?.description??raw?.notes??`Rules reference: Ocean Sovereigns D20 · PDF page ${page}.`;
    const current=(copies[id]??0)+1;
    copies[id]=current;
    let label=raw?.label??feat?.label??translations[id]??fallback;
    if(id==="armor-proficiency") {
      const owned=granted.some(v=>fixedId(v)==="armor-proficiency-light-and-medium")?2:granted.some(v=>fixedId(v)==="armor-proficiency-light")?1:0;
      label+=` – ${["Light","Medium","Heavy"][Math.min(2,current+owned-1)]}`;
    } else if(current>1) label+=` (Selection ${current})`;
    const chosen=state.choices?.[id]?.map(k=>labels[k]??k).join(", ");
    return {name:label,type:"feat",system:{rulePage:page,type:feat?.category??"Feat",description:escape(desc+(chosen?` Choices: ${chosen}.`:"")),req:feat?.prereq?[feat.prereq]:[]},
      flags:{"ocean-sovereigns-d20":{creationFeat:{id,page,choices:[...(state.choices?.[id]??[])],source:feat?.source??""}}}};
  });
}
export function createDisadvantageItems(ids=[]) {
  return [...new Set(ids.map(featId))].flatMap(id=>{
    const row=DISADVANTAGES.find(x=>x.id===id);
    return row?[{name:row.label,type:"disadvantage",system:{rulePage:21,type:"Disadvantage",description:"Roleplay this disadvantage as agreed with the GM.",req:[]}}]:[];
  });
}
