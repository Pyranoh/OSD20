import {displayTerm} from "./terminology.mjs";
import {ENC_DIFFICULTIES} from "./encounter-engine.mjs";
import {recommendSimulatedEncounter,simulateEditedRoster,EDITABLE_ROSTER_CAP} from "./encounter-sim.mjs";
import {factionProfiles,npcRoles,buildFactionNpc,buildRosterNpc,ENCOUNTER_MAX_LEVEL} from "./faction-npcs.mjs";
import {partySnapshot,normalizeManual} from "./encounter-party.mjs";

const fields=[
  ["name","Name","text",null,null],["level","Level","number",1,99],["hp","Current HP","number",0,9999],
  ["maxHp","Max HP","number",1,9999],["dr","DR","number",0,99],["attack","Attack Bonus","number",-50,100],
  ["defense","Defense Bonus","number",-50,100],["initiative","Initiative Bonus","number",-50,100],["damage","Mean Damage per Hit","number",0.5,999,"0.5"],["attacks","Full-Attack Swings","number",1,4]
];
const damageTypes=["physical","corrosive","cold","electric","energy","heat","sonic"];
const asLabel=s=>String(s??"").replace(/-/g," ").replace(/\b[a-z]/g,m=>m.toUpperCase());
const clone=v=>JSON.parse(JSON.stringify(v));
const fallbackManual=i=>({name:"Guest PC "+(i+1),level:1,hp:6,maxHp:6,dr:1,attack:3,defense:3,initiative:0,damage:2.5,attacks:1,damageType:"physical"});
const metric=(x,suffix="")=>x==null?"—":Number.isFinite(+x)?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(+x)+suffix:"—";
const labelDiff=x=>ENC_DIFFICULTIES.find(d=>d.id===x)?.label??asLabel(x);
const imagesAreLocal=src=>typeof src==="string"&&src.startsWith("systems/ocean-sovereigns-d20/");
const cleanName=s=>String(s??"").trim().slice(0,120);

export function layoutEncounter(result){
 const m=result.metrics??{};
 const values=[
  ["Enemy Levels Searched",result.levelRange?(result.levelRange.min===result.levelRange.max?String(result.levelRange.min):result.levelRange.min+" to "+result.levelRange.max):null],
  ["NPC Profiles Screened",result.screenedProfiles!=null?metric(result.screenedProfiles):null],
  ["Lineups Dice-Tested",result.testedRosters!=null?metric(result.testedRosters):null],
  ["Crew / Enemies",m.partySize!=null?metric(m.partySize)+" / "+metric(m.enemySize):null],
  ["Crew HP / Enemy HP",m.partyHp!=null?metric(m.partyHp)+" / "+metric(m.enemyHp):null],
  ["Crew / Enemy Expected Damage per Round",m.partyDpr!=null?metric(m.partyDpr)+" / "+metric(m.enemyDpr):null],
  ["Rounds Until Enemies Fall (Simple Estimate)",metric(m.enemyRoundsToDefeat)],
  ["Rounds Until Crew Falls (Simple Estimate)",metric(m.partyRoundsToDefeat)],
  ["Highest One-Enemy Knockout Chance",metric(m.peakEnemyBurst==null?null:m.peakEnemyBurst*100,"%")],
  ["Opening Focus Damage / Target HP",metric(m.oneRoundFocus==null?null:m.oneRoundFocus*100,"%")]
 ].filter(([,v])=>v!==null);
 const sim=result.simulation;
 const simulation=sim?{trials:sim.trials,tested:result.testedRosters,median:metric(sim.medianRounds),wins:metric(sim.partyWinRate*100,"%"),wipe:metric(sim.partyWipeRate*100,"%"),
   knockouts:metric(sim.anyPcKnockoutRate*100,"%"),unresolved:metric(sim.cappedRate*100,"%"),warnings:sim.warnings}:null;
 return {manual:!!result.manual,enemyCount:result.enemies.length,canAdd:result.enemies.length<EDITABLE_ROSTER_CAP,canRemove:result.enemies.length>1,requested:labelDiff(result.selectedDifficulty),estimated:labelDiff(result.estimatedDifficulty),simulation,metrics:values.map(([label,value])=>({label,value})),
   warnings:result.warnings??[],enemies:result.enemies.map((e,i)=>{
    const source=e.source;
    return {index:i,i:i+1,name:source.name,role:npcRoles[e.role]?.label??asLabel(e.role),level:e.level??source.system?.level,
     hp:source.system?.hp,dr:source.system?.dr,img:imagesAreLocal(source.img)?source.img:null,
     attack:metric(e.profile?.attack),defense:metric(e.profile?.defense)};
   })};
}

