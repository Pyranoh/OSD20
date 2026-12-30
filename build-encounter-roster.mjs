
import {createRequire} from "node:module";
import {join,resolve} from "node:path";
import {mkdir,readFile,rm,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {ENCOUNTER_MAX_LEVEL,buildRosterNpc,rosterEntries,factionProfiles,npcRoles,profileForNpc} from "./faction-npcs.mjs";
import {packDocuments} from "./compendium-catalog.mjs";
import {encounterNpcProfile} from "./encounter-engine.mjs";
import {simulateEncounter} from "./encounter-sim.mjs";

const [host,output,reportPath]=process.argv.slice(2);
if(!host||!output||!reportPath)throw Error("Usage: node build-encounter-roster.mjs <Foundry app directory> <new compendium directory> <report.json>");
const {ClassicLevel}=createRequire(import.meta.url)(join(resolve(host),"node_modules","classic-level"));
const manifest=JSON.parse(await readFile(new URL("system.json",import.meta.url),"utf8"));
assert.equal(manifest.id,"ocean-sovereigns-d20");
const scope=manifest.id,version=manifest.version;
const index=[...rosterEntries()];
assert.equal(index.length,Object.keys(factionProfiles).length*Object.keys(npcRoles).length*ENCOUNTER_MAX_LEVEL);
assert.equal(new Set(index.map(r=>r.key)).size,index.length);
const path=resolve(output);
await mkdir(path);
const db=new ClassicLevel(path,{keyEncoding:"utf8",valueEncoding:"json",errorIfExists:true});
const testsPerProfile=200;
const report={levels:[1,ENCOUNTER_MAX_LEVEL],factions:Object.keys(factionProfiles).length,rolesPerFaction:Object.keys(npcRoles).length,
 profiles:0,fights:0,rolledAttacks:0,unresolvedTrials:0,groups:{},
 baseline:"One level-matched Watch Guard using its authentic NPC-derived combat profile as a fixed benchmark; a deterministic integration test, not a balance rating.",
 simulated:"Attack and defense dice, weapon formulas, criticals, initiative and HP/DR. No positioning, terrain, abilities or reload timing."};
const benchmarks=new Map(Array.from({length:ENCOUNTER_MAX_LEVEL},(_,i)=>[i+1,encounterNpcProfile(buildRosterNpc("marines","guard",i+1))]));
const folderId=(i,j=0)=>"OSDROSTER"+String(i).padStart(3,"0")+String(j).padStart(4,"0");
try{
 await db.open();
 const actors=db.sublevel("actors",{valueEncoding:"json"}),items=db.sublevel("actors.items",{valueEncoding:"json"}),folders=db.sublevel("folders",{valueEncoding:"json"});
 const ids=new Set(), roleFolders=new Map();
 let i=0;
 for(const [faction,data] of Object.entries(factionProfiles)){
  i++;
  const top=folderId(i);
  const makeFolder=(name,id,folder=null,sort=0)=>({_id:id,name,type:"Actor",folder,sort,sorting:"m",color:null,flags:{},description:""});
  await folders.put(top,makeFolder(data.label,top,null,i*1000));
  let j=0;
  for(const [role,preset] of Object.entries(npcRoles)){
   const id=folderId(i,++j);
   await folders.put(id,makeFolder(data.roles[role].title+" / "+preset.label,id,top,j*1000));
   roleFolders.set(faction+":"+role,id);
  }
  report.groups[faction]={profiles:0,fights:0,unresolvedTrials:0};
 }
 let batch=db.batch(), batchCount=0;
 for(const e of index){
  const original=buildRosterNpc(e.faction,e.role,e.level);
  const [npc]=packDocuments("faction-npcs",[[e.key,original]],version);
  const profile=encounterNpcProfile(npc), identity=profileForNpc(npc);
  assert.equal(identity.faction,e.faction);
  assert.equal(identity.role,e.role);
  assert.equal(profile.level,e.level);
  assert.equal(npc.flags[scope].factionNpc.faction,e.faction);
  assert(npc.system.hp>0 && npc.system.hpMax===npc.system.hp && profile.modes.length>=2,e.key);
  assert(npc.items.filter(x=>x.type==="weapon").every(x=>(x.system.reqStr??0)<=npc.system.attributes.str.value),e.key);
  assert(!ids.has(npc._id),e.key);ids.add(npc._id);
  if(e.faction==="wild-waters"&&e.level===1){
   const relative=npc.img.replace("systems/"+scope+"/","");
   await readFile(new URL(relative,import.meta.url));
   assert.equal(npc.prototypeToken.texture.src,npc.img);
  }
  const sim=simulateEncounter({party:[benchmarks.get(e.level)],enemies:[{profile}],trials:testsPerProfile,maxRounds:24,seed:"roster-validation:"+e.key});
  assert.equal(sim.partyWins+sim.partyWipes+sim.capped,testsPerProfile,e.key);
  assert(sim.attackRolls>=testsPerProfile,e.key);
  report.profiles++;report.fights+=sim.trials;report.rolledAttacks+=sim.attackRolls;report.unresolvedTrials+=sim.capped;
  const g=report.groups[e.faction];g.profiles++;g.fights+=sim.trials;g.unresolvedTrials+=sim.capped;
  const embedded=npc.items;
  assert.equal(new Set(embedded.map(x=>x._id)).size,embedded.length);
  const folder=roleFolders.get(e.faction+":"+e.role);
  assert(folder);
  batch.put(npc._id,{...npc,items:embedded.map(x=>x._id),folder,sort:e.level*1000},{sublevel:actors});
  for(const item of embedded)batch.put(npc._id+"."+item._id,item,{sublevel:items});
  if(++batchCount===40){await batch.write();batch=db.batch();batchCount=0;}
 }
 if(batchCount)await batch.write();
 assert.equal((await actors.keys().all()).length,index.length);
 report.embeddedItems=(await items.keys().all()).length;
 report.folders=(await folders.keys().all()).length;
 assert.equal(report.folders,report.factions*(report.rolesPerFaction+1));
 await db.compactRange("\u0000","\uffff");
}finally{await db.close();}
for(const file of ["LOCK","LOG","LOG.old"])await rm(join(path,file),{force:true});
await writeFile(reportPath,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report));
