import {createRequire} from "node:module";
import {createHash} from "node:crypto";
import {join,resolve} from "node:path";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {expansionPacks,encounterEntries,buildLegendEncounter} from "./bestiary.mjs";
import {bestiaryPortrait} from "./bestiary-art.mjs";
import {renderCover} from "./artwork-covers.mjs";
import {encounterNpcProfile} from "./encounter-engine.mjs";
import {simulateEncounter} from "./encounter-sim.mjs";
const [app]=process.argv.slice(2);
if(!app)throw Error("Pass the local Foundry app path; this builder only creates new pack directories.");
const root=import.meta.dirname;
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(app),"node_modules","classic-level"));
const uid=key=>createHash("sha256").update("ocean-sovereigns-d20-bestiary:"+key).digest("hex").slice(0,16);
const stats={coreVersion:"14.371",systemId:"ocean-sovereigns-d20",systemVersion:"1.6.0"};
const common={folder:null,sort:0,ownership:{default:0},_stats:stats};
const actorId=(p,e)=>uid(p.name+":"+e.id);
const actorPack=e=>expansionPacks.find(p=>p.entries.includes(e));
const dir="packs/bestiary";
await mkdir(join(root,dir)); // refuse to overwrite any existing pack
await mkdir(join(root,"assets","bestiary"));
for(const e of encounterEntries)await writeFile(join(root,"assets","bestiary",e.id+".svg"),bestiaryPortrait(e));
const tables=[
 {name:"Wildlife by Tide",rows:encounterEntries.filter(e=>e.kind==="creature"&&e.group!=="Leviathan King")},
 {name:"Leviathan King Sightings",rows:encounterEntries.filter(e=>e.group==="Leviathan King")},
 {name:"Sea Legends at Large",rows:encounterEntries.filter(e=>e.kind==="legend")}
];
const packs=[...expansionPacks,{name:"bestiary-tables",label:"Bestiary and Legend Tables",type:"RollTable"}];
for(const p of packs){
 const db=new ClassicLevel(join(root,dir,p.name),{keyEncoding:"utf8",valueEncoding:"json",errorIfExists:true});
 try{
  await db.open();
  const actor=p.type==="Actor", ns=actor?"actors":"tables", field=actor?"items":"results", top=db.sublevel(ns,{valueEncoding:"json"}), children=db.sublevel(ns+"."+field,{valueEncoding:"json"});
  const batch=db.batch();
  const rows=actor?p.entries.map(e=>({...buildLegendEncounter(e),_id:actorId(p,e)})):tables.map(t=>({_id:uid(t.name),name:t.name,img:t.rows[0].img,formula:"1d"+t.rows.length,replacement:true,displayRoll:true,
   description:"Original campaign seed table. Import the linked Actor and read its habitat, threat band and counterplay before adding it to a scene.",
   results:t.rows.map((e,i)=>({type:"document",name:e.name,description:e.place+" • Threat band "+e.tier+"/5",documentUuid:"Compendium.ocean-sovereigns-d20."+actorPack(e).name+".Actor."+actorId(actorPack(e),e),img:e.img,range:[i+1,i+1],weight:1,drawn:false}))}));
  for(const row of rows){
   const nested=row[field].map((c,i)=>({...c,...(actor?{...common,effects:[]}:{}),_id:uid(row._id+":"+i)}));
   batch.put(row._id,{...common,...row,[field]:nested.map(c=>c._id)}, {sublevel:top});
   for(const c of nested)batch.put(row._id+"."+c._id,c,{sublevel:children});
  }
  await batch.write();
  if((await top.keys().all()).length!==rows.length)throw Error("Pack count mismatch");
  console.log(p.name,rows.length,(await children.keys().all()).length);
 } finally{await db.close();}
 const banner="assets/bestiary/"+p.name+"-banner.svg";
 await writeFile(join(root,banner),renderCover(p.label,p.name));
}
const manifest=JSON.parse(await readFile(join(root,"system.json"),"utf8"));
if(manifest.version!=="1.5.0")throw Error("Requires OSD20 1.5.0 as a base");
manifest.version="1.6.0";
for(const p of packs)manifest.packs.push({name:p.name,label:p.label,type:p.type,path:dir+"/"+p.name,system:"ocean-sovereigns-d20",banner:"systems/ocean-sovereigns-d20/assets/bestiary/"+p.name+"-banner.svg",ownership:{PLAYER:"OBSERVER",TRUSTED:"OBSERVER",ASSISTANT:"OWNER"}});
manifest.packFolders.push({name:"Bestiary and Sea Legends",sorting:"a",packs:packs.map(p=>p.name)});
await writeFile(join(root,"system.json"),JSON.stringify(manifest,null,2)+"\n");
const benchmark=[];
for(const e of encounterEntries){
 const actor=buildLegendEncounter(e), enemy=encounterNpcProfile(actor), lvl=actor.system.level;
 const party=Array.from({length:4},(_,i)=>({name:"Baseline PC "+(i+1),level:lvl,hp:6+lvl*4,maxHp:6+lvl*4,attack:lvl+2,defense:lvl+2,dr:Math.floor(lvl/4),initiative:2,damageFormula:lvl>=10?"1d10+3":"1d8+2",damage:lvl>=10?8.5:6.5,attacks:lvl>=12?3:lvl>=6?2:1,damageType:"physical"}));
 const result=simulateEncounter({party,enemies:[enemy],trials:200,seed:e.id,maxRounds:20});
 benchmark.push({name:e.name,tier:e.tier,hp:enemy.hp,partyWin:result.partyWinRate,anyPcDown:result.anyPcKnockoutRate,medianRounds:result.medianRounds,capped:result.cappedRate});
}
await writeFile(join(root,"bestiary-benchmark.json"),JSON.stringify(benchmark,null,2)+"\n");
