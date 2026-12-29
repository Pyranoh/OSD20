import {test} from "node:test";
import assert from "node:assert/strict";
import {catalogPacks,packDocuments,assertManifest} from "./compendium-catalog.mjs";
test("Sixteen native compendiums contain 1097 stable, uniquely identified rulebook documents",async()=>{
 const manifest=await assertManifest();
 assert.equal(manifest.id,"ocean-sovereigns-d20");assert.equal(catalogPacks.length,16);
 assert.equal(catalogPacks.flatMap(x=>x.rows).length,1097);
 for(const p of catalogPacks){
  const ds=packDocuments(p.name,p.rows,manifest.version);
  assert.deepEqual(ds,packDocuments(p.name,p.rows,manifest.version));
  assert.equal(new Set(ds.map(d=>d._id)).size,ds.length);
  assert.ok(ds.every(x=>/^[A-Za-z0-9]{16}$/.test(x._id)));
 }
});
test("Unpriced equipment is not marked as free, and ship templates retain all 18 rulebook profiles",async()=>{
 const rows=catalogPacks.slice(0,3).flatMap(x=>x.rows.map(r=>r[1]));
 assert.ok(rows.every(x=>x.system.price===undefined&&!x.flags["ocean-sovereigns-d20"].freeStartingGear));
 assert.equal(rows.find(x=>x.name==="Dagger").system.rulePage,124);
 assert.equal(catalogPacks.find(x=>x.name==="ships").rows.length,18);
});
