import {registerCrewDeck,openCrewDeck} from "./crew-deck.mjs";
import {FRUIT_FAMILIES,powerVegetableText,normalizeFamilyField} from "./fruit-families.mjs";
import {RACE,CLASSES} from "./creation-rules.mjs";
import {actorSources,itemSources,skillReference,normalizedReferenceText,sourceLine} from "./rule-references.mjs";
import {displayFields,displayTerm} from "./terminology.mjs";
import {registerSystemArtwork} from "./system-art.mjs";
import defaults from "./defaults.mjs";
import {registerGenerators} from "./generator-ui.mjs";
import {registerEncounters} from "./encounter-ui.mjs";
import {shipChoices} from "./ship-generator.mjs";
import {vegetableDisplay} from "./fruit-content.mjs";

const F = foundry.data.fields;
const {ActorSheetV2, ItemSheetV2} = foundry.applications.sheets;
const {HandlebarsApplicationMixin} = foundry.applications.api;

export function schema(source) {
  return Object.fromEntries(Object.entries(source).map(([key, initial]) => {
    const options = {initial, required:true, nullable:false};
    let field;
    if (Array.isArray(initial)) field = new F.ArrayField(new F.AnyField(), options);
    else if (typeof initial === "boolean") field = new F.BooleanField(options);
    else if (typeof initial === "number") field = new F.NumberField(options);
    else if (typeof initial === "string") field = new F.StringField({...options, blank:true});
    else field = Object.keys(initial).length ? new F.SchemaField(schema(initial)) : new F.ObjectField(options);
    return [key,field];
  }));
}

