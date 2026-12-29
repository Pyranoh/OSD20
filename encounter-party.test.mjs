import test from "node:test";
import assert from "node:assert/strict";
import {averageDice,iterativeAttacks,partySnapshot,normalizeManual} from "./encounter-party.mjs";
test("plain dice and values are parsed without evaluating input",()=>{
 assert.equal(averageDice("2d6 + 1"),8);
 assert.equal(averageDice("1d4 + U.S.",3.5),6);
 assert.equal(averageDice("window.location"),null);
 assert.equal(averageDice("1d6+@str.mod"),null);
 assert.equal(averageDice("1d1"),null);
});
test("use actual world PC health and only usable gear, with rest as an explicit estimate",()=>{
 const data={level:5,hp:3,hpMax:10,dr:5,generated:true,initiativeBonus:7,attributes:{str:{value:12,mod:1}},skills:{primary:{watk:{rank:9},uatk:{rank:4}}}};
 const a={id:"hero",name:"Hero",system:data,items:[
   {type:"weapon",name:"Too heavy",system:{dmg:"5d10",equipped:true,reqStr:15}},
   {type:"weapon",name:"Worn sword",system:{dmg:"1d8",equipped:true,reqStr:10}},
   {type:"weapon",name:"Carried sword",system:{dmg:"2d8",equipped:false}},
 ],getRollData:()=>({skill_def:8,initiativeBonus:7})};
 const p=partySnapshot(a,{weaponAttack:()=>9,weaponDamageBonus:()=>1});
 assert.deepEqual([p.maxHp,p.hp,p.weapon,p.damage,p.damageFormula,p.attack,p.defense,p.initiative,p.attacks],[10,3,"Worn sword",5.5,"1d8+1",9,8,7,2]);
 assert.equal(partySnapshot(a,{rested:true}).hp,10);
 assert.equal(a.system.hp,3);
 assert.deepEqual([5,6,11,16].map(iterativeAttacks),[1,2,3,4]);
});
test("manual profiles reject malformed and impossible input",()=>{
 const row={name:"Guest",level:1,hp:4,maxHp:5,dr:1,attack:-1,defense:2,damage:2.5,attacks:1,initiative:2};
 assert.equal(normalizeManual(row,0,true).hp,5);
 assert.throws(()=>normalizeManual({...row,hp:9},0),/cannot exceed/);
 assert.throws(()=>normalizeManual({...row,damage:""},0),/must be/);
});