/** GM-only planner. No mutations until the explicit Create action. */
export function registerEncounters({weaponAttack,weaponDamageBonus}={}){
 const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
 const canCreate=()=>Boolean(game.user?.isGM&&game.user?.can?.("ACTOR_CREATE"));
 class EncounterBuilder extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={tag:"form",classes:["ocean-sovereigns-d20","gl-encounter-app"],position:{width:830,height:770},
   window:{resizable:true},form:{submitOnChange:false,closeOnSubmit:false,handler:async()=>{}},actions:{
    addManual:function(){this.capture();if(this.manual.length>=10)return ui.notifications.warn("Up to ten manual profiles are supported.");this.manual.push(fallbackManual(this.manual.length));return this.changed();},
    removeManual:function(_event,button){this.capture();this.manual.splice(Number(button.dataset.index),1);return this.changed();},
    assigned:function(){this.capture();const ids=new Set(this.selected);for(const user of game.users??[])if(!user.isGM&&user.character?.type==="character")ids.add(user.character.id);this.selected=[...ids];return this.changed();},
    generate:async function(){this.capture();return this.generate(false);},
    reroll:async function(){this.capture();this.data.seed++;return this.generate(true);},
    addEnemy:async function(){this.capture();return this.adjustRoster("add");},
    duplicateEnemy:async function(_event,button){this.capture();return this.adjustRoster("duplicate",Number(button.dataset.index));},
    removeEnemy:async function(_event,button){this.capture();return this.adjustRoster("remove",Number(button.dataset.index));},
    create:async function(){this.capture();return this.createActors();}
   }};
  static PARTS={body:{template:"systems/ocean-sovereigns-d20/templates/encounter.hbs",scrollable:[".gl-encounter-scroll"]}};
  constructor({mode="encounter",name="",level=2,faction="marines"}={}){
   super();
   this.single=mode==="single";
   this.data={name:String(name??""),level:+level||2,faction:Object.hasOwn(factionProfiles,faction)?faction:"marines",role:"guard",roleFocus:"",enemyLevel:"near",addRole:"guard",addLevel:"",difficulty:"standard",maxEnemies:8,rested:false,targeting:"focus",seed:0};
   this.selected=[];this.manual=[];this.result=null;this.signature=null;this.error="";this.busy=false;
  }
  get title(){return this.single?"Ocean Sovereigns D20 · Faction NPC Template":"Ocean Sovereigns D20 · Encounter Builder";}
  get sourceActors(){return [...game.actors].filter(x=>x.type==="character"&&x.isOwner).sort((a,b)=>a.name.localeCompare(b.name));}
  capture(){
   if(!(this.element instanceof HTMLFormElement))return;
   const form=new FormData(this.element);
   for(const k of ["name","faction","role","roleFocus","enemyLevel","level","difficulty","maxEnemies","targeting","addRole","addLevel"]){
    if(form.has(k))this.data[k]=form.get(k);
   }
   if(!this.single){
    this.data.rested=form.has("rested");
    this.selected=form.getAll("pc");
    for(let i=0;i<this.manual.length;i++)for(const key of [...fields.map(f=>f[0]),"damageType"]){
      const field="manual_"+i+"_"+key;if(form.has(field))this.manual[i][key]=form.get(field);
    }
   }
  }
  changed(){this.result=null;this.signature=null;this.error="";return this.render();}
  snapshot(){
   const d=this.data;
   if(!Object.hasOwn(factionProfiles,d.faction))throw Error("Choose a known faction.");
   if(this.single){
     if(!Object.hasOwn(npcRoles,d.role)||!Number.isInteger(+d.level)||+d.level<1||+d.level>ENCOUNTER_MAX_LEVEL)throw Error("Choose a valid role and a level from 1 to "+ENCOUNTER_MAX_LEVEL+".");
     return {name:cleanName(d.name),level:+d.level,role:d.role,faction:d.faction,seed:d.seed};
   }
   if(!ENC_DIFFICULTIES.some(x=>x.id===d.difficulty))throw Error("Choose a difficulty.");
   if(!["focus","random"].includes(d.targeting))throw Error("Choose a simulation targeting option.");
   const cap=Number(d.maxEnemies);
   if(!Number.isInteger(cap)||cap<1||cap>8)throw Error("Maximum generated enemies must be from 1 to 8.");
   const selected=new Set(this.selected);
   const party=this.sourceActors.filter(a=>selected.has(a.id)).map(a=>partySnapshot(a,{rested:d.rested,weaponAttack,weaponDamageBonus}));
   const manual=this.manual.map((row,i)=>normalizeManual(row,i,d.rested));
   const all=[...party,...manual],active=all.filter(p=>p.hp>0);
   if(!active.length)throw Error("Select at least one PC with positive HP or enter a manual player profile.");
   if(active.length>12)throw Error("The estimate supports up to 12 active player characters.");
   const warnings=all.flatMap(p=>p.hp<=0?[`${p.name}: excluded at 0 HP.`]:(p.warnings??[]).map(w=>p.name+": "+w));
   return {name:cleanName(d.name),party:active,difficulty:d.difficulty,faction:d.faction,seed:d.seed,roleFocus:d.roleFocus,enemyLevel:d.enemyLevel,maxEnemies:cap,targeting:d.targeting,warnings};
  }
  async generate(){
   if(this.busy||!canCreate())return;
   this.busy=true;this.error="";this.result=null;this.signature=null;
   try{
    const snapshot=this.snapshot();
    if(this.single){
     const source=snapshot.name||snapshot.seed?buildFactionNpc(snapshot):buildRosterNpc(snapshot.faction,snapshot.role,snapshot.level);
     this.result={enemies:[{source,role:snapshot.role,level:snapshot.level}],warnings:[],metrics:{}};
    }else{
     this.result=await recommendSimulatedEncounter({...snapshot,trials:600,candidateCount:22,trace:false});
     this.result={...this.result,warnings:[...snapshot.warnings,...this.result.warnings??[]]};
    }
    this.signature=JSON.stringify(snapshot);
   }catch(error){this.error=String(error?.message??"No suitable roster was found.");}
   finally{this.busy=false;}
   return this.render();
  }
  async adjustRoster(action,index){
   if(this.single||this.busy||!canCreate()||!this.result?.enemies?.length)return;
   this.busy=true;this.error="";
   try{
    const snapshot=this.snapshot();
    if(JSON.stringify(snapshot)!==this.signature)throw Error("The party or setup changed. Generate a fresh preview first.");
    const roster=this.result.enemies.map(({role,level})=>({role,level}));
    if(action==="add"){
     roster.push({role:this.data.addRole,level:Number(this.data.addLevel||roster[0].level)});
    }else{
     if(!Number.isInteger(index)||!roster[index])throw Error("Select an opponent in the preview.");
     if(action==="duplicate")roster.splice(index+1,0,{...roster[index]});
     else if(action==="remove")roster.splice(index,1);
     else throw Error("Unknown roster adjustment.");
    }
    const result=simulateEditedRoster({...snapshot,roster,trials:600});
    this.result={...result,warnings:[...snapshot.warnings,...result.warnings]};
   }catch(error){this.error=String(error?.message??"Could not recalculate the edited lineup.");}
   finally{this.busy=false;}
   return this.render();
  }
  async createActors(){
   if(this.busy||!canCreate()||!this.result?.enemies?.length)return;
   this.busy=true;this.error="";
   try{
    const snapshot=this.snapshot();
    if(JSON.stringify(snapshot)!==this.signature)throw Error("The party or settings changed. Generate a fresh preview first.");
    const docs=this.result.enemies.map(e=>clone(e.source));
    const Actor=CONFIG.Actor.documentClass;
    for(const source of docs)new Actor(source,{strict:true}).validate({strict:true});
    let folder;
    if(!this.single){
     const title=snapshot.name||"Encounter · "+displayTerm(factionProfiles[snapshot.faction].label);
     const existing=new Set([...game.folders].filter(x=>x.type==="Actor").map(x=>x.name));
     let unique=title,index=2;
     while(existing.has(unique))unique=title+" ("+index++ +")";
     folder=await CONFIG.Folder.documentClass.create({name:unique,type:"Actor",sorting:"a"});
     if(!folder?.id)throw Error("Foundry did not create an Actor folder.");
    }
    const made=await Actor.createDocuments(docs.map(source=>folder?{...source,folder:folder.id}:source));
    if(made.length!==docs.length)throw Error("Not all NPCs were created. Check the Actors Directory before retrying.");
    await this.close();
    if(this.single)made[0]?.sheet?.render({force:true});
    ui.notifications.info(this.single?`Created: ${made[0].name}.`:`Created ${made.length} NPCs in ${folder.name}. No tokens or combat were started.`);
   }catch(error){this.error=String(error?.message??"Could not create the NPCs.");this.result=null;await this.render();}
   finally{this.busy=false;}
  }
  async _prepareContext(o){
   const context=await super._prepareContext(o),d=this.data;
   const selected=new Set(this.selected);
   const pcs=this.single?[]:this.sourceActors.map(a=>{
     const x=partySnapshot(a,{rested:d.rested,weaponAttack,weaponDamageBonus});
     return {id:a.id,name:a.name,level:x.level,hp:x.hp,maxHp:x.maxHp,dr:x.dr,attack:x.attack,defense:x.defense,checked:selected.has(a.id)};
   });
   const options=(object,k)=>Object.entries(object).map(([id,x])=>({id,label:displayTerm(x.label)??x,selected:id===k}));
   const manual=this.manual.map((row,i)=>({i,ordinal:i+1,fields:fields.map(([key,label,type,min,max,step])=>({key,label,type,min,max,step,name:"manual_"+i+"_"+key,value:row[key],numeric:type==="number"})),
    damages:damageTypes.map(k=>({id:k,label:asLabel(k),selected:row.damageType===k}))}));
   return {...context,single:this.single,data:d,pcs,manual,errors:this.error?[this.error]:[],
    factions:options(factionProfiles,d.faction),roles:options(npcRoles,d.role),addRoles:options(npcRoles,d.addRole),addLevel:d.addLevel||this.result?.enemies?.[0]?.level||1,maxEditedEnemies:EDITABLE_ROSTER_CAP,roleFilters:options({"":"Any role",...npcRoles},d.roleFocus),maxNpcLevel:ENCOUNTER_MAX_LEVEL,enemyLevels:[["near","Near crew level"],["any","Any level (1 to "+ENCOUNTER_MAX_LEVEL+")"],...Array.from({length:ENCOUNTER_MAX_LEVEL},(_,i)=>[String(i+1),"Exactly level "+(i+1)])].map(([id,label])=>({id,label,selected:id===d.enemyLevel})),targetModes:options({focus:"Focus vulnerable targets",random:"Random target selection"},d.targeting),
    difficulties:ENC_DIFFICULTIES.map(x=>({...x,selected:x.id===d.difficulty})),
    result:this.result?layoutEncounter(this.result):null};
  }
  _onRender(context,options){
   super._onRender(context,options);
   const body=this.element.querySelector(".gl-encounter-inputs");
   const disable=()=>{const b=this.element.querySelector('[data-action="create"]');if(b)b.disabled=true;const result=this.element.querySelector(".gl-encounter-review");if(result)result.hidden=true;};
   body?.addEventListener("input",disable);
   body?.addEventListener("change",disable);
  }
 }
 game.OP.encounter=async (options={})=>{
   if(!canCreate()){ui.notifications.warn("Only the GM can build an encounter or create faction NPCs.");return null;}
   const app=new EncounterBuilder(options);await app.render({force:true});return app;
 };
 Hooks.on("renderActorDirectory",(app,html)=>{
   const root=html instanceof HTMLElement?html:html?.[0]??app?.element;
   if(!canCreate()||!root?.querySelector||root.querySelector("[data-op-encounter]"))return;
   const b=document.createElement("button");b.type="button";b.dataset.opEncounter="1";b.className="gl-encounter-entry";b.textContent="Build Encounter";
   b.addEventListener("click",()=>game.OP.encounter().catch(e=>{console.error(e);ui.notifications.error("Could not open Encounter Builder.");}));
   const bar=root.querySelector("[data-gl-generators]")??root.querySelector(".directory-header, .sidebar-tab-header")??root;
   bar.append(b);
 });
}
