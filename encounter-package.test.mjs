import test from "node:test";
import assert from "node:assert/strict";
import {catalogPacks,packDocuments,packManifest} from "./compendium-catalog.mjs";
import {layoutEncounter} from "./encounter-ui.mjs";

test("Faction pack has stable embedded weapons and preserves every template key",()=>{
 const pack=catalogPacks.find(p=>p.name==="faction-npcs");
 const docs=packDocuments(pack.name,pack.rows,"1.4.0");
 assert.equal(docs.length,24);
 assert.equal(new Set(docs.map(x=>x._id)).size,24);
 for(const d of docs){
  assert.equal(d.type,"npc");
  assert.ok(d.items.some(i=>i.type==="weapon"&&/^[a-zA-Z0-9]{16}$/.test(i._id)));
  assert.equal(new Set(d.items.map(x=>x._id)).size,d.items.length);
 }
 assert.equal(packManifest().find(p=>p.name==="weapons").path,"packs/references-163/weapons");
 assert.equal(packManifest().find(p=>p.name==="faction-npcs").path,"packs/power-vegetables-164/faction-npcs");
});
test("Simulation UI distinguishes a requested tier, observed tier, and unresolved results",()=>{
 const v=layoutEncounter({selectedDifficulty:"hard",estimatedDifficulty:"inconclusive",enemies:[],metrics:{},
   simulation:{trials:600,medianRounds:8,partyWinRate:.42,partyWipeRate:.21,anyPcKnockoutRate:.66,cappedRate:.37,warnings:[]}});
 assert.equal(v.requested,"Hard");assert.equal(v.estimated,"Inconclusive");assert.equal(v.simulation.unresolved,"37%");
});
test("The living relic is a weapon, not a consumed fruit, and its journal preserves a separate reference",()=>{
 const pack=catalogPacks.find(x=>x.name==="fruit-relics");
 const row=pack.rows[0][1];
 assert.equal(row.type,"weapon");assert.equal(row.flags["ocean-sovereigns-d20"].fruitRelic.itemStances.length,2);
 assert.equal(row.flags["ocean-sovereigns-d20"].fruitDesign,undefined);
 const guide=catalogPacks.find(x=>x.name==="setting-journals").rows.find(([key])=>key==="fruit-rules-and-living-items")[1];
 assert.equal(guide.pages.length,3);
});
