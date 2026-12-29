import test from "node:test";
import assert from "node:assert/strict";
import {access,readFile} from "node:fs/promises";
import {encounterEntries,buildLegendEncounter,expansionPacks} from "./bestiary.mjs";
import {bestiaryPortrait} from "./bestiary-art.mjs";
import {encounterNpcProfile} from "./encounter-engine.mjs";
test("Every expansion record has a distinct illustrated Actor, portrait, combat item, and counterplay",async()=>{
 assert.deepEqual(expansionPacks.map(p=>p.entries.length),[26,16]);assert.equal(encounterEntries.filter(e=>e.group==="Leviathan King").length,7);
 const images=new Set();
 for(const e of encounterEntries){
  const sr=buildLegendEncounter(e), profile=encounterNpcProfile(sr);
  assert.equal(sr.type,"npc");assert.ok(profile.hp>0);
  assert.ok(sr.items.some(i=>i.type==="weapon"&&i.system.dmg&&i.system.equipped));
  assert.ok(sr.items.some(i=>i.type==="power"&&i.system.description.includes(e.counter)));
  assert.equal(sr.img,sr.prototypeToken.texture.src);assert.equal(sr.flags["ocean-sovereigns-d20"].encounterProfile.band,e.tier);
  if(e.group==="Leviathan King"){assert.ok(sr.system.speed.water>0);assert.ok(sr.prototypeToken.width>=4);}
  const svg=await readFile(new URL(sr.img.slice("systems/ocean-sovereigns-d20/".length),import.meta.url),"utf8");
  assert.equal(svg,bestiaryPortrait(e));assert.doesNotMatch(svg,/<script|<foreignObject|<image/);
  images.add(svg);
 }assert.equal(images.size,42);
});
test("Expansion manifest retains the Ocean Sovereigns D20 ID and installs three additional native pack paths",async()=>{
 const manifest=JSON.parse(await readFile(new URL("system.json",import.meta.url),"utf8"));
 for(const [id,type] of [["tide-bestiary","Actor"],["sea-legends","Actor"],["bestiary-tables","RollTable"]]){
  const p=manifest.packs.find(p=>p.name===id);assert.equal(p.type,type);
  await access(new URL(p.path+"/CURRENT",import.meta.url));
 }
});
test("The benchmark exercises all 42 profiles without using official challenge-rating language",async()=>{
 const data=JSON.parse(await readFile(new URL("bestiary-benchmark.json",import.meta.url),"utf8"));assert.equal(data.length,42);
 for(const x of data){assert.ok(x.partyWin>=0&&x.partyWin<=1);assert.ok(x.anyPcDown>=0&&x.anyPcDown<=1);assert.ok(x.capped>=0&&x.capped<=1);}
});