const names = {
  initiativeBonus:"Initiative Bonus",hpMax:"Max. Health Points",hpNonlethal:"Non-Lethal Health Points",extra:"Misc. Bonuses",attackBonus:"Attack Bonus",defenseBonus:"Defense Bonus",powerType:"Ability Type",dc:"Difficulty Class",
  watk:"Weapon Attack",uatk:"Unarmed Strike",ratk:"Ranged Shot",defense:"Defense",initiative:"Initiative",
  fsave:"Fortitude Save",rsave:"Reflex Save",wsave:"Willpower Save",
  skinColor:"Skin Color",eyeColor:"Eye Color",hairColor:"Hair Color",size:"Size Category",height:"Height",weight:"Weight",
  space:"Space",reach:"Reach",fame:"Fame",land:"Land",water:"Water",air:"Air",items:"Legacy Inventory",
  abilities:"Abilities",feats:"Feats",disadvantages:"Disadvantages",capacity:"Carrying Capacity",xp:"Experience",base:"Base Score",subrace:"Subrace",originRace:"Original Race",
  primary:"Primary",secondary:"Secondary",attribute:"Attribute",favored:"Favored",other:"Other",bonus:"Bonus",raceBonus:"Racial Bonus",
  atk:"Attack",def:"Defense",corrosive:"Corrosive",cold:"Cold",electric:"Electric",energy:"Energy",heat:"Heat",sonic:"Sonic",physical:"Physical",
  critDmg:"Critical Multiplier",critRng:"Critical Threat Range",melee:"Melee Reach",range:"Range",reqStr:"Strength Requirement",
  damage:"Damage",reload:"Reload",dial:"Dial",defBonus:"Defense Bonus",dexBonus:"Max Dex Bonus",
  armPenalty:"Armor Check Penalty",speedPenalty:"Speed Adjustment",req:"Prerequisites",label:"Label",key:"Key",
  str:"Strength",dex:"Dexterity",con:"Constitution",int:"Intelligence",wis:"Wisdom",cha:"Charisma",
  level:"Level",hp:"Health Points",dr:"Damage Reduction",race:"Race",class:"Class",career:"Career",
  description:"Description",biography:"Biography",fruit:"Power Vegetable",age:"Age",gender:"Gender",
  island:"Island",faction:"Faction",alignment:"Alignment",currency:"Beli",speed:"Movement",dmg:"Damage Formula",
  skills:"Skills",resistances:"Resistances",bonuses:"Bonuses",attributes:"Attributes",name:"Legacy System Name",
  crew:"Crew",cargo:"Cargo",notes:"Notes",rank:"Rank",category:"Category",type:"Type",price:"Price",
  weapon:"Weapon",armor:"Armor",item:"Item",equipment:"Equipment",devilFruit:"Power Vegetable",skill:"Skill",feat:"Feat",disadvantage:"Disadvantage",power:"Ability",
  source:"Source",prerequisites:"Prerequisites",benefit:"Benefit",quantity:"Quantity",equipped:"Equipped",damageType:"Damage Type",attackAttribute:"Attack Attribute",
  shipType:"Ship Type",vehicleType:"Vehicle Type",maxCrew:"Max Crew Size",topSpeed:"Top Speed",cargoCapacity:"Cargo Capacity",cannons:"Cannon Slots",
  cannonDamage:"Cannon Damage",cannonBonus:"Cannon Bonus",supplies:"Materials",materials:"Materials",wood:"Wood",metal:"Metal",cloth:"Cloth",parts:"Parts",
  engine:"Engine",installed:"Installed",fuel:"Fuel",barrels:"Barrels",hasEngine:"Engine Installed",paddlewheels:"Paddle Wheels",coupDeBurst:"Coup de Burst",soldierDock:"Soldier Dock System",
  captain:"Captain",firstMate:"First Mate",klabautermann:"Klabautermann",mood:"Mood",mountCount:"Mounts",
  vehicleName:"Vehicle Name",crewCount:"Crew Size",speedUnit:"Speed Unit",cargoUnit:"Cargo Unit",
  proficiencies:"Proficiencies",shipFeats:"Ship Feats",severity:"Severity"
};
function labelCase(key) {
  const name=String(key).replace(/([a-z])([A-Z])/g,"$1 $2");
  return name.charAt(0).toUpperCase()+name.slice(1);
}
export const title = key => names[key] ?? labelCase(key);
const skillAliases = {
  Schätzen:"Appraise", Balancieren:"Balance", Bluffen:"Bluff", Klettern:"Climb", Konzentration:"Concentration", Kochen:"Cooking", Diplomatie:"Diplomacy",
  Ingenieurwesen:"Engineering", Entfesseln:"Escape Artist", "Informationen sammeln":"Gather Information", Heilkunde:"Heal", Verstecken:"Hide", Einschüchtern:"Intimidate",
  Erfinden:"Invent", Springen:"Jump", Wissen:"Knowledge", Horchen:"Listen", "Leise bewegen":"Move Silently", Navigation:"Navigation", Auftreten:"Perform",
  Recherchieren:"Research", Reiten:"Ride", Segeln:"Sailing", Suchen:"Search", "Motive erkennen":"Sense Motive", Fingerfertigkeit:"Sleight of Hand",
  Entdecken:"Spot", Fallenstellen:"Trapping", Akrobatik:"Tumble", "Seil benutzen":"Use Rope"
};
const legacyLabels = {
  Mensch:"Human",Meervolk:"Merfolk",Fischmensch:"Fishman",Riese:"Giant",Himmelsvolk:"Sky Tribesman",Langarm:"Longarm Tribesman",Langbein:"Longleg Tribesman",
  Boxer:"Brawler",Schütze:"Marksman",Schurke:"Rogue",Spezialist:"Specialist",Schwertkämpfer:"Swordsman",Krieger:"Warrior",
  Kopfgeldjäger:"Bounty Hunter",Koch:"Chef",Arzt:"Doctor",Musiker:"Musician",Pirat:"Pirate",Wissenschaftler:"Scientist",Schiffszimmermann:"Shipwright",
  Klein:"Small",Mittel:"Medium",Groß:"Large",Riesig:"Huge",Gigantisch:"Gargantuan",Kolossal:"Colossal",
  "Rechtschaffen gut":"Lawful Good","Neutral gut":"Neutral Good","Chaotisch gut":"Chaotic Good","Rechtschaffen neutral":"Lawful Neutral","Chaotisch neutral":"Chaotic Neutral","Rechtschaffen böse":"Lawful Evil","Neutral böse":"Neutral Evil","Chaotisch böse":"Chaotic Evil",
  Schaluppe:"Sloop",Karavelle:"Caravel",Logger:"Lugger",Schoner:"Schooner",Korsar:"Corsair",Galeere:"Galley","Brigg-Schaluppe":"Brig Sloop",Fregatte:"Frigate",Klipper:"Clipper",Karacke:"Carrack",Galeone:"Galleon",Linienschiff:"Man-o-war","U-Boot (klein)":"Submarine (Sml)","U-Boot (mittel)":"Submarine (Med.)",Kleinboot:"Small Boat","Mini-U-Boot":"Mini Submarine",
  Knoten:"knots",Tonnen:"tons"
};
const skillTitle = value => skillAliases[value] ?? String(value ?? "").replace(/^Wissen\s*\(/,"Knowledge (");

const nums = x => Number.isFinite(Number(x)) ? Number(x) : 0;
const arrayTotal = x => Array.isArray(x) ? x.reduce((n,v)=>n+nums(v),0) : 0;
const bonuses = x => nums(x?.race)+nums(x?.size)+arrayTotal(x?.other);
const attackKeys = ["watk","uatk","ratk"];
export const primarySkills = data => data.primarySkills ?? data.skills?.primary ?? {};
const secondarySkills = data => Array.isArray(data.skills) ? data.skills : (data.skills?.secondary ?? []);

export function skillTotal(row, data, key, armor=[]) {
  const stat = id => nums(data.attributes?.[id]?.mod);
  const attr = row?.attribute?.primary ?? (typeof row?.attribute === "string" ? row.attribute : "");
  const own = stat(attr);
  let attribute = own;
  if (key === "def" || key === "initiative") {
    const limitedDex = key === "def" && armor.length
      ? Math.min(stat("dex"), ...armor.map(i=>i.dexBonus > 0 ? i.dexBonus : Infinity)) : stat("dex");
    attribute = Math.max(limitedDex,...(key==="def"&&data.defenseMode==="dex-wis"?[]:[stat("int")]),...(key==="def"&&String(data.defenseMode).includes("wis")?[stat("wis")]:[]));
  }
  const defenseArmor = key === "def" ? armor.reduce((sum,i)=>sum+nums(i.defBonus),0) : 0;
  const typeBonus = key === "def" ? bonuses(data.bonuses?.def) : attackKeys.includes(key) ? bonuses(data.bonuses?.atk) : 0;
  const armorCheck = !key && ["dex","str"].includes(attr) ? Math.min(0,...armor.map(i=>-Math.abs(nums(i.armPenalty)))) : 0;
  return nums(row?.rank)+nums(row?.extra)+attribute+defenseArmor+typeBonus+armorCheck;
}
const armorOn = actor => actor?.items ? Array.from(actor.items).filter(x=>x.type==="armor" && x.system.equipped).map(x=>x.system) : [];
const martial = item => /martial|kampfkunst/i.test(item.system.category ?? "");
const twice = item => /two.hand|zweih[aä]nd/i.test(item.system.category ?? "");
const rangedCategory = item => /ranged|fernkampf/i.test(item.system.category ?? "");
const ranged = item => rangedCategory(item) || (nums(item.system.range)>0 && nums(item.system.melee)<=0);
const canThrow = item => !ranged(item) && nums(item.system.range)>0 && nums(item.system.melee)>0;
const weaponSkill = (item, throwMode=false) => throwMode || ranged(item) ? "ratk" : martial(item) ? "uatk" : "watk";
const normalized = s => String(s ?? "").trim().toLowerCase();
const armorClass = i => normalized(i.armorType || i.type || i.category);
const mounted = item => item.getFlag?.("ocean-sovereigns-d20","vehicleWeapon") === true;

export function weaponAttack(item, actor, throwMode=false) {
  const s = actor?.system;
  if (mounted(item) && s) return skillTotal(primarySkills(s).ratk,s,"ratk")+nums(item.system.attackBonus);
  if (!s || s.attributes == null || actor.type === "ship") return nums(item.system.attackBonus);
  const key = weaponSkill(item,throwMode);
  const skills = primarySkills(s);
  if (!s.generated || !skills[key]) {
    const stat = item.system.attackAttribute || (key === "ratk" ? "dex" : "str");
    return nums(s.attributes[stat]?.mod)+nums(item.system.attackBonus);
  }
  const chosen = normalized(skills[key]?.category);
  const group = normalized(item.system.category);
  const grants = s.proficiencies ?? [];
  const classGrant = key === "uatk" ? grants.includes("martial") : key === "ratk" ? grants.includes("ranged")
    : grants.includes("all-melee") || (grants.includes("light-melee") && /light|leicht/.test(group))
      || (grants.includes("martial") && /martial|kampfkunst/.test(group))
      || (grants.includes("sword") && (["sword","schwert"].includes(normalized(item.system.type)) || /sword|katana|sabre|rapier|schwert|säbel|degen/.test(normalized(item.name))))
      || (grants.includes("shield-light") && /shield|schild/.test(normalized(item.name)) && /light|leicht/.test(group))
      || (grants.includes("shield-medium") && /shield|schild/.test(normalized(item.name)) && /medium|mittel/.test(group));
  const proficient = !!(chosen && chosen === normalized(item.name) || classGrant || item.getFlag?.("ocean-sovereigns-d20","proficient") === true);
  return skillTotal(skills[key],s,key)+nums(item.system.attackBonus)+(proficient ? 0 : -4);
}

export function weaponDamageBonus(item, actor, throwMode=false) {
  const data=actor?.system;
  if (!data?.generated || item.type!=="weapon" || actor.type==="ship" || mounted(item)) return 0;
  const key=weaponSkill(item,throwMode);
  const a=data.attributes ?? {};
  if(key==="ratk") return Math.max(nums(a.dex?.mod),nums(a.wis?.mod));
  if(twice(item)) return Math.floor(1.5*nums(a.str?.mod));
  return nums(a[primarySkills(data)[key]?.attribute?.primary]?.mod);
}

export class OPActor extends foundry.documents.Actor {
  prepareDerivedData() {
    super.prepareDerivedData();
    for (const stat of Object.values(this.system.attributes ?? {}))
      stat.mod = Math.floor((stat.value - 10) / 2);
    if (!this.system.generated || this.type === "ship") return;
    const s = this.system;
    const rows = primarySkills(s);
    s.initiativeBonus = skillTotal(rows.initiative,s,"initiative");
    s.defenseBonus = skillTotal(rows.def,s,"def",armorOn(this));
  }
  getRollData() {
    const data = super.getRollData();
    for (const [key,stat] of Object.entries(this.system.attributes ?? {}))
      data[key] = {...stat};
    data.initiativeBonus = nums(this.system.initiativeBonus);
    for (const [key,row] of Object.entries(primarySkills(this.system)))
      data["skill_"+key] = skillTotal(row,this.system,key,armorOn(this));
    return data;
  }
}

const hiddenKeys = new Set(["generated","hp","hpMax","hpNonlethal","initiativeBonus","defenseBonus","defenseMode","name","rulePage","primarySkills","items","feats","abilities","disadvantages","proficiencies","shipFeats","dial","key","label"]);
const choicesFor = {
  race:["Human","Merfolk","Fishman","Giant","Sky Tribesman","Kuja","Cyborg","Longarm Tribesman","Longleg Tribesman"],
  class:["Brawler","Marksman","Rogue","Specialist","Swordsman","Warrior"],
  career:["Bounty Hunter","Chef","Doctor","Marine","Musician","Navigator","Pirate","Scientist","Shipwright"],
  size:["Small","Medium","Large","Huge","Gargantuan","Colossal"], attackAttribute:["str","dex","wis","int","con","cha"],
  alignment:["Lawful Good","Neutral Good","Chaotic Good","Lawful Neutral","Neutral","Chaotic Neutral","Lawful Evil","Neutral Evil","Chaotic Evil"],
  damageType:["physical","corrosive","cold","electric","energy","heat","sonic"]
};
function selectList(values, value) {
  return [...new Set(["",...values,value ?? ""])].map(key=>({key,label:key ? displayTerm(legacyLabels[key] ?? title(key)) : "—",selected:key===(value ?? "")}));
}
export function fields(source, path="system", ship=false, docType="") {
  return Object.entries(source).flatMap(([key,value]) => {
    const name=path+"."+key;
    if (path==="system" && (hiddenKeys.has(key) || key==="attributes" || (key==="skills") || (ship && ["shipType","size","dr","speed","topSpeed","cargo","crew","maxCrew","cannons","cargoCapacity","crewCount","speedUnit","cargoUnit"].includes(key)))) return [];
    if (Array.isArray(value)) return [];
    if (value && typeof value==="object") {
      const children=fields(value,name,ship,docType);
      return children.length ? [{group:true,label:title(key),children,section:name}] : [];
    }
    const family=key==="fruitType"||(key==="type"&&(docType==="devilFruit"||/\.(?:devilFruit|fruit)$/.test(path)));
    if(family)value=normalizeFamilyField(value);
    else if(docType==="devilFruit"&&typeof value==="string")value=powerVegetableText(value);
    const choices=family ? selectList(FRUIT_FAMILIES,value) : (path==="system" && typeof value==="string" && choicesFor[key] && !(ship && key==="size") ? selectList(choicesFor[key],value) : null);
    return [{name,label:family?"Power Vegetable Family":key==="race" && path!=="system" ? "Racial Modifier" : title(key),value,choices,flag:typeof value==="boolean", number:typeof value==="number", section:name,
      long:["biography","description","notes","cargo","crew","benefit","prerequisites"].includes(key)}];
  });
}
function itemSummary(i) {
  return {id:i.id,name:i.type==="devilFruit"?vegetableDisplay(i).name:displayTerm(i.name),sourceHint:itemSources(i)[0]?.line,img:i.img,kind:i.type,type:title(i.type),damage:!!(i.system.dmg || i.system.damage && typeof i.system.damage==="string"),weapon:i.type==="weapon",canThrow:i.type==="weapon" && canThrow(i),skill:i.type==="skill",quantity:i.system.quantity,
    equip:["armor","weapon"].includes(i.type),equipped:i.system.equipped,sort:i.sort ?? 0};
}
async function sendRoll(formula, source, flavor) {
  const roll = new foundry.dice.Roll(formula, source?.getRollData() ?? {});
  await roll.evaluate();
  const speaker = foundry.documents.ChatMessage.getSpeaker(source ? {actor:source} : {});
  await roll.toMessage({speaker, flavor:foundry.utils.escapeHTML(String(flavor))});
}
const signed = n => "(" + nums(n) + ")";
const useBrawlerDamage = actor => normalized(actor?.system?.class)==="brawler" && !armorOn(actor).some(i=>/medium|heavy|mittel|schwer/.test(armorClass(i)));
async function unarmedBase(actor) {
  if(!useBrawlerDamage(actor)) return "1d3";
  const {BRAWLER_DAMAGE}=await import("./catalog.mjs");
  const level=Math.max(1,Math.min(BRAWLER_DAMAGE.length,Math.floor(nums(actor.system.level))));
  return BRAWLER_DAMAGE[level-1] ?? "1d3";
}
async function chooseGunner() {
  const candidates = new Map();
  const tokenActors = Array.from(canvas?.tokens?.controlled ?? [],t=>t.actor).filter(Boolean);
  for(const actor of [...tokenActors,...game.actors]) {
    if(actor.isOwner && ["character","npc"].includes(actor.type) && primarySkills(actor.system).ratk) candidates.set(actor.uuid,actor);
  }
  if(!candidates.size) {
    ui.notifications.warn("These ship weapons require an available PC or NPC with the Ranged Shot skill.");
    return null;
  }
  const opts=Array.from(candidates,([id,actor])=>'<option value="'+foundry.utils.escapeHTML(id)+'">'+foundry.utils.escapeHTML(actor.name)+'</option>').join("");
  const pick=await foundry.applications.api.DialogV2.wait({
    window:{title:"Ocean Sovereigns D20 · Select Gunner"},
    content:'<label>Gunner <select name="gunner">'+opts+'</select></label>',
    buttons:[{action:"roll",label:"Roll Ranged Shot",default:true,callback:(_event,_button,dialog)=>dialog.element.querySelector("[name=gunner]")?.value},{action:"cancel",label:"Cancel",callback:()=>null}],
    rejectClose:false
  });
  return candidates.get(pick) ?? null;
}
const systemTypes = ["weapon","armor","equipment","devilFruit","feat","disadvantage","skill","power"];
const itemSections={
  abilities:[["power","Powers & Features"],["feat","Feats"],["devilFruit","Power Vegetables"],["disadvantage","Disadvantages"]],
  equipment:[["weapon","Weapons"],["armor","Armor & Shields"],["equipment","Gear"]]
};
const savingThrows=new Set(["fsave","rsave","wsave"]);
export function groupActorItems(inventory){
  const sections=kind=>itemSections[kind].map(([key,label])=>({key,label,items:inventory.filter(i=>i.kind===key)}));
  return {abilityGroups:sections("abilities"),equipmentGroups:sections("equipment"),
    combatWeapons:inventory.filter(i=>i.kind==="weapon").sort((a,b)=>Number(!!b.equipped)-Number(!!a.equipped)),
    abilityTypes:itemSections.abilities.map(([key])=>({key,label:title(key)})),
    equipmentTypes:itemSections.equipment.map(([key])=>({key,label:title(key)})),
    otherItems:inventory.filter(i=>!Object.values(itemSections).flat().some(([key])=>key===i.kind)&&i.kind!=="skill")};
}
const legacyEntries=(...lists)=>lists.flatMap(list=>Array.isArray(list)?list.map(row=>typeof row==="string"?row:row?.name??row?.label).filter(Boolean):[]);
function formatFruitCard(card){
  if(!card)return null;
  const feats=Array.isArray(card.featList)?card.featList:[];
  const titles=new Map(feats.map(f=>[f.id,f.title]));
  const labels={automatic:"Automatic", "automatic-exempt":"Automatic · cap exempt", "normal-purchase":"Normal purchase", "eligible-purchase":"Eligible fruit feat"};
  return {...displayFields(card),family:displayTerm(card.family),common:displayTerm(card.common),starterRules:displayTerm(card.starterRules),form:displayTerm(card.form),progressionRules:card.progressionRules?.map(v=>normalizedReferenceText(displayTerm(v))),featList:feats.map(f=>({...displayFields(f),acquisitionLabel:labels[f.acquisition]??String(f.acquisition??"").replaceAll("-"," "),prerequisiteLabel:(f.requires??[]).map(k=>titles.get(k)??k).join(", ")}))};
}
function groupProfile(sheetFields){
  const groups=[
    ["Identity",["race","class","career","level","xp","size","originRace","subrace","alignment","island","faction","fame"]],
    ["Appearance",["age","gender","height","weight","skinColor","eyeColor","hairColor"]],
    ["Biography",["biography","notes"]]
  ];
  const matched=new Set(groups.flatMap(([,keys])=>keys));
  return [
    ...groups.map(([label,keys])=>({label,rows:keys.map(k=>sheetFields.find(f=>f.section==="system."+k)).filter(Boolean)})),
    {label:"Other Statistics",advanced:true,rows:sheetFields.filter(f=>!matched.has(f.section.slice(7))&&!["system.currency","system.dr"].includes(f.section))}
  ].filter(g=>g.rows.length);
}

// Foundry renders system window controls outside the sheet body. Keep native controls
// and their click handlers; only provide accessible labels and restore core styling.
export function labelWindowControls(applicationRoot) {
  const header = applicationRoot?.querySelector?.(".window-header");
  if (!header) return;
  const labels = {
    close:"Close Window",minimize:"Minimize Window",maximize:"Maximize Window",
    configure:"Configure Sheet",configureSheet:"Configure Sheet",
    "configure-sheet":"Configure Sheet",copy:"Copy",edit:"Edit",
    "toggle-sheet":"Configure Sheet", "toggleSheet":"Configure Sheet"
  };
  for (const control of header.querySelectorAll("button")) {
    const action = control.dataset.action ?? control.dataset.control ?? "";
    const tooltip = control.getAttribute("aria-label") || control.getAttribute("data-tooltip") || control.getAttribute("title");
    const localized = tooltip && globalThis.game?.i18n?.localize ? game.i18n.localize(tooltip) : tooltip;
    const label = labels[action] ?? localized ?? (action ? action.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[-_]/g," ") : "");
    if (label) {
      control.title = label;
      if (!control.hasAttribute("aria-label")) control.setAttribute("aria-label",label);
      if (!control.hasAttribute("data-tooltip")) control.dataset.tooltip = label;
    }
  }
}

