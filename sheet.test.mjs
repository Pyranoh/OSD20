import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile,mkdtemp,writeFile,rm,copyFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import defaults from "./defaults.mjs";
import {classifySource} from "./migrate.mjs";

// A constrained API contract harness, not a Foundry runtime or DB/play test.
class MockDocument {
  constructor(source,items=[]) {this.system=source;this.items=items;}
  prepareDerivedData() {}
  getRollData(){return structuredClone(this.system);}
}
class MockField { constructor(...args){this.args=args;} }
class SchemaField extends MockField {}
class NumberField extends MockField {}
class StringField extends MockField {}
class BooleanField extends MockField {}
class ArrayField extends MockField {}
class AnyField extends MockField {}
class ObjectField extends MockField {}
const registered=[];
let onInit;
globalThis.Hooks={on(){},once(key,cb){assert.equal(key,"init");onInit=cb;}};
globalThis.CONFIG={Actor:{dataModels:{}},Item:{dataModels:{}}};
globalThis.game={};
globalThis.foundry={
  abstract:{TypeDataModel:class {}},data:{fields:{SchemaField,NumberField,StringField,BooleanField,ArrayField,AnyField,ObjectField}},
  documents:{Actor:MockDocument,Item:class {}},
  applications:{sheets:{ActorSheetV2:class {},ItemSheetV2:class {}},api:{HandlebarsApplicationMixin:Base=>Base},apps:{DocumentSheetConfig:{registerSheet:(...args)=>registered.push(args)}}}
};
const work=await mkdtemp(join(tmpdir(),"grandline-schema-"));
let mod;
try {
  for(const name of ["crew-deck.mjs","deck-layout.mjs","main.mjs","defaults.mjs","ship-generator.mjs","catalog.mjs","system-art.mjs","compendium-art.mjs","terminology.mjs","fruit-families.mjs","rule-references.mjs","creation-rules.mjs","creation-feats.mjs","creation-feat-data.mjs","fruit-content.mjs","fruit-progression.mjs","vegetable-art.mjs","fruits-a.mjs","fruits-b.mjs","fruits-c.mjs","combat-rules.mjs"]) await copyFile(new URL(name,import.meta.url),join(work,name));
  await writeFile(join(work,"generator-ui.mjs"),"export function registerGenerators(){ globalThis.wizardRegistered = true; }\n");
  await writeFile(join(work,"encounter-ui.mjs"),"export function registerEncounters(){}");
  mod=await import(pathToFileURL(join(work,"main.mjs")));
  onInit();
} finally { await rm(work,{recursive:true,force:true}); }

