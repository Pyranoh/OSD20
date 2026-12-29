import test from "node:test";
import assert from "node:assert/strict";
import {parseSimulationDamage,simulateEncounter,recommendSimulatedEncounter} from "./encounter-sim.mjs";
import {estimateEncounter,recommendEncounter} from "./encounter-engine.mjs";
const member=(id,changes={})=>({id,name:"Actor "+id,level:1,hp:7,maxHp:7,dr:1,attack:6,defense:6,damage:6,damageFormula:"1d6+3",attacks:1,initiative:4,...changes});

test("only plain additive numerical dice are accepted; unsupported expressions fall back",()=>{
 const parsed=parseSimulationDamage(" 2d6 + 4 - 1d4 ",999);
 assert.equal(parsed.exact,true);
 assert.equal(parsed.avg,8.5);
 assert.equal(parsed.min,2);
 assert.equal(parsed.max,15);
 assert.equal(parseSimulationDamage("1d6;alert(1)",4).exact,false);
 assert.equal(parseSimulationDamage("99d6",4).exact,false);
 assert.equal(parseSimulationDamage("1d1",4).exact,false);
 assert.throws(()=>parseSimulationDamage("invalid",Infinity),/Average damage/);
});

test("trials and per-attack trace are deterministic and include valid actual damage rolls",()=>{
 const party=[member(1)];
 const enemies=[member(2)];
 const input={party,enemies,trials:250,seed:"test",trace:true};
 const a=simulateEncounter(input);
 assert.deepEqual(a,simulateEncounter(input));
 assert.equal(a.partyWins+a.partyWipes+a.capped,250);
 assert.ok(a.example.trace.length>0);
 const rolls=a.example.trace;
 for(const turn of rolls){
  assert.ok(turn.attackDie>=1&&turn.attackDie<=20&&turn.defenseDie>=1&&turn.defenseDie<=20);
  if(turn.attackDie===1)assert.equal(turn.hit,false);
  if(turn.hit){
   assert.ok(turn.rawDamage>=4*turn.multiplier&&turn.rawDamage<=9*turn.multiplier);
   assert.equal(turn.damage,Math.max(0,turn.rawDamage-1));
  } else assert.equal(turn.damage,0);
 }
 assert.ok(a.cappedRate<=0.05);
 assert.ok(a.anyPcKnockoutRate>0);
 assert.ok(a.anyPcKnockoutRate<1);
});

test("initiative order removes defeated actors and iterative attacks never target downed actors",()=>{
 const crew=[member(1,{initiative:100,attack:100,damage:50,damageFormula:"50",attacks:3,hp:500,maxHp:500})];
 const enemies=[member(2,{initiative:-100}),member(3,{initiative:-100})];
 const r=simulateEncounter({party:crew,enemies,trials:200,seed:8,trace:true,maxRounds:8});
 assert.equal(r.partyWins,200);
 assert.equal(r.partyWipes,0);
 const example=r.example.trace;
 const downed=new Set();
 for(const event of example){
  assert.ok(!downed.has(event.attacker));
  assert.ok(!downed.has(event.target));
  if(event.targetHp===0)downed.add(event.target);
 }
 assert.equal(example[0].attacker,"Actor 1");
});

test("physical DR and resistance differ; combat can genuinely stall when nobody can deal damage",()=>{
 const party=[member(1,{hp:10,maxHp:10,dr:100,attack:15,initiative:15})];
 const enemies=[member(2,{hp:8,maxHp:8,dr:100,attack:15,initiative:15})];
 const a=simulateEncounter({party,enemies,trials:200,maxRounds:12});
 assert.equal(a.capped,200);
 assert.equal(a.partyWins,0);
 const b=simulateEncounter({party:[{...party[0],damageType:"fire"}],enemies,trials:200,maxRounds:12});
 assert.ok(b.partyWins>190);
 const c=simulateEncounter({party:[{...party[0],damageType:"fire"}],enemies:[{...enemies[0],resistances:{heat:100}}],trials:200,maxRounds:12});
 assert.equal(c.capped,200);
});

test("a high die can beat DR even when the average cannot",()=>{
 const party=[member(1,{damage:5.5,damageFormula:"1d10",initiative:100,dr:100,hp:12,maxHp:12})];
 const enemies=[member(2,{hp:1,maxHp:1,dr:9})];
 const analytic=estimateEncounter({party,enemies});
 assert.ok(analytic.metrics.partyDpr>0);
 const s=simulateEncounter({party,enemies,trials:200,maxRounds:20});
 assert.ok(s.partyWins>100);
 assert.ok(!s.warnings.some(w=>w.includes("uses the entered average")));
});

test("simulation-backed roster is legal, independently retested and transparent",()=>{
 const party=[1,2,3,4].map(i=>member(i));
 const base=recommendEncounter({party,faction:"marines",difficulty:"hard",alternativeCount:12});
 assert.ok(base.alternatives.length>=6);
 const r=recommendSimulatedEncounter({party,faction:"marines",difficulty:"hard",seed:"profile",trials:400,candidateCount:14,trace:true});
 assert.equal(r.selectedDifficulty,"hard");
 assert.equal(r.simulation.trials,400);
 assert.ok(r.testedRosters>6);
 assert.ok(r.simulation.example.trace.length>0);
 assert.ok(r.enemies.every(x=>x.source.type==="npc"));
 assert.ok(r.enemies.every(x=>x.profile.modes.some(m=>m.damageFormula)));
 assert.ok(r.warnings.some(x=>x.includes("not official")));
 assert.ok(r.simulation.partyWinRate>0.20&&r.simulation.partyWinRate<0.92);
});

test("input validation and model limitations are explicit",()=>{
 const party=[member(1,{damageFormula:null})],enemies=[member(2)];
 const a=simulateEncounter({party,enemies,trials:200,targeting:"random",criticalHits:false});
 assert.ok(a.warnings.some(w=>w.includes("entered average")));
 assert.ok(a.warnings.some(w=>w.includes("disabled")));
 assert.equal(a.targeting,"random");
 assert.equal(a.criticalHits,0);
 assert.throws(()=>simulateEncounter({party,enemies,trials:2}),/Trials/);
 assert.throws(()=>simulateEncounter({party,enemies,targeting:"boss"}),/Targeting/);
 assert.throws(()=>simulateEncounter({party:[member(1,{hp:0})],enemies}),/one actor/);
});