export function decorateSheetButtons(root) {
  const actions = {
    attack:["fa-crosshairs","Roll Weapon Attack"],
    throw:["fa-bullseye","Roll Thrown Attack"],
    throwdamage:["fa-burst","Roll Thrown Damage"],
    damage:["fa-burst","Roll Damage"],
    equip:["fa-shield-halved","Equip Item"],
    delete:["fa-trash-can","Delete Item"],
    create:["fa-plus","Add Item"],
    unarmed:["fa-hand-fist","Roll Unarmed Damage"],
    initiative:["fa-stopwatch","Roll Initiative"]
  };
  const rollLabels = {check:"Roll Attribute Check",training:"Roll Skill Check",secondary:"Roll Secondary Skill"};
  for (const button of root.querySelectorAll("button[data-op]")) {
    const op = button.dataset.op;
    if (op==="open") {
      const current=button.getAttribute("title");
      if (!current) button.title="Open Item Details";
      continue;
    }
    const rollTitle=rollLabels[op];
    if (rollTitle) {
      button.title=rollTitle;
      button.dataset.tooltip=rollTitle;
      if (!button.hasAttribute("aria-label")) button.setAttribute("aria-label",rollTitle+" "+button.textContent.trim());
      continue; // Retain the rolled bonus (e.g. d20 +3) as visible text.
    }
    if (!Object.hasOwn(actions,op)) continue;
    const [icon,defaultLabel]=actions[op];
    const label=op==="equip" ? (button.getAttribute("aria-pressed")==="true" ? "Unequip Item" : "Equip Item")
      : op==="delete" ? (button.getAttribute("aria-label") ?? defaultLabel) : defaultLabel;
    const graphic=document.createElement("i");
    graphic.className="fa-solid "+icon;
    graphic.setAttribute("aria-hidden","true");
    button.replaceChildren(graphic);
    button.classList.add("gl-icon-action");
    button.setAttribute("title",label);
    button.setAttribute("aria-label",label);
    button.dataset.tooltip=label;
  }
}

