
import {createRequire} from "node:module";
import {resolve,join} from "node:path";
import {cp,mkdtemp,readFile,rm,writeFile,rename} from "node:fs/promises";
import {tmpdir} from "node:os";
import assert from "node:assert/strict";
import {displayFields,displayTerm} from "./terminology.mjs";
const [host,mode]=process.argv.slice(2);
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(host),"node_modules","classic-level"));
const manifest=JSON.parse(await readFile("system.json","utf8"));
assert.equal(manifest.id,"ocean-sovereigns-d20");
const audit=[];
for(const pack of manifest.packs){
 const temp=await mkdtemp(join(tmpdir(),"osd-term-"));
 const original=resolve(pack.path),copy=join(temp,"compendium");
 const samples=[];
 try{
  await cp(original,copy,{recursive:true});
  const db=new ClassicLevel(copy,{valueEncoding:"json",createIfMissing:false});
  let changed=0, rows;
  try{
   await db.open(); rows=await db.iterator().all();
   const batch=db.batch();
   for(const [key,row] of rows){
    const after=displayFields(row);
    if(JSON.stringify(row)!==JSON.stringify(after)){
     assert.equal(after._id,row._id);
     if(samples.length<4)samples.push(row.name===after.name?row.name:[row.name,after.name]);
     batch.put(key,after); changed++;
    }
   }
   if(changed&&mode==="write"){
    await batch.write();
    assert.deepEqual(await db.keys().all(),rows.map(([key])=>key));
    assert((await db.values().all()).every(row=>JSON.stringify(row)===JSON.stringify(displayFields(row))),"Aliases must converge after one pass.");
    await db.compactRange("\u0000","\uffff");
   }
  }finally{await db.close();}
  if(changed&&mode==="write"){
   for(const name of ["LOCK","LOG","LOG.old"])await rm(join(copy,name),{force:true});
   const backup=original+"-before-terms";
   await rename(original,backup);
   try{await cp(copy,original,{recursive:true});}
   catch(e){await rm(original,{force:true,recursive:true});await rename(backup,original);throw e;}
   await rm(backup,{force:true,recursive:true});
  }
  pack.label=displayTerm(pack.label);
  audit.push({name:pack.name,rows:rows.length,changed,samples});
 }finally{await rm(temp,{force:true,recursive:true});}
}
if(mode==="write")await writeFile("system.json",JSON.stringify(manifest,null,2)+"\n");
console.log(JSON.stringify(audit));
