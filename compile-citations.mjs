// Read the released snapshots offline; write only to new pack paths.
import {createRequire} from "node:module";
import {readFile,mkdir,writeFile,unlink} from "node:fs/promises";
import {join,resolve} from "node:path";
import {citeActor,citeItem,citeJournalPage,citeTable,citeResult} from "./pack-citations.mjs";
import {SOURCE_ID} from "./rule-references.mjs";
const [app,base]=process.argv.slice(2);
if(!app||!base)throw Error("Pass the local Foundry app path and an offline released system snapshot.");
const root=import.meta.dirname;
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(app),"node_modules","classic-level"));
const m=JSON.parse(await readFile(join(root,"system.json"),"utf8"));
if(m.version!=="1.6.2"||m.id!==SOURCE_ID)throw Error("Expected a 1.6.2 staging manifest");
const manifestSource=JSON.parse(await readFile(join(base,"system.json"),"utf8"));
if(manifestSource.version!==m.version||manifestSource.id!==m.id)throw Error("Offline snapshot does not match");
const dir="packs/references-163";await mkdir(join(root,dir));
const links=new Map(),counts={packs:0,docs:0,items:0,pages:0,results:0,direct:0,original:0,unverified:0};
for(const pack of [...m.packs].sort((a,b)=>{const rank={Item:0,Actor:1,RollTable:2,JournalEntry:3};return rank[a.type]-rank[b.type];})){
 const p=manifestSource.packs.find(p=>p.name===pack.name);if(!p)throw Error("Pack missing from offline snapshot");
 const dst=join(root,dir,pack.name);
 const input=new ClassicLevel(join(base,p.path),{keyEncoding:"utf8",valueEncoding:"json",createIfMissing:false});
 const output=new ClassicLevel(dst,{keyEncoding:"utf8",valueEncoding:"json",errorIfExists:true});
 try {
  await input.open();await output.open();
  const ns={Actor:"actors",Item:"items",JournalEntry:"journal",RollTable:"tables"}[pack.type];
  const field={Actor:"items",JournalEntry:"pages",RollTable:"results"}[pack.type];
  const batch=output.batch(), docs=new Map(), rows=await input.iterator().all();
  // Sublevel values are copied with exactly the same raw keys and ids.
  for(const [key,value] of rows){
   const prefix="!"+ns+"!";
   if(!key.startsWith(prefix))continue;
   const d=pack.type==="Item"?citeItem(value,pack.name):pack.type==="Actor"?citeActor(value):pack.type==="RollTable"?citeTable(value,pack.name):value;
   docs.set(key,d);
   const cited=d.flags?.[SOURCE_ID]?.bookReferences??[];
   if((cited[0]??"").startsWith("Ocean Sovereigns"))counts.direct++;else if((cited[0]??"").includes("Original campaign"))counts.original++;else if(cited.length)counts.unverified++;
   if(pack.type==="Item")links.set("Compendium."+SOURCE_ID+"."+pack.name+".Item."+value._id,cited);
   if(pack.type==="Actor")links.set("Compendium."+SOURCE_ID+"."+pack.name+".Actor."+value._id,cited);
   counts.docs++;
  }
  if(!docs.size)throw Error("No records found for "+pack.name+"; sample prefixes "+rows.slice(0,4).map(([k])=>k.replace(/[a-z\d]{10,}/gi,"<id>")).join(","));
  for(const [key,value] of rows){
   let d=docs.get(key)??value;
   if(field&&key.startsWith("!"+ns+"."+field+"!")){
    if(field==="items"){d=citeItem(value,pack.name);counts.items++;}
    if(field==="pages"){d=citeJournalPage(value);counts.pages++;}
    if(field==="results"){
     const parent=key.slice(("!"+ns+"."+field+"!").length).split(".")[0];
     const table=docs.get("!"+ns+"!"+parent);
     if(!table)throw Error("No parent for "+pack.name+" result");
     d=citeResult(value,table,links.get(value.documentUuid));counts.results++;
    }
   }
   batch.put(key,d);
  }
  await batch.write();await output.compactRange("\u0000","\uffff");
  const actual=await output.keys().all();
  if(actual.length!==rows.length||actual.some((k,i)=>rows[i][0]!==k))throw Error("Keys changed for "+pack.name);
 }finally{await input.close();await output.close();}
 for(const f of ["LOCK","LOG","LOG.old"])await unlink(join(dst,f)).catch(e=>{if(e.code!=="ENOENT")throw e;});
 pack.path=dir+"/"+pack.name;counts.packs++;
}
m.version="1.6.3";
await writeFile(join(root,"system.json"),JSON.stringify(m,null,2)+"\n");
await writeFile(join(root,"citation-audit.json"),JSON.stringify(counts,null,2)+"\n");
console.log(JSON.stringify(counts));
