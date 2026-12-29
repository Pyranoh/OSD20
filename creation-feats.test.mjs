import test from "node:test";
import assert from "node:assert/strict";
import {FEATS,DISADVANTAGES,featId,validateFeats,featPrereqIssues,featBonuses,featChoiceSpec,createFeatItems,createDisadvantageItems} from "./creation-feats.mjs";
const find=id=>FEATS.find(r=>r.id===id);
const hero={race:"Human",class:"Brawler",career:"Chef",level:1,alignment:"Neutral Good",attributes:{str:16,dex:16,con:12},ranks:{unarmedStrike:4,cooking:4,willpowerSave:4}};

test("feats retain verified source pages and choice metadata",()=>{
  assert(FEATS.length>=440);
  assert(DISADVANTAGES.length>=100);
  assert.equal(new Set(DISADVANTAGES.map(x=>x.id)).size,DISADVANTAGES.length);
  assert.equal(find("blooded").page,102);
  assert.equal(find("lock-on").source,"Marksman");
  assert.equal(find("beam").page,75);
  assert.equal(find("don").source,"Musician");
  assert.equal(find("busoshoku-haki").page,109);
  assert.equal(featId("L’âme"),"lame");
  assert.doesNotThrow(()=>FEATS.forEach(f=>featPrereqIssues(f,hero)));
});
test("prerequisites enforce strict gates and legal acquisition order",()=>{
  assert.deepEqual(validateFeats(["abuse","bodyguard","launch","barista","inedible-edibles"],hero),[]);
  assert(validateFeats(["aggressive"],hero).some(e=>e.includes("rank 6")));
  assert(validateFeats(["aggressive"],{...hero,approved:["aggressive"]}).some(e=>e.includes("rank 6")));
  assert(validateFeats(["launch"],hero).some(e=>e.includes("Feat \"Bodyguard\"")));
  assert.deepEqual(validateFeats(["launch","bodyguard"],hero),[]);
  assert(validateFeats(["lock-on"],hero).some(e=>e.includes("Only available to Marksman")));
  assert(validateFeats(["weapon-proficiency"],{...hero,approved:["weapon-proficiency"]}).length);
  assert.deepEqual(validateFeats(["improved-disarm"],hero),[]);
  assert.deepEqual(validateFeats(["power-attack","improved-bull-rush"],hero),[]);
  assert.deepEqual(validateFeats(["bodyguard"],{...hero,attributes:{dex:{base:14,value:16}}}),[]);
  assert(validateFeats(["abuse","bodyguard","launch","barista","inedible-edibles","run"],hero).some(e=>e.includes("At most 5")));
});
test("saving throws, GM approvals and history conditions remain separate",()=>{
  assert(featPrereqIssues("haoshoku-haki",hero).some(x=>!x.manual && /18/.test(x.reason)));
  assert(featPrereqIssues("haoshoku-haki",hero).some(x=>x.manual));
  assert(validateFeats(["devil-fruit-user"],hero).length);
  assert.deepEqual(validateFeats(["devil-fruit-user"],{...hero,approved:["devil-fruit-user"]}),[]);
  assert(featPrereqIssues("seaman",{career:"Marine",granted:["Chore Boy"],ranks:{diplomacy:4,intimidate:4}}).some(x=>x.reason.includes("rank 5")));
  assert.deepEqual(featPrereqIssues("seaman",{career:"Marine",granted:["Chore Girl"],ranks:{diplomacy:4,intimidate:5}}),[]);
  assert(validateFeats(["morganeer-pirate"],{career:"Pirate",alignment:"Neutral Evil",granted:["Peace Main Pirate"],ranks:{intimidate:4}}).length);
  assert.deepEqual(validateFeats(["peace-main-pirate"],{career:"Pirate",alignment:"Neutral Good"}),[]);
  assert(featPrereqIssues("elemental-resistance",{ranks:{fortitudeSave:10,reflexSave:9,willpowerSave:10}}).every(x=>x.manual));
});
test("permanent effects and repeatable feats",()=>{
  const state={...hero,level:5,ranks:{...hero.ranks,balance:10}};
  const bonuses=featBonuses(["Blooded","blooded","barista","daily-vitamins","athletic","lightning-reflexes","iron-skin","improved-speed","intelligent-defense"],state);
  assert.equal(bonuses.hp,20);
  assert.equal(bonuses.dr,1);
  assert.equal(bonuses.land,5);
  assert.equal(bonuses.skills.cooking,1);
  assert.equal(bonuses.skills.fortitudeSave,1);
  assert.equal(bonuses.skills.balance,4);
  assert.equal(bonuses.skills.climb,2);
  assert.equal(bonuses.skills.reflexSave,3);
  assert.equal(bonuses.defenseMode,"dex-int");
  assert.deepEqual(validateFeats(["blooded"],{...hero,granted:["Blooded"]}),[]);
  assert(validateFeats(["blooded","blooded"],{...hero,granted:["Blooded"]}).length);
});
test("embedded sources retain source page, type, and repeated feats",()=>{
  const items=createFeatItems(["blooded","bodyguard"],["Blooded"],hero);
  assert.equal(items.length,3);
  assert.equal(items[0].system.rulePage,102);
  assert.equal(items[1].type,"feat");
  assert.equal(items[2].system.rulePage,36);
  assert.equal(createDisadvantageItems(["aggression","debt","asthma"]).length,3);
  assert.equal(createDisadvantageItems(["aggression"])[0].type,"disadvantage");
});
test("option bonuses require a valid selection",()=>{
  assert.equal(featChoiceSpec("heroic-attribute",hero).options.length,6);
  assert(!featChoiceSpec("ancient-bloodline",hero).options.some(x=>x.key==="Human"));
  const state={...hero,level:5,choices:{"heroic-attribute":["str"]}};
  assert.deepEqual(validateFeats(["heroic-attribute"],state),[]);
  assert.equal(featBonuses(["heroic-attribute"],state).attributes.str,2);
  assert(validateFeats(["heroic-attribute"],{...state,choices:{"heroic-attribute":["str","dex"]}}).length);
});
