import {createRequire} from "node:module";
import {resolve,join} from "node:path";
import {mkdir,cp,readFile,writeFile,unlink} from "node:fs/promises";
import assert from "node:assert/strict";
import {SOURCE_POWER_PROMPTS} from "./source-power-prompts.mjs";

const [levelHost,sourceDir,targetDir]=process.argv.slice(2);
if(!levelHost||!sourceDir||!targetDir)throw Error("Usage: node build-source-rule-packs.mjs <classic-level host> <untouched system snapshot> <separate strict build>");
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(levelHost),"node_modules","classic-level"));
const source=resolve(sourceDir),root=resolve(targetDir),folder="packs/source-rules-201";
assert.notEqual(source,root,"The original installation is read-only for this build.");
const raw=JSON.parse(await readFile(join(source,"system.json"),"utf8"));
const system=JSON.parse(await readFile(join(root,"system.json"),"utf8"));
assert(raw.id===system.id&&["ocean-sovereigns-d20","opd20"].includes(system.id),"Unexpected system identity.");
const scope=system.id;
const meta=(r,key)=>r?.flags?.[scope]?.[key]??r?.flags?.["ocean-sovereigns-d20"]?.[key]??r?.flags?.opd20?.[key];
await mkdir(join(root,folder));
const stats={identity:scope,keptFamilyTemplates:0,excludedCampaignPowers:0,removedCampaignTables:0,sourcePrompts:0,reusedPromptIds:0};
async function rebuild(name,edit){
 const from=raw.packs.find(p=>p.name===name),to=system.packs.find(p=>p.name===name);
 assert(from&&to);
 const path=folder+"/"+name;
 await cp(join(source,from.path),join(root,path),{recursive:true,errorOnExist:true,force:false});
 const db=new ClassicLevel(join(root,path),{valueEncoding:"json",createIfMissing:false});
 try{await db.open();await edit(db);await db.compactRange("\u0000","\uffff");}finally{await db.close();}
 for(const f of ["LOCK","LOG","LOG.old"])await unlink(join(root,path,f)).catch(e=>{if(e.code!=="ENOENT")throw e;});
 to.path=path;
}
await rebuild("devil-fruits",async db=>{
 const rows=await db.iterator().all(),batch=db.batch();
 for(const [key,item] of rows){
  if(key.startsWith("!items!")&&meta(item,"fruitDesign")){
   batch.del(key);stats.excludedCampaignPowers++;
  }else if(key.startsWith("!items!")) stats.keptFamilyTemplates++;
 }
 assert(stats.keptFamilyTemplates===3&&stats.excludedCampaignPowers>=98);
 await batch.write();
 assert.equal((await db.keys().all()).length,rows.length-stats.excludedCampaignPowers);
});
await rebuild("rolltables",async db=>{
 const rows=await db.iterator().all(),batch=db.batch();
 const official=rows.find(([key,r])=>key.startsWith("!tables!")&&meta(r,"rollTable")==="fruit-idea");
 assert(official,"Missing the source power-prompt table.");
 for(const [key,r] of rows){
  if(key.startsWith("!tables!")&&meta(r,"rollTable")==="original-devil-fruits"){
   batch.del(key);
   for(const id of r.results)batch.del("!tables.results!"+r._id+"."+id);
   stats.removedCampaignTables++;
  }
 }
 const [key,table]=official;
 const pref="!tables.results!"+table._id+".";
 const children=rows.filter(([k])=>k.startsWith(pref));
 const known=new Map(children.map(([,r])=>[r.name,r]));
 const stock=children[0]?.[1];
 assert(stock,"Missing original native TableResult sample.");
 const selected=new Set();
 const readout=scope==="opd20"?"OPD20 · Source rulebook, PDF page 112.":"Ocean Sovereigns D20 · Source rulebook, PDF page 112.";
 const generated=SOURCE_POWER_PROMPTS.map((name,i)=>{
  const prior=known.get(name);
  if(prior)stats.reusedPromptIds++;
  const id=prior?._id??("RAW112"+String(i+1).padStart(10,"0"));
  assert(!selected.has(id)); selected.add(id);
  const next={...(prior??stock),_id:id,name,description:"<p>"+readout+" A prompt, not a finished power or family.</p>",range:[i+1,i+1],weight:1,drawn:false};
  batch.put(pref+id,next);
  return id;
 });
 for(const [k,r] of children)if(!selected.has(r._id))batch.del(k);
 table.results=generated;
 table.formula="1d"+generated.length;
 table.description="Power prompts from PDF page 112. The GM assigns the family after the draw; the table grants no power or technique. Do not reroll unless another character already has that power.";
 batch.put(key,table);await batch.write();
 const audit=await db.get(key);
 assert.equal(audit.formula,"1d354");assert.deepEqual(audit.results,generated);
 assert.equal((await db.iterator().all()).filter(([k])=>k.startsWith(pref)).length,354);
 stats.sourcePrompts=generated.length;
});
const optional=system.packs.find(p=>p.name==="fruit-relics");
if(optional)optional.label=(scope==="opd20"?"Optional Campaign · Fruit-Bound Relics":"Optional Campaign · Crop-Bound Relics");
await writeFile(join(root,"system.json"),JSON.stringify(system,null,2)+"\n");
const catalogPath=join(root,"compendium-catalog.mjs");
let catalog=await readFile(catalogPath,"utf8");
const manifestPaths=Object.fromEntries(system.packs.map(p=>[p.name,p.path]));
assert(/^const PACK_PATHS=.*;$/m.test(catalog));
catalog=catalog.replace(/^const PACK_PATHS=.*;$/m,"const PACK_PATHS="+JSON.stringify(manifestPaths)+";");
await writeFile(catalogPath,catalog);
await writeFile(join(root,"source-rule-pack-audit.json"),JSON.stringify(stats,null,2)+"\n");
console.log(JSON.stringify(stats));
