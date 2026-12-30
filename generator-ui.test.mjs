import {raceIdentity} from "./terminology.mjs";
import {buildCharacter} from "./creation-rules.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { renderCharacterStep,collectEquipment } from "./generator-ui.mjs";
import { quickDraft } from "./creation-rules.mjs";
import { bookEquipment } from "./creation-equipment.mjs";
test("sechs Wizard-Schritte: Deutsch, kein JSON und keine ungesicherten Benutzereingaben",()=>{
 const d=quickDraft({name:'<img src=x onerror=alert(1)>',career:"Scientist"});
 for(let i=0;i<6;i++){
  const result=renderCharacterStep(i,d,"npc",bookEquipment,true);
  assert.ok(result.length>100);assert.ok(!result.includes("<img src=x"));assert.ok(!result.includes("data-json"));
 }
});
test("Kompendium enthält nur erlaubte Typen und meldet nicht lesbare Packs", async()=>{
 globalThis.game={items:[{id:"A",type:"weapon",name:"Waffe"}],packs:[{documentName:"Item",collection:"world.ausruestung",getIndex:async()=>[{_id:"i",type:"equipment",name:"Seil",system:{price:10}},{_id:"j",type:"unsupported"}],getDocument:async()=>null},{documentName:"Item",getIndex:async()=>{throw Error("nicht lesbar");}}]};
 const {records,inaccessible}=await collectEquipment();
 assert.equal(inaccessible,1);
 assert.ok(records.some(x=>x.id==="Compendium.world.ausruestung.Item.i"));
 assert.ok(!records.some(x=>x.item?.type==="unsupported"));
});

test("Wizard and encounter use the Tideglass shell and keep their original actions",async()=>{
 const {readFile}=await import("node:fs/promises");
 const w=await readFile(new URL("templates/grand-line-wizard.hbs",import.meta.url),"utf8");
 const e=await readFile(new URL("templates/encounter.hbs",import.meta.url),"utf8");
 assert.match(w,/osd-generator-hero[\s\S]*Step {{stepNumber}} of {{stepCount}}/);
 assert.match(w,/aria-current="step"/);
 assert.match(w,/data-action="finish"/);
 assert.match(w,/data-action="factionTemplate"/);
 assert.match(e,/osd-generator-hero[\s\S]*Encounter Builder/);
 assert.match(e,/data-action="generate"/);
 assert.match(e,/data-action="create"/);
});

test("OSD20 ancestry labels match in the creator and the saved actor identity",()=>{
 for(const [race,label] of [["Fishman","Tidekin"],["Merfolk","Ribbonfin"],["Kuja","Serpent Isles"],["Longarm Tribesman","Spanhand"],["Longleg Tribesman","Causeway Strider"],["Sky Tribesman","Cloudwing"]]){
  const draft=quickDraft({name:"Sample",race});
  const step=renderCharacterStep(0,draft,"npc",[]);
  const selected=step.split('name="race"')[1].split("</select>")[0];
  assert.ok(selected.includes('<option value="'+race+'" selected>'+label+"</option>"));
  const actor=buildCharacter(draft,"npc");
  assert.equal(actor.system.race,race);
  assert.ok(raceIdentity(actor.system).startsWith(label));
  assert.ok(renderCharacterStep(5,draft,"npc",[]).includes(raceIdentity(actor.system)));
 }
});