const autoAttributes = new Set(["def","initiative","fsave","rsave","wsave"]);
function sheet(Base, actor) {
  return class extends HandlebarsApplicationMixin(Base) {
    static DEFAULT_OPTIONS = {classes:["ocean-sovereigns-d20"],position:{width:actor?720:670,height:740},form:{submitOnChange:true,closeOnSubmit:false}};
    static PARTS = {body:{template:"systems/ocean-sovereigns-d20/body.hbs",scrollable:[""]}};
    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      const doc = this.document;
      const data = doc.system.toObject(false);
      const ship = actor && doc.type==="ship";
      const prim = primarySkills(data);
      const editable = this.isEditable;
      const labels = doc.type==="character" ? "PC" : doc.type==="npc" ? "NPC" : "SHIP / VEHICLE";
      const attrKeys = Object.keys(data.attributes ?? {});
      const embeddedSkillNames = new Set(actor ? Array.from(doc.items).filter(i=>i.type==="skill").map(i=>normalized(i.name)) : []);
      const secondary = secondarySkills(data).map((row,index)=>row && typeof row === "object" ? ({index,sourceHint:skillReference(row.key,row.label??row.name),label:skillTitle(row.label ?? row.name ?? row.key ?? "Skill"), bonus:skillTotal(row,data,undefined,armorOn(doc)), mirrored:embeddedSkillNames.has(normalized(row.label ?? row.name ?? row.key)), favored:row.favored,rank:row.rank ?? 0}) : null).filter(Boolean);
      const checks=Object.entries(prim).map(([key,row])=>({
        key,label:title(key),rank:row.rank,extra:row.extra,favored:row.favored,bonus:skillTotal(row,data,key,armorOn(doc)),
        hasAttribute:!autoAttributes.has(key),
        options:attrKeys.filter(stat=>!data.generated || stat===row.attribute.primary || stat===row.attribute.secondary).map(stat=>({stat,label:title(stat),selected:row.attribute.primary===stat})),
        sourceHint:skillReference(key,row.label),fixedAttribute:key==="def" ? ({ "dex-wis":"Higher of Dexterity or Wisdom", "dex-int-wis":"Highest of Dexterity, Intelligence or Wisdom" }[data.defenseMode] ?? "Higher of Dexterity or Intelligence") : key==="initiative" ? "Higher of Dexterity or Intelligence" : title(row.attribute.primary),
        category:row.category,hasCategory:Object.hasOwn(row,"category")
      }));
      const inventory=actor ? Array.from(doc.items,itemSummary).sort((a,b)=>a.sort-b.sort) : [];
      const view=doc.type==="devilFruit"?vegetableDisplay(doc):null;
      if(view?.look&&typeof data.description==="string")data.description=powerVegetableText(view.description??data.description);
      const sheetFields=fields(data,"system",ship,doc.type);
      return {...context,actorSheet:actor,ship,doc:{name:view?.name??(doc.documentName==="Item"?displayTerm(doc.name):doc.name),img:doc.img,type:doc.type,system:data},editable,sheetType:actor ? labels : title(doc.type),
        weapon:doc.type==="weapon",canThrow:doc.type==="weapon" && canThrow(doc),skillItem:doc.type==="skill",rulePage:Number(data.rulePage)>1?data.rulePage:"",references:actor?actorSources(doc,{races:RACE,classes:CLASSES,shipChoices}):itemSources(doc),combatReference:sourceLine("152–153, 170–173","Primary Skills, Defending, Resistances and Combat"), priceUnknown:Boolean(doc.getFlag?.("ocean-sovereigns-d20","bookEquipment"))&&!Number(data.price), fruitCard:doc.type==="devilFruit"?formatFruitCard(view?.card):null, fruitRelic:doc.type==="weapon"?displayFields(doc.getFlag?.("ocean-sovereigns-d20","fruitRelic")):null, generated:!!data.generated,
        skillPath:doc.type==="npc" ? "system.primarySkills" : "system.skills.primary",
        combatChecks:checks.filter(row=>!savingThrows.has(row.key)),saveChecks:checks.filter(row=>savingThrows.has(row.key)),
        secondary:secondary.filter(s=>!s.mirrored), embeddedSkills:actor ? Array.from(doc.items).filter(i=>i.type==="skill").map(i=>({...itemSummary(i),name:skillTitle(i.name),bonus:skillTotal(i.system,data,undefined,armorOn(doc)),rank:i.system.rank,favored:i.system.favored})).sort((a,b)=>a.name.localeCompare(b.name,"en")) : [],
        shipStats:ship ? [
          {key:"shipType",label:"Ship / Vehicle Type",value:data.shipType,choices:[...new Set(["",...Object.keys(shipChoices),data.shipType])].map(key=>({key,label:key ? (legacyLabels[key] ?? key) : "Not specified",selected:key===data.shipType}))},
          {key:"size",label:"Size Category",value:data.size,choices:[{key:"",label:"Not specified"},{key:"S",label:"Small"},{key:"M",label:"Medium"},{key:"L",label:"Large"}].map(x=>({...x,selected:x.key===data.size}))},
          {key:"speed",label:"Top Speed"+(data.speedUnit ? " ("+(legacyLabels[data.speedUnit] ?? data.speedUnit)+")" : " (knots)"),value:data.speed,number:true,step:"any"},
          {key:"maxCrew",label:"Max Crew Size",value:data.maxCrew,number:true},
          {key:"crewCount",label:"Crew Size",value:data.crewCount,number:true},
          {key:"crew",label:"Crew / Roles",value:data.crew},
          {key:"cargoCapacity",label:"Cargo Capacity"+(data.cargoUnit ? " ("+(legacyLabels[data.cargoUnit] ?? data.cargoUnit)+")" : " (t)"),value:data.cargoCapacity,number:true,step:"any"},
          {key:"cargo",label:"Cargo",value:data.cargo},
          {key:"cannons",label:"Cannon Slots",value:data.cannons,number:true}
        ].map(x=>({...x,unspecified:(doc.getFlag?.("ocean-sovereigns-d20","shipProfile")?.unspecified ?? []).includes(x.key) && !x.value})) : [],
        shipFlag:ship ? (doc.getFlag?.("ocean-sovereigns-d20","shipProfile")?.unspecified ?? []) : [],
        movement:!ship && data.speed ? Math.max(0,nums(data.speed.land)-armorOn(doc).reduce((sum,i)=>sum+Math.abs(nums(i.speedPenalty)),0)) : null,
        ...groupActorItems(inventory),profileGroups:actor&&!ship ? groupProfile(sheetFields) : [],
        stats:Object.entries(data.attributes ?? {}).map(([key,s])=>({key,label:title(key),...s})),
        fields:sheetFields,damage:!!(data.dmg || typeof data.damage === "string" && data.damage),
        inventory,skillTypes:[{key:"skill",label:"Skill"}],hasCurrency:data.currency!=null,
        types:systemTypes.map(key=>({key,label:title(key)})),
        legacyNotes:legacyEntries(data.abilities,data.items,data.feats,data.disadvantages),
        legacyAbilities:legacyEntries(data.abilities,data.feats,data.disadvantages,data.fruit?[data.fruit]:[]),legacyEquipment:legacyEntries(data.items),
        topline:ship ? "" : [data.race,data.class,data.career].filter(Boolean).map(x=>legacyLabels[x] ?? x).join(" · ")
      };
    }
    async _onRender(context, options) {
      await super._onRender(context,options);
      const doc = this.document;
      const root = this.element.querySelector(".logbook");
      if (!root) return;
      if (actor) {
        const tabs=[...root.querySelectorAll("[data-gl-tab]")];
        const panels=[...root.querySelectorAll("[data-gl-panel]")];
        const activate=(key,focus=false)=>{
          if (!tabs.some(t=>t.dataset.glTab===key)) key=tabs[0]?.dataset.glTab;
          this.glActiveTab=key;
          for(const t of tabs){
            const active=t.dataset.glTab===key;
            t.classList.toggle("active",active); t.setAttribute("aria-selected",String(active)); t.tabIndex=active?0:-1;
            if(active && focus) t.focus();
          }
          for(const panel of panels) panel.hidden=panel.dataset.glPanel!==key;
        };
        tabs.forEach((tab,index)=>{
          tab.id=`${this.id}-tab-${tab.dataset.glTab}`;
          const panel=panels.find(x=>x.dataset.glPanel===tab.dataset.glTab);
          if(panel){
            panel.id=`${this.id}-panel-${tab.dataset.glTab}`;
            panel.setAttribute("aria-labelledby",tab.id);
            tab.setAttribute("aria-controls",panel.id);
          }
          tab.onclick=()=>activate(tab.dataset.glTab);
          tab.onkeydown=event=>{
            let next;
            if(event.key==="ArrowRight") next=tabs[(index+1)%tabs.length];
            if(event.key==="ArrowLeft") next=tabs[(index-1+tabs.length)%tabs.length];
            if(event.key==="Home") next=tabs[0];
            if(event.key==="End") next=tabs.at(-1);
            if(next){event.preventDefault();activate(next.dataset.glTab,true);}
          };
        });
        activate(this.glActiveTab ?? tabs[0]?.dataset.glTab);
      }
      for(const field of root.querySelectorAll("details")) {
        this.openSections ??= new Set();
        if(this.openSections.has(field.dataset.section)) field.open=true;
        field.ontoggle=()=>field.open ? this.openSections.add(field.dataset.section) : this.openSections.delete(field.dataset.section);
      }
      decorateSheetButtons(root);
      labelWindowControls(this.element);
      for (const button of root.querySelectorAll("[data-op]")) {
        button.onclick = async () => {
          const {op,key} = button.dataset;
          if (op==="open") return doc.items.get(key)?.sheet.render({force:true});
          if (!this.isEditable) return;
          try {
            if (op==="create") {
              const type=button.closest("[data-gl-panel]")?.querySelector(".op-type")?.value;
              if(!systemTypes.includes(type)) return;
              const [item]=await doc.createEmbeddedDocuments("Item",[{type,name:title(type)}]);
              return item?.sheet.render({force:true});
            }
            if (op==="delete") return doc.items.get(key)?.deleteDialog();
            if (op==="equip") {
              const item=doc.items.get(key);
              if(item && ["weapon","armor"].includes(item.type)) return item.update({"system.equipped":!item.system.equipped});
              return;
            }
            const source=actor ? doc : doc.actor;
            const target=actor && button.dataset.item ? doc.items.get(button.dataset.item) : doc;
            if(!target) return;
            if (op==="damage" || op==="throwdamage") {
              let formula=target.system.dmg || (typeof target.system.damage === "string" ? target.system.damage : "");
              if (formula && source?.system.generated && target.type==="weapon" && !mounted(target)) {
                if (/U\.?S\.?/i.test(formula) && martial(target)) formula=formula.replace(/U\.?S\.?/gi,"("+await unarmedBase(source)+")");
                formula=formula.trim()==="0"?"0":"{("+formula+" + "+signed(weaponDamageBonus(target,source,op==="throwdamage"))+"),1}kh";
              }
              if (formula) return await sendRoll(formula,source,"Damage: "+target.name);
              return;
            }
            if (op==="attack" || op==="throw") {
              if (mounted(target) && (!source || source.type==="ship")) {
                const gunner=await chooseGunner();
                if(gunner) return await sendRoll("1d20 + "+signed(weaponAttack(target,gunner)),gunner,"Cannon Attack: "+target.name);
                return;
              }
              if (source?.system.generated && source.type!=="ship" && nums(target.system.reqStr)>nums(source.system.attributes?.str?.value)) {
                return ui.notifications.warn("The Strength requirement for this weapon is not met.");
              }
              return await sendRoll("1d20 + "+signed(weaponAttack(target,source,op==="throw")),source,"Weapon Attack: "+target.name);
            }
            if (op==="training") {
              const row=key ? primarySkills(doc.system)[key] : target.system;
              return await sendRoll("1d20 + "+signed(skillTotal(row,source?.system ?? {},key,armorOn(source))),source,key ? title(key) : skillTitle(target.name));
            }
            if (op==="secondary") {
              const row=secondarySkills(doc.system)[Number(key)];
              if (row && typeof row==="object") return await sendRoll("1d20 + "+signed(skillTotal(row,doc.system,undefined,armorOn(doc))),source,skillTitle(row.label ?? row.name ?? row.key));
              return;
            }
            if (op==="initiative") return await sendRoll("1d20 + @initiativeBonus",source,"Initiative");
            if (op==="check" && Object.hasOwn(doc.system.attributes ?? {},key)) return await sendRoll("1d20 + @"+key+".mod",source,title(key));
            if (op==="unarmed") {
              const s=doc.system;
              const stat=useBrawlerDamage(doc) ? (primarySkills(s).uatk?.attribute?.primary ?? "str") : "str";
              return await sendRoll("{("+await unarmedBase(doc)+" + "+signed(s.attributes?.[stat]?.mod)+"),1}kh",source,"Unarmed Damage");
            }
          } catch (error) { console.error("Ocean Sovereigns D20",error); ui.notifications.error("The action could not be completed."); }
        };
      }
    }
  };
}
export const OPActorSheet = class extends sheet(ActorSheetV2,true) {};
export const OPItemSheet = class extends sheet(ItemSheetV2,false) {};

