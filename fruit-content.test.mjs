import {cropProfile} from "./vegetable-art.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {describeFruit, fruits, fruitImage, fruitDiscoveryTable, originalFruitRows} from "./fruit-content.mjs";
import {fruitFeatAllowance,fruitProgression,checkFruitPick,logiaBodyProtects,chooseUnclaimedFruit,FRUIT_RULES} from "./fruit-progression.mjs";

test("all 98 original fruit entries retain stable Item keys, art paths, and feat trees",()=>{
 assert.equal(originalFruitRows.length,98);
 for(const [key,item] of originalFruitRows){
  const flags=item.flags["ocean-sovereigns-d20"].fruitDesign;
  const f=fruits[flags.index-1];
  assert.equal(key,`original-fruit-${String(f.n).padStart(3,"0")}`);
  assert.equal(item.name,cropProfile(f).name);
  assert.equal(item.img,fruitImage(f));
  assert.equal(item.type,"devilFruit");
  assert(item.system.description.includes("eaten"));
  assert.equal(new Set(flags.featList.map(x=>x.id)).size,flags.featList.length);
  assert(flags.sourcePages.includes(25)&&flags.sourcePages.includes(103)&&flags.sourcePages.includes(114));
  assert(!/2 uses per day|3 uses per day|shared pool/i.test(item.system.description));
 }
 const table=fruitDiscoveryTable(originalFruitRows.map(([key,item])=>({...item,_id:key})));
 assert.equal(table.formula,"1d98");
 assert.equal(new Set(table.results.map(x=>x.documentUuid)).size,98);
 assert.match(table.description,/Do not reroll except/);
});

test("Wildblood lists have seven ordered stances, then Domesticated; Elementwake has an exempt free body",()=>{
 for(const f of fruits.filter(x=>x.type==="Wildblood")){
  const {featList}=describeFruit(f);
  assert.equal(featList.length,8);
  assert.equal(featList[0].acquisition,"automatic");
  for(let stance=2;stance<=7;stance++){
   assert.equal(featList[stance-1].acquisition,"normal-purchase");
   assert.deepEqual(featList[stance-1].requires,[`zoan-stance-${stance-1}`]);
  }
  assert.deepEqual(featList[7].requires,["zoan-stance-7"]);
  assert.match(featList[7].text,/maximum HP are doubled/);
  assert.equal(checkFruitPick(featList,{candidate:"zoan-stance-2",owned:[],purchase:"normal"}).ok,false);
  assert.equal(checkFruitPick(featList,{candidate:"zoan-stance-2",owned:["zoan-stance-1"],purchase:"free"}).ok,false);
  assert.equal(checkFruitPick(featList,{candidate:"zoan-stance-2",owned:["zoan-stance-1"],purchase:"normal"}).ok,true);
 }
 for(const f of fruits.filter(x=>x.type==="Elementwake")){
  const {featList}=describeFruit(f);
  assert.equal(featList[0].id,"logia-body");
  assert.equal(featList[0].excludedFromLimit,true);
  assert.equal(featList[0].acquisition,"automatic");
  assert.match(featList[0].text,/natural counter/);
 }
 assert.equal(logiaBodyProtects({aware:true,physical:true}),true);
 for(const key of ["haki","naturalCounter","strongerElement","suppressed"])
  assert.equal(logiaBodyProtects({aware:true,physical:true,[key]:true}),false);
 assert.equal(logiaBodyProtects({aware:false,physical:true}),false);
 assert.equal(logiaBodyProtects({aware:true,physical:false}),false);
});

test("consumption levels, Human exemption, caps, and first-level caveat stay distinct",()=>{
 assert.deepEqual(fruitFeatAllowance(20),{countedLimit:10,humanExempt:0,totalExceptLogiaBody:10});
 assert.deepEqual(fruitFeatAllowance(20,{human:true}),{countedLimit:10,humanExempt:1,totalExceptLogiaBody:11});
 const atFirst=fruitProgression({type:"Wildblood",level:1,eatenLevel:1,human:true});
 assert.equal(atFirst.normalFeatCostForUser,1);
 assert.equal(atFirst.countedLimit,0);
 assert.equal(atFirst.humanFreeUsable,true);
 assert.equal(atFirst.creationTimingNeedsGM,true);
 assert.equal(atFirst.automatic[0].excludedFromLimit,false);
 const later=fruitProgression({type:"Elementwake",level:9,eatenLevel:3,counted:2,human:true,freeChoicesSpent:2});
 assert.equal(later.normalFeatCostForUser,0);
 assert.equal(later.initialFree,1);
 assert.equal(later.repeatFree,3);
 assert.equal(later.ordinaryChoicesUsable,2);
 assert.equal(later.automatic[0].excludedFromLimit,true);
 assert.match(FRUIT_RULES.weaknesses,/10 rounds/);
 assert.throws(()=>fruitProgression({type:"Wonderweave",level:8,eatenLevel:9}),RangeError);
 const plan=describeFruit(fruits[0]).featList;
 assert.equal(checkFruitPick(plan,{candidate:"impact",owned:["reinforcement"],level:9}).ok,false);
 assert.equal(checkFruitPick(plan,{candidate:"starter",owned:[],purchase:"free",progression:atFirst}).ok,false);
 assert.equal(checkFruitPick(plan,{candidate:"starter",owned:[],purchase:"human",progression:atFirst}).ok,true);
});

test("GM discovery selects only unclaimed fruits and never invents retries",()=>{
 const a=fruits.slice(0,3);
 assert.equal(chooseUnclaimedFruit(a,[1,a[1].name],()=>0).n,a[2].n);
 assert.equal(chooseUnclaimedFruit(a,[...a],()=>0),null);
 assert.equal(chooseUnclaimedFruit(a,[],()=>0.99).n,3);
 assert.throws(()=>chooseUnclaimedFruit(a,[],()=>1),RangeError);
});