test("Deployed format preserves numeric HP, NPC skill array, and bool addition",()=>{
  const pc=CONFIG.Actor.dataModels.character.defineSchema();
  const npc=CONFIG.Actor.dataModels.npc.defineSchema();
  const ship=CONFIG.Actor.dataModels.ship.defineSchema();
  assert.ok(pc.hp instanceof NumberField);
  assert.ok(pc.generated instanceof BooleanField);
  assert.ok(npc.skills instanceof ArrayField);
  assert.ok(npc.primarySkills instanceof SchemaField);
  assert.ok(ship.cargoCapacity instanceof NumberField);
  assert.ok(CONFIG.Item.dataModels.power.defineSchema().damage instanceof StringField);
  assert.equal(registered.length,2);
  assert.equal(globalThis.wizardRegistered,true);
});
test("Generated initiative and defense use the higher INT/DEX, including size and armor in defense",()=>{
  const data=structuredClone(defaults.Actor.PC);
  data.generated=true;
  data.attributes.dex.value=16;
  data.attributes.int.value=14;
  data.bonuses.def.race=-1;
  data.skills.primary.def.rank=4;
  data.skills.primary.initiative.rank=4;
  const actor=new mod.OPActor(data,[{type:"armor",system:{equipped:true,dexBonus:1,defBonus:4}}]);
  actor.prepareDerivedData();
  assert.equal(data.initiativeBonus,7);
  assert.equal(data.defenseBonus,9);
  assert.equal(actor.getRollData().skill_def,9);
});
test("Secondary skill armor checks use the largest penalty only (not on primary skills)",()=>{
  const data=structuredClone(defaults.Actor.PC);
  data.attributes.dex.mod=3;
  const row={attribute:{primary:"dex"},rank:4,extra:1};
  const armor=[{armPenalty:-4},{armPenalty:-2}];
  assert.equal(mod.skillTotal(row,data,undefined,armor),4);
  assert.equal(mod.skillTotal(row,data,"ratk",armor),8);
});
test("Equipped ship weapon uses the gunner’s skill and the mounted weapon penalty",()=>{
  const data=structuredClone(defaults.Actor.NPC);
  data.generated=true;
  data.primarySkills.ratk.rank=7;
  data.primarySkills.ratk.attribute.primary="wis";
  data.attributes.wis.mod=4;
  data.bonuses.atk.race=1;
  const weapon={type:"weapon",system:{attackBonus:-2},getFlag:(_scope,key)=>key==="vehicleWeapon"};
  assert.equal(mod.weaponAttack(weapon,{type:"npc",system:data}),10);
  assert.equal(mod.weaponDamageBonus(weapon,{type:"npc",system:data}),0);
});
test("Trained single weapons and untrained weapons roll different bonuses",()=>{
  const data=structuredClone(defaults.Actor.PC);
  data.generated=true;
  data.skills.primary.watk.rank=4;
  data.skills.primary.watk.category="Schwert";
  data.attributes.str.mod=3;
  const actor={type:"character",system:data};
  const weapon={type:"weapon",name:"Schwert",system:{category:"Zweihändige Nahkampfwaffen"}};
  assert.equal(mod.weaponAttack(weapon,actor),7);
  assert.equal(mod.weaponAttack({...weapon,name:"Axt"},actor),3);
  assert.equal(mod.weaponDamageBonus(weapon,actor),4);
});
test("Legacy actor without generated flag retains stored initiative",()=>{
  const data=structuredClone(defaults.Actor.PC);
  data.initiativeBonus=5;
  const actor=new mod.OPActor(data);
  actor.prepareDerivedData();
  assert.equal(actor.getRollData().initiativeBonus,5);
});
test("Compatibility audit detects intentionally unconverted alternate models",()=>{
  assert.equal(classifySource("character",{hp:9,hpMax:10}),"Compatible");
  assert.match(classifySource("character",{hp:{value:9,max:10}}),/nested/);
  assert.equal(classifySource("PC",{hp:9}),"Unrecognized legacy type");
});
test("Active Handlebars sheet has English copy, core item drop attributes and no JSON controls",async()=>{
  const hbs=await readFile(new URL("body.hbs",import.meta.url),"utf8");
  assert.match(hbs,/data-item-id=/);
  assert.match(hbs,/>Primary Combat Skills</);
  assert.doesNotMatch(hbs,/Übersicht|Schadensreduktion/);
  assert.match(hbs,/data-gl-panel="inventory" role="tabpanel" hidden/);
  assert.doesNotMatch(hbs,/data-json|JSON eintragen/);
});

test("Character sheet groups usable abilities, equipment, and combat shortcuts separately",()=>{
  const inventory=[
    {kind:"weapon",name:"Dagger",equipped:false},{kind:"armor",name:"Leather",equipped:true},
    {kind:"weapon",name:"Cutlass",equipped:true},{kind:"equipment",name:"Rope"},
    {kind:"power",name:"Mantra"},{kind:"feat",name:"Blooded"},
    {kind:"devilFruit",name:"Test Fruit"},{kind:"disadvantage",name:"Debt"},{kind:"skill",name:"Sailing"}
  ];
  const section=mod.groupActorItems(inventory);
  assert.deepEqual(section.equipmentGroups.flatMap(g=>g.items.map(x=>x.name)),["Dagger","Cutlass","Leather","Rope"]);
  assert.deepEqual(section.abilityGroups.flatMap(g=>g.items.map(x=>x.name)),["Mantra","Blooded","Test Fruit","Debt"]);
  assert.deepEqual(section.combatWeapons.map(x=>x.name),["Cutlass","Dagger"]);
});
test("Character vitals stay outside tab panels with a separate lower dock",async()=>{
  const hbs=await readFile(new URL("body.hbs",import.meta.url),"utf8");
  const section=hbs.indexOf('class="osd-simple-status"');
  const panel=hbs.indexOf('data-gl-panel="combat"',section);
  const dock=hbs.indexOf('class="osd-icon-dock"',section);
  assert.ok(section>=0&&panel>section&&dock>panel);
  assert.match(hbs.slice(section,panel),/name="system\.hp"/);
  assert.doesNotMatch(hbs.slice(section),/data-gl-tab="overview"/);
  assert.match(hbs,/data-gl-panel="abilities"/);
  for(const name of ["Combat","Skills","Abilities","Equipment","Logbook"])assert.ok(hbs.slice(dock).includes('aria-label="'+name+'"'));
});


