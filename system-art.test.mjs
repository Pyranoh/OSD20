import test from "node:test";
import assert from "node:assert/strict";
import {access,readFile} from "node:fs/promises";
import {buildCharacter,quickDraft} from "./creation-rules.mjs";
import {buildFactionNpc} from "./faction-npcs.mjs";
import {DISADVANTAGES} from "./creation-feats.mjs";
import {buildShip} from "./ship-generator.mjs";
import {actorArtwork,itemArtwork,TIDEGLASS_PORTRAIT} from "./system-art.mjs";
import {displayFields,displayTerm} from "./terminology.mjs";
const pathOf=s=>new URL(s.replace("systems/ocean-sovereigns-d20/",""),import.meta.url);
test("PC, NPC and faction generators set the illustrated actor portrait and their native token",async()=>{
 const pc=buildCharacter({...quickDraft({name:"PC"}),disadvantages:DISADVANTAGES.slice(0,3).map(x=>x.id)},"character");
 for(const data of [pc,buildCharacter(quickDraft({name:"NPC"}),"npc"),buildFactionNpc()]){
  assert.equal(data.img,TIDEGLASS_PORTRAIT);assert.equal(data.prototypeToken.texture.src,TIDEGLASS_PORTRAIT);
  assert.ok(data.items.length);assert.ok(data.items.every(i=>i.img?.startsWith("systems/ocean-sovereigns-d20/assets/")));
 }
 await access(pathOf(TIDEGLASS_PORTRAIT));
});
test("ship art and custom portrait or token paths are preserved separately",async()=>{
 const a=buildShip({name:"Test Waver",shipType:"Waver"});assert.match(a.img,/waver-/);await access(pathOf(a.img));
 const b=actorArtwork({type:"character",img:"uploads/my-hero.webp",prototypeToken:{texture:{src:"uploads/my-token.webp",scaleX:1.2}}});
 assert.equal(b.img,"uploads/my-hero.webp");assert.equal(b.prototypeToken.texture.src,"uploads/my-token.webp");assert.equal(b.prototypeToken.texture.scaleX,1.2);
 assert.equal(itemArtwork({type:"devilFruit",img:"uploads/fruit.webp"}),"uploads/fruit.webp");
});
test("only visible names are adapted; stable IDs, types, and links stay as stored",()=>{
 const original={_id:"oldId",type:"devilFruit",name:"Wildblood Power Vegetable",system:{type:"Wildblood",description:"Haki protects against a Power Vegetable."},documentUuid:"Compendium.ocean-sovereigns-d20.devil-fruits.Item.oldId"};
 const d=displayFields(original);assert.equal(d.name,"Wildblood Power Vegetable");assert.equal(d.system.type,"Wildblood");
 assert.equal(d._id,original._id);assert.equal(d.type,original.type);assert.equal(d.documentUuid,original.documentUuid);
 assert.equal(displayTerm("Pirate, Marine, Cannon, Tide-Tap Baton"),"Pirate, Marine, Cannon, Tide-Tap Baton");
});
test("Ocean Sovereigns D20 manifest uses the migrated internal ID and supplies 19 accessible pack banners",async()=>{
 const m=JSON.parse(await readFile(new URL("system.json",import.meta.url),"utf8"));
 assert.equal(m.id,"ocean-sovereigns-d20");assert.equal(m.title,"Ocean Sovereigns D20");assert.equal(m.packs.length,19);
 assert.equal(m.packs.find(p=>p.name==="devil-fruits").label,"Power Vegetables");
 for(const p of m.packs)await access(pathOf(p.banner));
});
