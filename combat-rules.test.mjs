import test from "node:test";
import assert from "node:assert/strict";
import {resistanceAdjustment,netAttackDamage,injuryStates,resolveAttackDamage,healDamage,stabilizationStep,saveEffect,takeOnCheck,iterativeOffsets} from "./combat-rules.mjs";

test("p. 172: physical and energy components are independent; negatives are capped",()=>{
 assert.equal(netAttackDamage([["physical",12],["heat",5]],{dr:5,resistances:{heat:3}}).total,9);
 assert.equal(resistanceAdjustment(3,"sonic",99,{sonic:-5}),6);
 assert.equal(resistanceAdjustment(10,"cold",99,{cold:-5}),15);
 assert.equal(resistanceAdjustment(0,"heat",99,{heat:-40}),0);
 assert.equal(netAttackDamage([["physical",5],["heat",3]],{resistances:{heat:-10}}).total,11);
 assert.equal(netAttackDamage([["physical",1]],{dr:2}).total,0);
});
test("pp. 184–185: damage, disabling, lethal threshold, massive damage, and accumulated nonlethal",()=>{
 assert.deepEqual(injuryStates({hp:-5,maxHp:12}),["Dying","Unconscious"]);
 assert.deepEqual(injuryStates({hp:-6,maxHp:12}),["Dead"]);
 assert.deepEqual(injuryStates({hp:-2,maxHp:5}),["Dying","Unconscious"]);
 assert.deepEqual(injuryStates({hp:0,maxHp:12}),["Disabled"]);
 assert.deepEqual(injuryStates({hp:4,maxHp:12,nonlethal:4}),["Staggered"]);
 assert.deepEqual(injuryStates({hp:4,maxHp:12,nonlethal:5}),["Unconscious"]);
 const fresh={hp:8,hpMax:12,hpNonlethal:9,dr:2,resistances:{}};
 const result=resolveAttackDamage(fresh,[["physical",7]],{nonlethal:true});
 assert.equal(result.newHp,8);assert.equal(result.newNonlethal,8);
 assert.deepEqual(result.states,["Staggered"]);
 assert.deepEqual(result.update,{"system.hpNonlethal":4});
 assert.equal(resolveAttackDamage({hp:60,hpMax:60},[["physical",50]]).massiveDamage,true);
 assert.equal(resolveAttackDamage({hp:10,hpMax:15},[["physical",50]]).massiveDamage,false);
});
test("p. 185: healing uses correct caps and separate nonlethal accounting",()=>{
 const s={level:5,hp:3,hpMax:12,hpNonlethal:5};
 assert.deepEqual(healDamage(s,{kind:"night"}).update,{"system.hp":8});
 assert.deepEqual(healDamage(s,{kind:"bed"}).update,{"system.hp":12});
 assert.deepEqual(healDamage(s,{kind:"nonlethal",hours:1}).update,{"system.hpNonlethal":10});
 assert.deepEqual(healDamage(s,{kind:"magical",amount:4}).update,{"system.hp":7,"system.hpNonlethal":9});
 assert(healDamage({...s,hp:-1},{kind:"manual",amount:1}).stable);
});
test("pp. 153, 170–171, 178: fixed rolls, saves and iterative attack thresholds",()=>{
 assert.equal(takeOnCheck("initiative",10,7).total,17);
 assert.throws(()=>takeOnCheck("initiative",15,7));
 assert.throws(()=>takeOnCheck("parry",20,7));
 assert.match(takeOnCheck("defense",15,6).consequence,/−5/);
 assert.match(takeOnCheck("defense",20,6).consequence,/not a natural 20/);
 assert.equal(saveEffect(1,55,17),"full");
 assert.equal(saveEffect(5,16,17),"full");
 assert.equal(saveEffect(6,17,17),"partial");
 assert.equal(saveEffect(19,36,17),"partial");
 assert.equal(saveEffect(20,37,17),"none");
 assert.deepEqual(iterativeOffsets(16),[0,-5,-10,-15]);
});

test("Cyborg natural healing and dying rolls follow pp. 31, 184–185",()=>{
  assert.equal(healDamage({race:"Cyborg",level:5,hp:3,hpMax:10},{kind:"night"}).restored,0);
  assert.equal(healDamage({race:"Cyborg",level:5,hp:3,hpMax:10},{kind:"magical",amount:2}).restored,2);
  assert.deepEqual(stabilizationStep({hp:-2,hpMax:10},10),{stabilized:true,hp:-2});
  assert.deepEqual(stabilizationStep({hp:-2,hpMax:10},11),{stabilized:false,hp:-3});
  assert.deepEqual(injuryStates({hp:-2,maxHp:10,stabilized:true}),["Stable","Unconscious"]);
  assert.throws(()=>stabilizationStep({hp:-5,hpMax:10},10),/dying/);
});

import {customResistanceRows,updateCustomResistance,resistanceTypes} from "./combat-rules.mjs";
test("Custom resistances are opt-in, editable and separate from rulebook DR",()=>{
 assert.equal(resistanceTypes.length,6);
 assert.throws(()=>updateCustomResistance([],"Fire",2),/standard/);
 assert.throws(()=>updateCustomResistance([],"Astral",""),/whole number/);
 const custom=updateCustomResistance([]," Astral ",-12);
 assert.deepEqual(customResistanceRows(custom),[{label:"Astral",value:-12}]);
 assert.deepEqual(updateCustomResistance(custom,"astral",0),[]);
 const result=resolveAttackDamage({hp:25,hpMax:25,dr:3,resistances:{heat:2}},[["physical",8],["heat",6],["custom-0",4]],{customResistances:custom});
 assert.equal(result.total,17);
 assert.equal(result.newHp,8);
 assert.throws(()=>resolveAttackDamage({hp:25,hpMax:25},[["custom-0",4]]),/listed/);
});
