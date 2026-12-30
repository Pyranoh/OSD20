// Migration is intentionally copy-only: run against staging directories, not active Foundry data.
import fs from "node:fs/promises";
import {createRequire} from "node:module";
import {join,resolve,dirname} from "node:path";
const [app,mode,OLD,...args]=process.argv.slice(2);
if(!app||!["system","world"].includes(mode))throw Error("Usage: node migrate-identity.mjs <Foundry app> <system|world> <previous system id> [<source copy> <new directory> <new id>]");
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(app),"node_modules","classic-level"));
const ID="ocean-sovereigns-d20", TITLE="Ocean Sovereigns D20";
if(!OLD || !/^[a-z0-9][a-z0-9-]*$/.test(OLD) || OLD===ID || ID.includes(OLD))throw Error("Invalid previous system ID");
const oldRefs=new RegExp(String.raw`(?:systems/${OLD}(?=/)|Compendium\.${OLD}(?=\.)|\b${OLD}(?=\.)|\b${OLD}(?=-buch-))`,"g");
const transform=(v,world)=>{
 if(typeof v!=="string")return v;
 let value=v===OLD?ID:v.replace(oldRefs,x=>x.replace(OLD,ID));
 if(world)value=value.replaceAll("worlds/"+world.old+"/","worlds/"+world.next+"/");
 return value;
};
function migrate(data,world){
 if(typeof data==="string")return transform(data,world);
 if(Array.isArray(data))return data.map(v=>migrate(v,world));
 if(!data||typeof data!=="object")return data;
 return Object.fromEntries(Object.entries(data).map(([k,v])=>[transform(k,world),migrate(v,world)]));
}
async function dbs(root){
 const out=[];
 for(const d of await fs.readdir(root,{withFileTypes:true})){
  if(d.name.startsWith("."))continue;
  const p=join(root,d.name);
  if(d.isDirectory())out.push(...await dbs(p));
  else if(d.name==="CURRENT")out.push(root);
 }
 return out;
}
async function migrateDb(p,world){
 const db=new ClassicLevel(p,{keyEncoding:"utf8",valueEncoding:"buffer",createIfMissing:false});
 let edits=0;
 try{
  await db.open();
  const values=await db.iterator().all(),batch=db.batch();
  const existing=new Set(values.map(([k])=>k));
  for(const [k,v] of values){
   const next=transform(k,world);
   if(next!==k&&existing.has(next))throw Error("Identity key collision: "+next);
   let text=v.toString("utf8"),changed;
   try{changed=JSON.stringify(migrate(JSON.parse(text),world));}
   catch(e){if(e instanceof SyntaxError){if(transform(text,world)!==text)throw Error("Unexpected non-JSON reference in "+p);continue;}throw e;}
   if(changed!==text||next!==k){if(next!==k)batch.del(k);batch.put(next,Buffer.from(changed));edits++;}
  }
  await batch.write();
  if((await db.keys().all()).length!==values.length)throw Error("Document count changed: "+p);
 }finally{await db.close();}
 return edits;
}
if(mode==="system"){
 const root=import.meta.dirname;
 const manifestPath=join(root,"system.json");
 const m=JSON.parse(await fs.readFile(manifestPath,"utf8"));
 if(m.id!==OLD||m.version!=="1.6.0")throw Error("Expected staged " + OLD + " 1.6.0 system");
 const ignored=/^(?:install-link\.py|GRANDLINE-|INSTALL-|migrate-identity|apply-system-art|fix-|rebrand-|finish-|finalize-|make-|patch-|tune-|extend-|deploy-)/i;
 for(const f of await fs.readdir(root,{withFileTypes:true,recursive:true})){
  if(!f.isFile()||!/\.(?:mjs|css|hbs|json|md)$/i.test(f.name)||ignored.test(f.name)||/\\(?:packs|assets|node_modules)\\/.test(f.parentPath+"\\"))continue;
  const file=join(f.parentPath,f.name);
  let s=await fs.readFile(file,"utf8");
  if(f.name.endsWith(".mjs")){
   const pattern=source=>new RegExp(source.replaceAll("PREVIOUS",OLD),"g");
   s=s.replace(pattern(String.raw`(["'])flags\.PREVIOUS\.`),"$1flags."+ID+".")
    .replace(pattern(String.raw`(\bflags)\?\.PREVIOUS\b`),'$1?.["'+ID+'"]')
    .replace(pattern(String.raw`(\bflags)\.PREVIOUS\b`),'$1["'+ID+'"]')
    .replace(pattern(String.raw`\bPREVIOUS(?=\s*:)`),'"'+ID+'"');
  }
  s=s.replace(new RegExp(String.raw`\b${OLD}\b`,"g"),ID)
     .replace(new RegExp(String.raw`\b${OLD.toUpperCase()}\b`,"g"),"OSD20");
  if(f.name==="system.json")s=s.replace('"version": "1.6.0"','"version": "1.6.1"');
  if(f.name==="system-art.test.mjs")s=s.replace(/retains the existing ID/,"uses the migrated internal ID");
  if(s!==await fs.readFile(file,"utf8"))await fs.writeFile(file,s);
 }
 let edits=0;const stores=await dbs(join(root,"packs"));
 for(const p of stores)edits+=await migrateDb(p);
 console.log(JSON.stringify({id:ID,stores:stores.length,recordsRewritten:edits}));
}else{
 const [from,to,id]=args;
 if(!from||!to||!id||!/^[a-z0-9-]+$/.test(id))throw Error("Invalid world copy arguments");
 const source=resolve(from),dest=resolve(to);
 if(source===dest||source.toLowerCase().includes("\\foundryvtt\\data\\worlds\\"))throw Error("Source must already be a staging snapshot");
 const m=JSON.parse(await fs.readFile(join(source,"world.json"),"utf8"));
 if(m.system!==OLD)throw Error("World snapshot does not use "+OLD);
 await fs.cp(source,dest,{recursive:true,errorOnExist:true,force:false,filter:p=>!/^(?:LOCK|LOG|LOG\.old|\.lock)$/i.test(p.split(/[\\/]/).at(-1))});
 const w={old:m.id,next:id};
 const next=migrate(m,w);
 next.system=ID;next.systemVersion="1.6.1";next.id=id;next.title=m.title+" ("+TITLE+")";
 await fs.writeFile(join(dest,"world.json"),JSON.stringify(next,null,2)+"\n");
 const stores=await dbs(dest);let edits=0;
 for(const p of stores)edits+=await migrateDb(p,w);
 console.log(JSON.stringify({id,system:ID,stores:stores.length,recordsRewritten:edits}));
}