test("Race dropdown is restricted to character identity, not numeric racial modifiers",()=>{
  const source={race:"Human",bonuses:{atk:{race:0,other:[0]},def:{race:-1,other:[0]}}};
  const groups=mod.fields(source);
  const flatten=rows=>rows.flatMap(row=>row.group?flatten(row.children):[row]);
  const all=flatten(groups);
  const race=all.find(f=>f.name==="system.race");
  const atk=all.find(f=>f.name==="system.bonuses.atk.race");
  const def=all.find(f=>f.name==="system.bonuses.def.race");
  assert.ok(race.choices?.some(c=>c.key==="Human"));
  for (const f of [atk,def]) {
    assert.equal(f.number,true);
    assert.equal(f.choices,null);
    assert.equal(f.label,"Racial Modifier");
    assert.equal(typeof f.value,"number");
  }
  assert.equal(atk.value,0);
  assert.equal(def.value,-1);
});

test("System buttons provide distinct icons, accessible tooltips and leave numerical dice labels visible",()=>{
  const oldDocument=globalThis.document;
  globalThis.document={createElement:()=>({
    className:"",attributes:{},setAttribute(key,value){this.attributes[key]=value;}
  })};
  const createButton=(op,caption="Attack",pressed="false")=>({
    dataset:{op},textContent:caption,title:"",attributes:{"aria-pressed":pressed},
    classList:{names:new Set(),add(name){this.names.add(name);}},
    getAttribute(name){return this.attributes[name]??null;},
    hasAttribute(name){return Object.hasOwn(this.attributes,name);},
    setAttribute(name,value){this.attributes[name]=value;if(name==="title")this.title=value;},
    replaceChildren(...children){this.children=children;this.textContent="";}
  });
  const buttons=["attack","throw","damage","equip","delete","create","initiative","unarmed","training"].map(op=>createButton(op,op==="training"?"d20 +3":"Attack"));
  const root={querySelectorAll:()=>buttons};
  try{
    mod.decorateSheetButtons(root);
    for(const button of buttons.slice(0,8)){
      assert.equal(button.children.length,1);
      assert.match(button.children[0].className,/fa-/);
      assert.ok(button.title.length);
      assert.equal(button.getAttribute("aria-label"),button.title);
      assert.equal(button.dataset.tooltip,button.title);
    }
    assert.notEqual(buttons[0].children[0].className,buttons[1].children[0].className);
    assert.equal(buttons.at(-1).textContent,"d20 +3");
    assert.match(buttons.at(-1).title,/Skill/);
  } finally {globalThis.document=oldDocument;}
});

