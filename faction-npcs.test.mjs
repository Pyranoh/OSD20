import test from "node:test";
import assert from "node:assert/strict";
import {buildFactionNpc,npcRoles,factionProfiles,factionNpcRows,profileForNpc} from "./faction-npcs.mjs";
test("stable seven-faction/ten-role preset matrix produces native NPC sources",()=>{
 assert.equal(Object.keys(factionProfiles).length,7);
 assert.equal(Object.keys(npcRoles).length,10);
 assert.equal(factionNpcRows.length,70);
 assert.equal(new Set(factionNpcRows.map(([key])=>key)).size,70);
 for(const [key,npc] of factionNpcRows){
  const [faction,role]=key.split(":");
  assert.equal(npc.type,"npc");
  assert.equal(npc.system.level,npcRoles[role].level);
  assert.equal(npc.system.faction,factionProfiles[faction].label);
  assert.equal(profileForNpc(npc).role,role);
  assert.equal(profileForNpc(npc).faction,faction);
  assert.equal(npc.items.filter(x=>x.type==="weapon").length,2);
  assert(npc.items.filter(x=>x.type==="weapon").every(x=>x.system.reqStr<=npc.system.attributes.str.value));
  assert(npc.items.filter(x=>["weapon","armor"].includes(x.type)).every(x=>x.system.rulePage>=124&&x.system.rulePage<=126));
 }
});
test("encounter and wizard NPCs scale by normal levels without a fake challenge rating",()=>{
 for(const faction of Object.keys(factionProfiles))
 for(const role of Object.keys(npcRoles))
 for(const level of [1,4,10,20,99]){
  const npc=buildFactionNpc({faction,role,level});
  assert.equal(npc.system.level,level);
  assert(npc.system.hpMax>=level);
  assert(!("cr" in npc.system));
  assert.equal(npc.system.race,npcRoles[role].race??"Human");
  assert(npc.items.filter(x=>x.type==="weapon").every(x=>x.system.reqStr<=npc.system.attributes.str.value));
 }
 const lower=buildFactionNpc({level:1}),higher=buildFactionNpc({level:8});
 assert(higher.system.hpMax>lower.system.hpMax);
});
test("seeds are deterministic and explicit names take precedence",()=>{
 const a=buildFactionNpc({faction:"Marines",role:"Guard",seed:"session"});
 assert.deepEqual(a,buildFactionNpc({faction:"marines",role:"guard",seed:"session"}));
 assert.equal(buildFactionNpc({seed:"session",name:"   Officer Test   "}).name,"Officer Test");
 assert.throws(()=>buildFactionNpc({level:100}),RangeError);
 assert.throws(()=>buildFactionNpc({faction:"unknown"}),RangeError);
 assert.equal(profileForNpc({}),null);
});
