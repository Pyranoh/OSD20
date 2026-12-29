// Local build only. Use the classic-level dependency from an existing Foundry VTT installation.
import {createRequire} from "node:module";
import {resolve,join} from "node:path";
import {mkdir} from "node:fs/promises";
import {catalogPacks,packDocuments,assertManifest} from "./compendium-catalog.mjs";
const [foundryApp,output,...selected]=process.argv.slice(2);
if(!foundryApp||!output)throw Error("Usage: node build-compendiums.mjs <Foundry app directory> <new output directory> [pack names...]");
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(foundryApp),"node_modules","classic-level"));
const manifest=await assertManifest();
await mkdir(resolve(output)); // Deliberately refuse to overwrite any existing pack files.
for(const selectedPack of selected)if(!catalogPacks.some(p=>p.name===selectedPack))throw Error("Unknown pack: "+selectedPack);
for(const p of catalogPacks.filter(p=>!selected.length||selected.includes(p.name))){
 const db=new ClassicLevel(join(resolve(output),p.name),{keyEncoding:"utf8",valueEncoding:"json",errorIfExists:true});
 try {
  await db.open();
  const sources=packDocuments(p.name,p.rows,manifest.version);
  if(new Set(sources.map(x=>x._id)).size!==sources.length)throw Error("Duplicate document IDs in "+p.name);
  const namespace=p.type==="Actor"?"actors":p.type==="RollTable"?"tables":p.type==="JournalEntry"?"journal":"items";
  const docs=db.sublevel(namespace,{valueEncoding:"json"});
  const childKey=p.type==="RollTable"?"results":p.type==="JournalEntry"?"pages":p.type==="Actor"?"items":null;
  const children=childKey?db.sublevel(namespace+"."+childKey,{valueEncoding:"json"}):null;
  const batch=db.batch();
  for(const source of sources) {
    if(children){
      const embedded=source[childKey]??[];
      if(new Set(embedded.map(x=>x._id)).size!==embedded.length)throw Error("Duplicate embedded IDs in "+source.name);
      batch.put(source._id,{...source,[childKey]:embedded.map(x=>x._id)},{sublevel:docs});
      for(const row of embedded)batch.put(source._id+"."+row._id,row,{sublevel:children});
    }else batch.put(source._id,source,{sublevel:docs});
  }
  await batch.write();
  const loaded=await docs.values().all();
  if(loaded.length!==sources.length)throw Error("Document count mismatch in "+p.name);
  console.log(p.name+":"+loaded.length+(children?" / "+(await children.keys().all()).length+" embedded "+childKey:""));
 }finally{await db.close();}
}