test("Window header retains its own controls instead of inheriting the old parchment buttons",async()=>{
  const css=await readFile(new URL("sheet.css",import.meta.url),"utf8");
  assert.match(css,/\.ocean-sovereigns-d20 \.window-content button \{/);
  assert.doesNotMatch(css,/\.ocean-sovereigns-d20 button \{/);
  assert.match(css,/\.window-header button/);
});
test("Add Skill is a direct action in the Skills header",async()=>{const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");assert.match(h,/<h2>Skills<\/h2>.*data-item-type="skill".*Add Skill/);assert.doesNotMatch(h,/addItem label="Skill Item"/);});

test("Resistances has one editable control on each of Combat and Skills",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 assert.equal((h.match(/<h3>Resistances<\/h3>{{#if @root.editable}}<button[^>]+data-op="resistances"/g)??[]).length,2);
});

test("Equipment uses three typed add buttons without the old dropdown",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const group=h.match(/class="osd-equipment-add"[\s\S]+?<\/div>/)?.[0]??"";
 assert.deepEqual([...group.matchAll(/data-item-type="([^"]+)"/g)].map(row=>row[1]),["weapon","armor","equipment"]);
 assert.doesNotMatch(h,/addItem label="Equipment Type"/);
});

test("Carrying capacity is the last top status card with one existing field binding",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const status=h.match(/<section class="osd-simple-status"[\s\S]+?<\/section>/)?.[0]??"";
 assert.match(status,/Land speed[\s\S]*class="osd-simple-read osd-carry-capacity"[\s\S]*name="{{capacityField.name}}"/);
 assert.equal((h.match(/name="{{capacityField.name}}"/g)??[]).length,1);
 const js=await readFile(new URL("main.mjs",import.meta.url),"utf8");
 assert.match(js,/capacityField=pick\("capacity"\)/);
});

test("Attribute summary shows names and modifiers without the secondary score line",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const row=h.match(/<section class="osd-simple-stats"[\s\S]+?<\/section>/)?.[0]??"";
 assert.match(row,/\{\{short\}\}/);
 assert.match(row,/numberFormat mod/);
 assert.doesNotMatch(row,/Score \{\{value\}\}/);
});

test("Identity has the damage actions and the health card has the accessible Heal / Rest button",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const head=h.match(/<header class="osd-simple-hero"[\s\S]+?<\/header>/)?.[0]??"";
 const hp=h.match(/<div class="osd-simple-hp"[\s\S]+?<progress[^>]+><\/progress>/)?.[0]??"";
 assert.match(head,/osd-simple-tags[\s\S]*data-op="rulesDamage"[\s\S]*data-op="unarmed"/);
 assert.match(hp,/data-op="rulesHeal"[^>]+aria-label="Heal \/ Rest"/);
 assert.equal((h.match(/data-op="rulesHeal"/g)??[]).length,1);
});

test("Status cards share a type scale and explicit stretching; movement units sit below their value",async()=>{
 const css=await readFile(new URL("captains-log.css",import.meta.url),"utf8");
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 assert.match(css,/--osd-status-card-height:56px/);
 assert.match(css,/align-self:stretch;box-sizing:border-box;height:auto!important/);
 assert.match(css,/repeat\(5,minmax\(0,1fr\)\);gap:var\(--osd-card-gap\)/);
 assert.match(h,/<span>Land speed<\/span><strong>{{movement}}<\/strong><small>ft\/turn<\/small>/);
});

test("Edit Scores stays a native disclosure underneath Level",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const head=h.match(/<header class="osd-simple-hero"[\s\S]+?<\/header>/)?.[0]??"";
 assert.match(head,/class="osd-level-tools"[\s\S]*class="osd-simple-level"[\s\S]*data-section="simple-scores"[\s\S]*Edit Scores/);
 assert.equal((h.match(/data-section="simple-scores"/g)??[]).length,1);
 assert.match(head,/name="system.attributes.{{key}}.value"/);
});

test("Carry limit input sits below the label with a capped field height",async()=>{
 const css=await readFile(new URL("captains-log.css",import.meta.url),"utf8");
 assert.match(css,/\.osd-carry-capacity>label\{display:grid;[^}]*gap:4px/);
 assert.match(css,/\.osd-carry-capacity>label>input\{[\s\S]*?height:18px!important;max-height:18px!important/);
});

test("HP captions, HP values and healing use separate layout slots",async()=>{
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 const css=await readFile(new URL("captains-log.css",import.meta.url),"utf8");
 assert.match(h,/class="osd-hp-fields"[\s\S]*Current health[\s\S]*Maximum health[\s\S]*data-op="rulesHeal"[\s\S]*<\/div>\s*<progress/);
 assert.match(css,/--osd-card-label-row:14px;--osd-card-value-row:20px/);
 assert.match(css,/osd-hp-fields>label>input[\s\S]*?height:18px!important;max-height:18px!important/);
});

test("Only the status cards use the reduced value type size",async()=>{
 const css=await readFile(new URL("captains-log.css",import.meta.url),"utf8");
 assert.match(css,/\.osd-simple-status\{\s*--osd-card-label-row:14px;[^\n]*\n\s*--osd-status-value:\.90rem;/);
});

test("Logbook preserves saved profile values, includes unset fields and keeps numeric zero where valid",async()=>{
 assert.deepEqual(mod.profileReadout({label:"Faction",value:"Cindermist Guard"},"allegiance"),{label:"Faction",missing:false,value:"Cindermist Guard"});
 assert.equal(mod.profileReadout({label:"Fame",value:0},"allegiance").value,0);
 assert.equal(mod.profileReadout({label:"Age",value:0},"appearance").value,"Not set");
 assert.equal(mod.profileReadout({label:"Age",value:"  "},"appearance").missing,true);
 assert.equal(mod.profileReadout({label:"Age",value:21},"appearance").value,21);
 const h=await readFile(new URL("body.hbs",import.meta.url),"utf8");
 assert.match(h,/{{#each readout}}<div class="osd-profile-row"><dt>{{label}}<\/dt><dd{{#if missing}}/);
});

test("Logbook labels and values share the biography type scale and do not inherit shadows",async()=>{
 const css=await readFile(new URL("captains-log.css",import.meta.url),"utf8");
 assert.match(css,/--osd-log-ink:#29444b/);
 assert.match(css,/:is\(\.osd-prose,\.osd-empty,summary,h3,label,dt,dd\)\{[\s\S]*?text-shadow:none!important/);
 assert.match(css,/\.osd-profile-row :is\(dt,dd,dd\.osd-profile-missing\)\{[\s\S]*?font-size:var\(--osd-log-text-size\)/);
});

test("sheet race editor shares creator labels and selects legacy or current stored values once",()=>{
 for(const value of ["Fishman","Tidekin","Fischmensch"]){
  const [field]=mod.fields({race:value},"system");
  assert.deepEqual(field.choices.filter(x=>x.selected),[{key:"Fishman",label:"Tidekin",selected:true}]);
  assert.equal(field.choices.filter(x=>x.label==="Tidekin").length,1);
 }
 const [custom]=mod.fields({race:"Testfolk"},"system");
 assert.equal(custom.choices.find(x=>x.selected).label,"Testfolk");
});
