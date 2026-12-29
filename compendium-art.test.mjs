import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {catalogPacks} from "./compendium-catalog.mjs";
import {catalogArtwork,artworkKind,renderCatalogSvg} from "./compendium-art.mjs";

test("all non-fruit catalog documents resolve to existing original self-contained SVGs",async()=>{
 const paths=new Map();
 let rows=0;
 for(const pack of catalogPacks) {
  if(["devil-fruits","setting-journals","faction-npcs","fruit-relics"].includes(pack.name))continue;
  const kinds=new Set();
  for(const entry of pack.rows){
   const href=catalogArtwork(pack.name,entry);
   assert.match(href,/^systems\/ocean-sovereigns-d20\/assets\/compendium-art\/[a-z-]+-\d\.svg$/);
   const p=href.replace(/^systems\/ocean-sovereigns-d20\//,"");
   const kind=artworkKind(pack.name,entry);
   paths.set(p,[kind,Number(p.match(/-(\d)\.svg$/)[1])]);
   kinds.add(kind);
   rows++;
  }
  assert.ok(kinds.size>=6,pack.name);
 }
 assert.ok(rows>=900);
 assert.ok(paths.size>=190);
 await Promise.all([...paths].map(async([path,[kind,palette]])=>{
  const svg=await readFile(new URL(path,import.meta.url),"utf8");
  assert.equal(svg,renderCatalogSvg(kind,palette),path);
  assert.match(svg,/viewBox="0 0 128 128"/);
  assert.doesNotMatch(svg,/<script|<image|<foreignObject|xlink:href|var\(--/i);
 }));
});

test("race and career portraits are varied, with a specific semantic match",()=>{
 const rows=catalogPacks.find(p=>p.name==="creation-reference").rows;
 assert.equal(new Set(rows.map(r=>artworkKind("creation-reference",r))).size,24);
 assert.equal(artworkKind("creation-reference",{name:"Merfolk (Race)"}),"merfolk");
 assert.equal(artworkKind("creation-reference",{name:"Shipwright (Career)"}),"shipwright");
 assert.equal(catalogArtwork("devil-fruits",{type:"devilFruit",name:"Wildblood"}),undefined);
 assert.equal(catalogArtwork("unknown",{name:"X"}),undefined);
});
