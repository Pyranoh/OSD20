import test from "node:test";
import assert from "node:assert/strict";
import {characterVariant} from "./character-variants.mjs";
import {buildCharacter,budget,levelOf,spentPoints,validateCharacter} from "./creation-rules.mjs";
import {bookEquipment} from "./creation-equipment.mjs";

for(const type of ["character","npc"]) test("all 1000 "+type+" suggestions are rule-valid and unique",()=>{
  const unique=new Set();
  for(let i=0;i<1000;i++){
    const draft=characterVariant({},type,i);
    assert.deepEqual(validateCharacter(draft,type),[]);
    assert.ok(spentPoints(draft)<=budget(draft,levelOf(draft,type)));
    assert.ok(draft.biography.length>40);
    unique.add(draft.name);
  }
  assert.equal(unique.size,1000);
});

test("fixed choices stay fixed and partial drafts are completed with matching skills",()=>{
  const base={name:"Kano",race:"Fishman",career:"Navigator",class:"Warrior",size:"Medium",base_dex:12,base_int:8,favSecondary:["navigation"],favPrimary:["watk"],biography:"Keep my text.",feats:[]};
  const copy=structuredClone(base);
  const variants=new Set();
  for(let i=0;i<120;i++){
    const d=characterVariant(base,"character",i);
    for(const k of ["name","race","career","class","size","base_int","base_dex","biography"]) assert.equal(d[k],base[k]);
    assert.ok(d.favSecondary.includes("navigation"));
    assert.ok(d.favPrimary.includes("watk"));
    assert.deepEqual(d.feats,[]);
    const built=buildCharacter(d,"character");
    assert.equal(built.name,"Kano");
    assert.equal(built.system.attributes.dex.base,12);
    variants.add(JSON.stringify([Object.entries(d).filter(([k])=>k.startsWith("base_")),[...d.favPrimary].sort(),[...d.favSecondary].sort(),[...d.disadvantages].sort()]));
  }
  assert.deepEqual(base,copy);
  assert.equal(variants.size,120);
});

test("compatible implants and Knowledge specialties preserve partial choices",()=>{
  const draft=characterVariant({race:"Cyborg",originRace:"Human",class:"Specialist",career:"Scientist",level:8,implants:["beam"],knowledge:["knowledgeNature"]},"npc",77);
  assert.equal(draft.level,8);
  assert.ok(draft.implants.includes("beam"));
  assert.ok(draft.implants.includes("handcannon"));
  assert.equal(draft.implants.length,3);
  assert.ok(draft.knowledge.includes("knowledgeNature"));
  assert.equal(draft.knowledge.length,2);
  assert.deepEqual(validateCharacter(draft,"npc"),[]);
});

test("preserves explicit equipment and does not invent purchases",()=>{
  // The rulebook weapon table has no price; only the supplied compendium
  // record authorizes this fixture's price.
  const dagger={id:"test-pack-dagger",item:{type:"weapon",name:"Dagger",system:{melee:5,price:2000}}};
  const items=[...bookEquipment,dagger];
  const input={gear:[dagger.id],["qty_"+dagger.id]:2,prof_watk:"Dagger"};
  const draft=characterVariant(input,"character",99,items);
  assert.deepEqual(draft.gear,input.gear);
  assert.equal(draft["qty_"+dagger.id],2);
  const built=buildCharacter(draft,"character",items);
  assert.equal(built.items.find(i=>i.type==="weapon"&&i.name==="Dagger").system.quantity,2);
  assert.equal(built.system.currency,96000);
  const unarmed=buildCharacter(characterVariant({},"character",99,bookEquipment),"character",bookEquipment);
  assert.equal(unarmed.system.currency,100000);
  assert.ok(!unarmed.items.some(i=>i.type==="weapon"));
});

test("contradictory inputs are rejected rather than overwritten",()=>{
  assert.throws(()=>characterVariant({race:"Human",size:"Colossal"}),/size does not match/i);
  assert.throws(()=>characterVariant({race:"Human",originRace:"Kuja"}),/racial options/i);
  assert.throws(()=>characterVariant({race:"Kuja",traitSex:"male"}),/Kuja/i);
  assert.throws(()=>characterVariant({race:"Human",size:"Medium",class:"Warrior",career:"Marine",base_str:1,base_con:1}),/attributes.*prerequisites/i);
  assert.throws(()=>characterVariant({level:6},"character"),/level 1/);
  assert.throws(()=>characterVariant({},"npc",1000),/0 and 999/);
});

test("same index and inputs reproduce exactly the same suggestion",()=>{
  const d={race:"Merfolk",size:"Medium",career:"Doctor"};
  assert.deepEqual(characterVariant(d,"npc",111),characterVariant(d,"npc",111));
  assert.notDeepEqual(characterVariant(d,"npc",111),characterVariant(d,"npc",112));
});

test("fills available priced starting gear without exceeding budget or inventing prices",()=>{
  const rows=[
    {id:"ok",item:{type:"weapon",name:"Dagger",system:{price:150,melee:5}}},
    {id:"expensive",item:{type:"armor",name:"Full Plate",system:{price:100000}}},
    {id:"unknown",item:{type:"equipment",name:"Explorer Kit",system:{price:null}}}
  ];
  const d=characterVariant({race:"Human",class:"Rogue",career:"Pirate"},"character",0,rows);
  assert.deepEqual(d.gear,["ok"]);
});