Hooks.once("init",()=>{
  registerSystemArtwork();
  CONFIG.Actor.documentClass=OPActor;
  game.OP={OPActor,OPItem:foundry.documents.Item,check:async options=>(await import("./check.mjs")).checkSystem(options),migrate:async ()=>(await import("./migrate.mjs")).auditCompatibility()};
  const compatibleDefaults = { Actor: { character: defaults.Actor.PC, npc: defaults.Actor.NPC, ship: defaults.Actor.Ship }, Item: { ...defaults.Item, equipment: defaults.Item.item, devilFruit: defaults.Item.fruit, disadvantage: {...defaults.Item.feat,severity:""}, power: {...defaults.Item.feat,damage:"",damageType:"physical",dc:0,powerType:""} } };
  for (const [kind,types] of Object.entries(compatibleDefaults)) {
    for (const [type,source] of Object.entries(types)) {
      CONFIG[kind].dataModels[type]=class extends foundry.abstract.TypeDataModel {
        static defineSchema() { return schema(source); }
      };
    }
  }
  const registry=foundry.applications.apps.DocumentSheetConfig;
  registry.registerSheet(foundry.documents.Actor,"ocean-sovereigns-d20",OPActorSheet,{types:["character","npc","ship"],makeDefault:true,label:"Ocean Sovereigns D20"});
  registry.registerSheet(foundry.documents.Item,"ocean-sovereigns-d20",OPItemSheet,{types:systemTypes,makeDefault:true,label:"Ocean Sovereigns D20"});
  registerGenerators();
  const deck = {
    openGenerator:()=>game.OP.generator("character"),
    openVehicleGenerator:()=>game.OP.generator("ship")
  };
  game.OP.crewDeck=()=>openCrewDeck(deck);
  registerCrewDeck(deck);
  registerEncounters({weaponAttack,weaponDamageBonus});
});