import test from "node:test";
import assert from "node:assert/strict";
import {RACE,CLASSES,CAREERS,quickDraft,budget,spentPoints,deriveCharacter,buildCharacter,validateCharacter,autoAttributes,skillsFor} from "./creation-rules.mjs";
import {DISADVANTAGES} from "./creation-feats.mjs";
import {bookEquipment} from "./creation-equipment.mjs";
const dis=DISADVANTAGES.slice(0,3).map(x=>x.id);
const draft=(race="Human",cls="Warrior",props={})=>({...quickDraft({race,class:cls,...props}),disadvantages:dis});
test("alle 54 Kombinationen aus Volk und Grundklasse geprüft",()=>{
 for(const r of Object.keys(RACE))for(const c of Object.keys(CLASSES)){
  const d=draft(r,c);
  if(r==="Giant"&&c==="Rogue"){assert.throws(()=>buildCharacter(d,"character"),/Class prerequisite/);continue;}
  const doc=buildCharacter(d,"character",bookEquipment);
  assert.equal(doc.system.race,r);assert.equal(doc.system.class,c);assert.ok(doc.system.hpMax>=1);
  assert.equal(doc.items.filter(x=>x.type==="disadvantage").length,3);
  assert.equal(doc.items.filter(x=>x.type==="skill").length,doc.system.skills.secondary.length);
 }
});
test("alle neun Berufe erweitern die Fertigkeitsliste; Wissenschaft hat zwei unabhängige Wissensfertigkeiten",()=>{
 for(const career of Object.keys(CAREERS)){
  const d=draft("Human","Brawler",{career});
  assert.ok(skillsFor(d).length>=9);
  assert.deepEqual(validateCharacter(d,"character",bookEquipment),[]);
 }
 assert.equal(skillsFor(draft("Human","Brawler",{career:"Scientist"})).filter(k=>k.startsWith("knowledge")).length,2);
});
test("Volk, Größe, Brawler-LP und Bonusgrenzen stimmen",()=>{
 const d=draft("Giant","Brawler",{size:"Colossal"});
 const s=buildCharacter(d,"character").system;
 assert.equal(s.attributes.str.bonus.race,4);assert.equal(s.attributes.str.bonus.size,4);
 assert.equal(s.reach,30);assert.equal(s.bonuses.def.race,-4);
 assert.equal(s.hp,5+s.attributes.con.mod+2);
 assert.equal(s.hpNonlethal,s.hp);
 assert.equal(budget(draft("Human")),22);
 assert.equal(budget(draft("Fishman")),20);
 assert.ok(spentPoints(d)<=20);
});
test("Basisgrenzen und Grundklassen-Voraussetzung sind getrennt",()=>{
 const d=draft("Human","Warrior");
 assert.ok(validateCharacter({...d,base_str:17},"character").some(e=>e.includes("Base attributes")));
 assert.ok(validateCharacter({...d,base_con:1},"character").some(e=>e.includes("Class prerequisite")));
 assert.ok(validateCharacter({...d,base_cha:16,base_dex:16,base_wis:16},"character").some(e=>e.includes("Budget")||e.includes("budget")));
});
test("NSC-Stufe, Rangfortschritt, EP und regelkonforme Zufallserstellung",()=>{
 for(let rep=0;rep<15;rep++){
  const d=quickDraft({level:8},{random:true,rng:()=>rep/15});
  const s=buildCharacter(d,"npc").system;
  assert.equal(s.level,8);assert.equal(s.xp,28000);
  assert.equal(s.primarySkills.def.rank,s.primarySkills.def.favored?11:5);
  assert.equal(s.dr,8+(d.implants?.includes("steelskin")?1:0));
 }
});
test("Ausrüstung: preislich unverifizierte Posten verweigern, Menge/Budget und Kopie korrekt",()=>{
 const template={id:"test-weapon",document:{name:"Testwaffe",type:"weapon",system:{price:15000,dmg:"1d4"}}};
 const d=draft("Human","Warrior",{gear:[template.id],"qty_test-weapon":2});
 const result=buildCharacter(d,"character",[template]);
 assert.equal(result.system.currency,70000);
 assert.equal(result.items.find(x=>x.name==="Testwaffe").system.quantity,2);
 assert.equal(template.document.system.quantity,undefined);
 assert.ok(validateCharacter({...d,"qty_test-weapon":7},"character",[template]).some(x=>x.includes("starting 100,000 Beli")));
 assert.ok(validateCharacter(d,"character",[]).length);
});
test("Meervolk, Himmelsvolk, Cyborg und Langarm übernehmen Sondermerkmale",()=>{
 let v=deriveCharacter(draft("Merfolk","Warrior",{traitSex:"female",age:"32"}),"character");
 assert.equal(v.r.water,50);assert.equal(v.r.land,25);
 v=deriveCharacter(draft("Sky Tribesman","Specialist",{subrace:"Shandian"}),"character");
 assert.equal(v.attributes.dex.bonus.race,2);assert.ok(v.secondary.some(x=>x.key==="knowledgeDials"));
 v=deriveCharacter(draft("Longarm Tribesman"),"character");assert.equal(v.r.reach+v.sz.reach,10);
 assert.ok(validateCharacter({...draft("Cyborg"),implants:["beam"]},"character").some(x=>x.includes("Hand Cannon")));
});
