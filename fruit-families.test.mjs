import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {FRUIT_FAMILIES,canonicalFruitFamily,normalizeFruitDocument,powerVegetableText} from "./fruit-families.mjs";
import {fruits,fruitItem,fruitImage,describeFruit} from "./fruit-content.mjs";
import {fruitProgression} from "./fruit-progression.mjs";
import {cropProfile,cropSvg} from "./vegetable-art.mjs";
test("Three original family names and aliases support previously imported Power Vegetables",()=>{
 assert.deepEqual(FRUIT_FAMILIES,["Wonderweave","Wildblood","Elementwake"]);
 for(const [old,current] of [["Paramecia","Wonderweave"],["Alteration","Wonderweave"],["Zoan","Wildblood"],["Beastform","Wildblood"],["Logia","Elementwake"],["Elementform","Elementwake"]]){
  assert.equal(canonicalFruitFamily(old),current);
  assert.deepEqual(fruitProgression({type:old,level:12,eatenLevel:3}),fruitProgression({type:current,level:12,eatenLevel:3}));
  const row=fruits.find(v=>v.type===current);
  assert.deepEqual(describeFruit({...row,type:old}),describeFruit(row));
 }
 assert.equal(powerVegetableText("Power Fruit Types"),"Power Vegetable Types");
 assert.deepEqual(normalizeFruitDocument({type:"Logia",requires:["logia-body"],ref:"Compendium.ocean-sovereigns-d20.devil-fruits.Item.a"}),{type:"Elementwake",requires:["logia-body"],ref:"Compendium.ocean-sovereigns-d20.devil-fruits.Item.a"});
});
test("Every existing discovery entry has new original artwork matching its vegetable name",async()=>{
 const names=new Set(),art=new Set(),species=new Set();
 for(const f of fruits){
  const c=cropProfile(f),d=fruitItem(f);
  assert.equal(d.name,c.name);assert.equal(d.system.type,f.type);assert.match(d.system.description,/^A /);
  assert.notEqual(f.name,d.name);assert.match(d.img,/^systems\/ocean-sovereigns-d20\/assets\/fruit-art\//);
  const svg=await readFile(new URL(fruitImage(f).replace("systems/ocean-sovereigns-d20/",""),import.meta.url),"utf8");
  assert.equal(svg,cropSvg(c));assert.doesNotMatch(svg,/<script|<foreignObject|<image/);
  names.add(d.name);art.add(svg.replace(/<title>.*?<\/title>/,""));species.add(c.species);
 }
 assert.equal(names.size,98);assert.equal(art.size,98);assert.ok(species.size>=15);
});
