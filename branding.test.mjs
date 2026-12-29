import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assertManifest, catalogPacks, packDocuments } from "./compendium-catalog.mjs";

import { encounterEntries, buildLegendEncounter } from "./bestiary.mjs";

const oldBrand=/\bOP[\s_-]*D[\s_-]*20\b/i;
const read=name=>readFile(new URL(name,import.meta.url),"utf8");

test("Encounter Builder, simulation warnings and system credits use public branding",async()=>{
 const manifest=await assertManifest();
 for(const a of manifest.authors) assert.doesNotMatch(a.name,oldBrand);
 const encounter=await read("templates/encounter.hbs");
 assert.match(encounter,/Ocean Sovereigns D20 combat rules/);
 assert.doesNotMatch(encounter,oldBrand);
 assert.doesNotMatch(await read("encounter-sim.mjs"),oldBrand);
});

test("Compendium source uses current branding without changing technical document IDs",()=>{
 for(const id of ["devil-fruits","setting-journals"]){
  const pack=catalogPacks.find(p=>p.name===id);
  for(const doc of packDocuments(id,pack.rows,"1.6.5")){
   assert.match(doc._id,/^[A-Za-z0-9]{16}$/);
   const fields=[doc.name,doc.system?.description,doc.system?.biography,...(doc.pages??[]).map(p=>p.text?.content)];
   for(const text of fields.filter(Boolean)) assert.doesNotMatch(text,oldBrand);
  }
 }
 for(const row of encounterEntries) assert.doesNotMatch(buildLegendEncounter(row).system.biography,oldBrand);
});
