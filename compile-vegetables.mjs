import {createRequire} from "node:module";
import {mkdir,readFile,writeFile,unlink,rm} from "node:fs/promises";
import {resolve,join} from "node:path";
import {normalizeFruitDocument,powerVegetableText,canonicalFruitFamily,LEGACY_FAMILY_KEYS,FRUIT_FAMILIES} from "./fruit-families.mjs";
import {fruits,fruitImage} from "./fruit-content.mjs";
import {cropProfile} from "./vegetable-art.mjs";
import {buildFruitArt} from "./build-fruit-art.mjs";
const [app,src]=process.argv.slice(2);
if(!app||!src)throw Error("Pass the local Foundry app and the offline 1.6.3 system snapshot.");
const root=import.meta.dirname, base=resolve(src), {ClassicLevel}=createRequire(import.meta.url)(join(resolve(app),"node_modules","classic-level"));
const m=JSON.parse(await readFile(join(root,"system.json"),"utf8"));
const sourceManifest=JSON.parse(await readFile(join(base,"system.json"),"utf8"));
if(m.version!=="1.6.3"||sourceManifest.version!==m.version||m.id!==sourceManifest.id)throw Error("Wrong baseline");
const art=await buildFruitArt();
const folder="packs/power-vegetables-164",link=new Map();
const touched=[], stats={packs:0,records:0,vegetables:0,fruitResults:0,art};
const scope="ocean-sovereigns-d20";
const relevant=v=>v.type==="devilFruit"||v.flags?.[scope]?.fruitDesign||v.flags?.[scope]?.fruitRelic||/Power Fruit|Devil Fruit|Fruit-Bound|Beastform|Elementform|\b(?:Paramecia|Zoan|Logia)\b/.test(JSON.stringify(v));
await mkdir(join(root,folder));
for(const p of [...m.packs].sort((a,b)=>(a.name==="devil-fruits"?-1:b.name==="devil-fruits"?1:0))){
 const from=sourceManifest.packs.find(x=>x.name===p.name);
 const input=new ClassicLevel(join(base,from.path),{keyEncoding:"utf8",valueEncoding:"json",createIfMissing:false});
 let rows;
 try{await input.open();rows=await input.iterator().all();}finally{await input.close();}
 if(!rows.length)throw Error("No records in "+p.name);
 let changes=0;const baked=[];
 for(const [key,old] of rows){
  let d=relevant(old)?normalizeFruitDocument(old):old;
  const f=d.flags?.[scope]?.fruitDesign;
  if(p.name==="devil-fruits"&&key.startsWith("!items!")&&f){
   const source=fruits.find(x=>x.n===f.index);
   if(!source)throw Error("No source for "+f.index);
   const crop=cropProfile(source), prev=old.flags[scope].fruitDesign;
   d.name=crop.name;d.img=fruitImage(source);d.system.name=crop.name;d.system.type=canonicalFruitFamily(d.system.type);
   if(typeof d.system.description==="string")d.system.description=d.system.description.replace(powerVegetableText(prev.look),crop.look);
   d.flags[scope].fruitDesign.look=crop.look;d.flags[scope].fruitDesign.family=d.system.type;
   link.set("Compendium."+scope+".devil-fruits.Item."+d._id,{name:d.name,img:d.img,type:d.system.type});stats.vegetables++;
  }else if(p.name==="devil-fruits"&&d.type==="devilFruit"){
   const family=canonicalFruitFamily(d.system?.type);
   if(family){const i=FRUIT_FAMILIES.indexOf(family);d.system.type=family;d.system.name=d.name;d.img="systems/"+scope+"/assets/fruit-art/crop-template-"+i+".svg";link.set("Compendium."+scope+".devil-fruits.Item."+d._id,{name:d.name,img:d.img,type:family});}
  }
  if(p.name==="rolltables"&&link.has(d.documentUuid)){
   const l=link.get(d.documentUuid);d={...d,name:l.name,img:l.img};stats.fruitResults++;
  }
  if(old._id!==d._id||old.documentUuid!==d.documentUuid)throw Error("Immutable document reference changed");
  if(JSON.stringify(old)!==JSON.stringify(d))changes++;
  baked.push([key,d]);
 }
 if(changes){
  const dst=join(root,folder,p.name),db=new ClassicLevel(dst,{keyEncoding:"utf8",valueEncoding:"json",errorIfExists:true});
  try{await db.open();await db.batch(baked.map(([key,value])=>({type:"put",key,value})));await db.compactRange("\u0000","\uffff");const verify=await db.keys().all();if(verify.length!==rows.length||verify.some((key,i)=>key!==rows[i][0]))throw Error("Changed ids in "+p.name);}finally{await db.close();}
  for(const log of ["LOCK","LOG","LOG.old"])await unlink(join(dst,log)).catch(e=>{if(e.code!=="ENOENT")throw e;});
  p.path=folder+"/"+p.name;touched.push(p.name);stats.packs++;stats.records+=changes;
 }
 p.label=powerVegetableText(p.label);
 if(p.name==="devil-fruits")p.banner="systems/"+scope+"/assets/fruit-art/vegetable-market.svg";
}
if(stats.vegetables!==98||stats.fruitResults!==98||!touched.includes("rolltables"))throw Error("Power Vegetable counts failed: "+JSON.stringify(stats));
m.version="1.6.4";
await writeFile(join(root,"system.json"),JSON.stringify(m,null,2)+"\n");
const catalogPath=join(root,"compendium-catalog.mjs");
let catalog=await readFile(catalogPath,"utf8");
const manifestPaths=Object.fromEntries(m.packs.map(p=>[p.name,p.path]));
catalog=catalog.replace(/^const PACK_PATHS=.*;$/m,"const PACK_PATHS="+JSON.stringify(manifestPaths)+";");
await writeFile(catalogPath,catalog);
await writeFile(join(root,"vegetable-audit.json"),JSON.stringify({...stats,touched},null,2)+"\n");
console.log(JSON.stringify({...stats,touched}));
