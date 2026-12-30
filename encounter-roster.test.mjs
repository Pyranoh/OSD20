
import test from "node:test";
import assert from "node:assert/strict";
import {rosterEntries,buildRosterNpc,ENCOUNTER_MAX_LEVEL} from "./faction-npcs.mjs";
import {recommendSimulatedEncounter} from "./encounter-sim.mjs";
import {encounterNpcProfile,recommendEncounter} from "./encounter-engine.mjs";

const party=[encounterNpcProfile(buildRosterNpc("marines","guard",6)),encounterNpcProfile(buildRosterNpc("revolutionary-army","skirmisher",6))];

test("every faction archetype has exactly one canonical entry per published progression level",()=>{
 const groups=new Map();
 for(const entry of rosterEntries()){
  const key=entry.faction+":"+entry.role;
  const levels=groups.get(key)??[];levels.push(entry.level);groups.set(key,levels);
 }
 assert.equal(groups.size,70);
 for(const levels of groups.values())assert.deepEqual(levels,Array.from({length:20},(_,i)=>i+1));
 assert.equal(ENCOUNTER_MAX_LEVEL,20);
 assert.throws(()=>buildRosterNpc("marines","guard",21),RangeError);
 const a=buildRosterNpc("wild-waters","breaker",20);
 assert.deepEqual(a,buildRosterNpc("wild-waters","breaker",20));
 assert.ok(a.items.some(x=>x.type==="weapon"&&x.name==="Hammer Claw"));
});

test("simulator screens the full level range even when the party is high-level",()=>{
 const party=[encounterNpcProfile(buildRosterNpc("marines","guard",20))];
 const result=recommendEncounter({party,faction:"wild-waters",maxEnemies:1});
 assert.equal(result.screenedProfiles,200);
 assert.equal(result.screenedLineups,200);
 assert.ok(result.enemies.every(x=>x.level<=20));
});

test("role selection uses canonical compendium statblocks in dice simulation",()=>{
 const result=recommendSimulatedEncounter({party,faction:"wild-waters",roleFocus:"Diver",maxEnemies:4,trials:200,candidateCount:6});
 assert.equal(result.screenedProfiles,20);
 assert.equal(result.simulation.trials,200);
 assert.ok(result.simulation.attackRolls>0);
 assert.ok(result.enemies.every(e=>e.role==="diver"));
 for(const e of result.enemies)assert.deepEqual(e.source.system,buildRosterNpc("wild-waters",e.role,e.level).system);
});

test("near-crew and exact levels do not silently fall back to level one",()=>{
 const crew=[encounterNpcProfile(buildRosterNpc("marines","guard",10)),encounterNpcProfile(buildRosterNpc("marines","sharpshooter",10)),encounterNpcProfile(buildRosterNpc("marines","diver",10))];
 const base={party:crew,difficulty:"standard",maxEnemies:4,faction:"wild-waters",trials:200,candidateCount:22};
 const near=recommendSimulatedEncounter({...base,enemyLevel:"near"});
 assert.deepEqual(near.levelRange,{min:8,max:12});
 assert.equal(near.screenedProfiles,50);
 assert.ok(near.enemies.every(x=>x.level>=8&&x.level<=12));
 const exact=recommendSimulatedEncounter({...base,enemyLevel:"10",roleFocus:"breaker"});
 assert.deepEqual(exact.levelRange,{min:10,max:10});
 assert.ok(exact.enemies.every(x=>x.source.system.level===10&&x.profile.level===10));
 assert.throws(()=>recommendEncounter({...base,enemyLevel:"21"}),RangeError);
});
