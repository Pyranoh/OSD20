import test from "node:test";
import assert from "node:assert/strict";
import {bookEquipment} from "./creation-equipment.mjs";
const find=(type,id)=>bookEquipment.find(row=>row.id===`ocean-sovereigns-d20-buch-${type}-${id}`)?.item.system;
test("stable references and no invented prices",()=>{
  assert.equal(new Set(bookEquipment.map(x=>x.id)).size,bookEquipment.length);
  assert(bookEquipment.every(x=>x.book && x.item.system.price===null && x.item.system.rulePage>=121 && x.item.system.rulePage<=126));
  assert.equal(bookEquipment.filter(x=>x.item.type==="weapon").length,83);
  assert.equal(bookEquipment.filter(x=>x.item.type==="armor").length,34);
  assert.equal(bookEquipment.filter(x=>x.id.includes("-kit-")).length,9);
});
test("table values use the active legacy item schema",()=>{
  const dagger=find("weapon","dagger");
  assert.deepEqual([dagger.dmg,dagger.critRng,dagger.critDmg,dagger.melee,dagger.range,dagger.reqStr],["1d4","19-20","x2",5,20,6]);
  const rifle=find("weapon","sniper-rifle");
  assert.deepEqual([rifle.dmg,rifle.critDmg,rifle.range,rifle.reqStr,rifle.reload],["1d10","x4",1000,12,1]);
  assert.equal(find("weapon","net").dmg,"0");
  assert.equal(find("weapon","spiked-gauntlet").dmg,"1d6+U.S.");
  const chain=find("armor","chainmail");
  assert.deepEqual([chain.defBonus,chain.dexBonus,chain.armPenalty,chain.speedPenalty],[4,2,-5,-5]);
  assert.equal(find("armor","full-plate-pants").defBonus,3);
  assert.equal(find("armor","tower-shield").dexBonus,2);
});
