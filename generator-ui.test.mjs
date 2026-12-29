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
