import {attachDeckLayout} from "./deck-layout.mjs";
const ID="ocean-sovereigns-d20";
export const DECK_TITLE="Ocean Sovereigns | Crew Deck";
export const DECK_ART="systems/ocean-sovereigns-d20/assets/osd20-cover.webp";
const BADGE=DECK_ART;
const FALLBACK="icons/svg/mystery-man.svg";
const DECK="crewDeck", VESSEL="crewDeckVessel", COUNT=5;
const actorPattern=/^Actor\.([a-zA-Z0-9]{16})$/;
const tokenPattern=/^Scene\.([a-zA-Z0-9]{16})\.Token\.([a-zA-Z0-9]{16})$/;
const slotKey=scene=>"crewDeck"+scene.id;
const gmSlotKey=index=>"crewDeckPlacement"+index;
const berthIndex=index=>Number.isInteger(index)&&index>=0&&index<COUNT;
const crewKind=actor=>actor?.type==="character"||actor?.type==="npc";
const vesselKind=actor=>actor?.type==="ship";
const gmPlacement=(scene,index)=>scene.getFlag(ID,gmSlotKey(index));
let root=null, sceneId=null, collapsed=false;
let detachDeckLayout=()=>{};
let initializing=null, refreshing=false;
const users=()=>[...game.users].filter(u=>!u.isGM);
const deckScene=()=>[...game.scenes].find(s=>s.getFlag(ID,DECK)?.version===1);
const same=scene=>globalThis.canvas?.scene?.id===scene.id&&scene.getFlag(ID,DECK)?.version===1;
const canViewScene=scene=>!!(scene&&(game.user.isGM||scene.active||scene.testUserPermission?.(game.user,"OBSERVER")));
const error=e=>ui.notifications.error(e?.message??String(e));
const canCreate=()=>CONFIG.Actor.documentClass.canUserCreate(game.user);

export function normalizeRoster(value, players){
 const valid=new Set(players.map(u=>u.id));
 const used=new Set();
 return Array.from({length:COUNT},(_,i)=>{
  const id=Array.isArray(value)?value[i]:null;
  if(!valid.has(id)||used.has(id))return null;
  used.add(id);
  return id;
 });
}

export function parseCrewDrop(raw){
 if(!raw||typeof raw!=="object")return null;
 const uuid=typeof raw.uuid==="string"?raw.uuid:"";
 if(raw.type==="Actor"&&actorPattern.test(uuid))return uuid;
 if(raw.type==="Token"&&tokenPattern.test(uuid))return uuid;
 if(raw.type==="Actor"&&tokenPattern.test(uuid))return uuid;
 if(raw.type==="Actor"&&/\.Actor\.[a-zA-Z0-9]{16}$/.test(uuid)){
  const token=uuid.replace(/\.Actor\.[a-zA-Z0-9]{16}$/,"");
  if(tokenPattern.test(token))return token;
 }
 return null;
}

function resolveCrewRef(uuid,{actors,scenes},accept=crewKind){
 if(typeof uuid!=="string")return null;
 const actorMatch=actorPattern.exec(uuid);
 if(actorMatch){
  const actor=actors.get(actorMatch[1]);
  return accept(actor)&&!actor.pack?{actor,token:null}:null;
 }
 const tokenMatch=tokenPattern.exec(uuid);
 if(!tokenMatch)return null;
 const token=scenes.get(tokenMatch[1])?.tokens.get(tokenMatch[2]), actor=token?.actor;
 return accept(actor)&&!actor.pack?{actor,token}:null;
}

/** Never render a reference's name or image outside its native read permission. */
export function crewPortrait(uuid, wearer, viewer, world,accept=crewKind){
 const info=resolveCrewRef(uuid,world,accept);
 if(!info||(!wearer?.isGM&&(!wearer||info.actor.type!=="character"||!info.actor.testUserPermission(wearer,"OWNER"))))return null;
 const observer=info.actor.testUserPermission(viewer,"OBSERVER");
 if(!observer)return null;
 const tokenVisible=!info.token || viewer.isGM || (!wearer.isGM&&wearer.id===viewer.id) ||
  (!info.token.hidden&&(info.token.parent?.active||info.token.parent?.testUserPermission?.(viewer,"OBSERVER")));
 const options=[tokenVisible&&info.token?.texture?.src,info.actor.prototypeToken?.texture?.src,info.actor.img];
 const src=options.map(localPortrait).find(x=>x!==FALLBACK)??FALLBACK;
 return {actor:info.actor,name:info.actor.name,src};
}

/** A vessel uses the same visibility rules as any GM placement. */
export function vesselPortrait(uuid,viewer,world){
 return crewPortrait(uuid,{isGM:true},viewer,world,vesselKind);
}

export function localPortrait(src){
 if(typeof src!=="string"||!src.trim()||/^[a-z][a-z0-9+.-]*:|^\/\/|\\/i.test(src)||src.includes(".."))return FALLBACK;
 return src;
}

function roster(scene){
 return normalizeRoster(scene.getFlag(ID,DECK)?.roster,users());
}

function editableBerth(scene,index,user=game.user){
 return berthIndex(index)&&(user.isGM||(!gmPlacement(scene,index)&&roster(scene)[index]===user.id));
}

async function selectCharacter(scene,index,uuid){
 if(!same(scene)||!canvas?.ready||!berthIndex(index))throw Error("Open the Crew Deck scene before assigning a character.");
 if(!editableBerth(scene,index))throw Error("This berth is assigned to another player or locked by the GM.");
 const ref=resolveCrewRef(uuid,game);
 if(game.user.isGM){
  if(!ref||!ref.actor.testUserPermission(game.user,"OBSERVER"))
   throw Error("Drag a world character or NPC from Actors.");
  if(!scene.canUserModify(game.user,"update"))throw Error("Foundry does not permit editing this scene.");
  await scene.setFlag(ID,gmSlotKey(index),uuid);
  return;
 }
 const user=game.user;
 if(!ref||ref.actor.type!=="character"||!ref.actor.isOwner||!ref.actor.testUserPermission(user,"OWNER"))
  throw Error("Drag one of your owned player characters.");
 // Players update their own record only, no module socket.
 if(!user.canUserModify(user,"update"))throw Error("Foundry does not permit this account to save the berth. Ask the GM.");
 await user.setFlag(ID,slotKey(scene),uuid);
}

async function clearBerth(scene,index){
 if(!same(scene)||!editableBerth(scene,index))return;
 if(game.user.isGM&&gmPlacement(scene,index)){
  if(!scene.canUserModify(game.user,"update"))throw Error("Foundry does not permit editing this scene.");
  await scene.unsetFlag(ID,gmSlotKey(index));
  return;
 }
 const wearer=game.users.get(roster(scene)[index]);
 if(wearer?.canUserModify(game.user,"update"))await wearer.unsetFlag(ID,slotKey(scene));
}

function el(tag,css,txt){
 const node=document.createElement(tag);
 if(css)node.className=css;
 if(txt!==undefined)node.textContent=txt;
 return node;
}
function art(src,alt){
 const im=el("img");
 im.src=src; im.alt=alt; im.draggable=false;
 return im;
}
function action(txt,fn,opts={}){
 const b=el("button",opts.css??"",txt);
 b.type="button";b.disabled=opts.disabled??false;
 if(opts.title)b.title=opts.title;
 b.addEventListener("click",async ev=>{
  ev.stopPropagation();
  try{await fn()}catch(err){error(err)}
 });
 return b;
}

const playerJournal=Object.freeze({
 guild:["setting-journals","v4fHtT8wN3UWdTio"],
 firstVoyage:["setting-journals","B9yCYc0leefV6MNF"]
});
async function openPlayerJournal(key){
 const [packName,id]=playerJournal[key];
 const pack=game.packs.get(ID+"."+packName);
 if(!pack||!pack.visible||!pack.testUserPermission(game.user,"OBSERVER"))
  throw Error("This player journal pack is not available. Ask the GM for access.");
 const journal=await pack.getDocument(id);
 if(!journal||journal.getFlag(ID,"gmOnly")===true)throw Error("This player handout is not available.");
 await journal.sheet.render({force:true});
}

function getDrop(ev){
 try{return parseCrewDrop(JSON.parse(ev.dataTransfer.getData("text/plain")))}catch{return null}
}

function berth(scene,index,userId){
 const player=game.users.get(userId);
 const box=el("article","osd20-berth");
 box.dataset.berth=String(index+1);
 const mine=editableBerth(scene,index);
 const fixed=gmPlacement(scene,index);
 const uuid=fixed||player?.getFlag(ID,slotKey(scene));
 const view=fixed?crewPortrait(uuid,{isGM:true},game.user,game):player?crewPortrait(uuid,player,game.user,game):null;
 box.append(el("small","osd20-berth-number","BERTH "+String(index+1).padStart(2,"0")));
 if(view){
  const picture=art(view.src,"");
  picture.addEventListener("error",()=>{picture.src=FALLBACK},{once:true});
  picture.classList.add("osd20-crew-portrait");
  box.append(picture,action(view.name,()=>view.actor.sheet.render({force:true}),{css:"osd20-crew-name",title:"Open character sheet"}));
 }else{
  const empty=el("span","osd20-crew-empty",uuid?"PRIVATE":"◈");
  empty.setAttribute("aria-label",uuid?"Character not shared":"Empty berth");
  box.append(empty,el("span","osd20-crew-name",uuid?"Character not shared":mine?"Drop character here":player?"Awaiting player":"Unassigned"));
 }
 box.append(el("span","osd20-crew-caption",fixed?"GM placement":player?.name??"Unassigned berth"));
 if(mine){
  box.dataset.editable="true";
  box.addEventListener("dragover",ev=>{ev.preventDefault();ev.dataTransfer.dropEffect="copy";box.classList.add("osd20-crew-over")});
  box.addEventListener("dragleave",()=>box.classList.remove("osd20-crew-over"));
  box.addEventListener("drop",async ev=>{
   ev.preventDefault();ev.stopPropagation();box.classList.remove("osd20-crew-over");
   const value=getDrop(ev);
   if(!value){error(Error("Drag a character from Actors, or use Choose Character."));return;}
   try{await selectCharacter(scene,index,value)}catch(err){error(err)}
  });
  box.append(action("Choose Character",()=>chooseCharacter(scene,index)));
  if(uuid)box.append(action("Clear",()=>clearBerth(scene,index),{css:"osd20-crew-clear"}));
 }
 return box;
}

async function chooseCharacter(scene,index){
 if(!same(scene)||!editableBerth(scene,index))return;
 const user=game.user;
 const dialog=foundry.applications.api.DialogV2;
 const content=el("div");
 const select=el("select");
 select.name="character";
 const option=(value,label)=>{const o=el("option","",label);o.value=value;select.append(o)};
 const controlled=canvas.tokens?.controlled?.[0]?.document;
 const eligible=a=>crewKind(a)&&!a.pack&&(user.isGM?a.testUserPermission(user,"OBSERVER"):a.type==="character"&&a.isOwner&&a.testUserPermission(user,"OWNER"));
 if(eligible(controlled?.actor))
  option(controlled.uuid,controlled.actor.name+" (selected token)");
 for(const a of game.actors)if(eligible(a))
  option(a.uuid,a.name);
 if(!select.options.length)throw Error("No owned player character is available yet. Open the Character Generator first.");
 const label=el("label","",user.isGM?"World character or NPC":"Player character");label.append(select);content.append(label);
 const value=await dialog.wait({window:{title:"Assign character to berth"},content,
  buttons:[{label:"Assign",action:"assign",default:true,callback:(_e,b)=>new FormData(b.form).get("character")},{label:"Cancel",action:"cancel",callback:()=>null}],rejectClose:false});
 if(value&&value!=="cancel")await selectCharacter(scene,index,value);
}

async function selectVessel(scene,uuid){
 if(!same(scene)||!canvas?.ready||!game.user.isGM||!scene.canUserModify(game.user,"update"))
  throw Error("Only the GM can change the Crew Deck vessel.");
 const ref=resolveCrewRef(uuid,game,vesselKind);
 if(!ref||!vesselKind(ref.actor)||!ref.actor.testUserPermission(game.user,"OBSERVER"))
  throw Error("Drag a ship from Actors, or create one with Ship Generator.");
 await scene.setFlag(ID,VESSEL,uuid);
}

async function chooseVessel(scene){
 if(!same(scene)||!game.user.isGM)return;
 const dialog=foundry.applications.api.DialogV2;
 const content=el("div"),select=el("select");
 select.name="vessel";
 const option=(value,label)=>{const o=el("option","",label);o.value=value;select.append(o)};
 const controlled=canvas.tokens?.controlled?.[0]?.document;
 if(vesselKind(controlled?.actor)&&!controlled.actor.pack&&controlled.actor.testUserPermission(game.user,"OBSERVER"))
  option(controlled.uuid,controlled.actor.name+" (selected token)");
 for(const a of game.actors)if(vesselKind(a)&&!a.pack&&a.testUserPermission(game.user,"OBSERVER"))option(a.uuid,a.name);
 if(!select.options.length)throw Error("No ships exist. Use Ship Generator first.");
 const label=el("label","","Crew ship");label.append(select);content.append(label);
 const value=await dialog.wait({window:{title:"Choose the crew vessel"},content,
  buttons:[{label:"Assign",action:"assign",default:true,callback:(_e,b)=>new FormData(b.form).get("vessel")},{label:"Cancel",action:"cancel",callback:()=>null}],rejectClose:false});
 if(value&&value!=="cancel")await selectVessel(scene,value);
}

function vesselSlot(scene){
 const slot=el("article","osd20-vessel-slot");
 slot.dataset.osd20VesselSlot="";
 slot.append(el("small","osd20-vessel-label","CREW VESSEL"));
 const uuid=scene.getFlag(ID,VESSEL), view=vesselPortrait(uuid,game.user,game);
 if(view){
  const picture=art(view.src,"");
  picture.classList.add("osd20-vessel-portrait");
  picture.addEventListener("error",()=>{picture.src=FALLBACK},{once:true});
  slot.append(picture,action(view.name,()=>view.actor.sheet.render({force:true}),{css:"osd20-vessel-name",title:"Open ship sheet"}));
 }else{
  const empty=el("span","osd20-vessel-empty",uuid?"Vessel not shared":game.user.isGM?"Drop a ship":"No vessel assigned");
  slot.append(empty);
 }
 if(!game.user.isGM)return slot;
 slot.dataset.editable="true";
 slot.addEventListener("dragover",ev=>{ev.preventDefault();ev.dataTransfer.dropEffect="copy";slot.classList.add("osd20-crew-over")});
 slot.addEventListener("dragleave",()=>slot.classList.remove("osd20-crew-over"));
 slot.addEventListener("drop",async ev=>{
  ev.preventDefault();ev.stopPropagation();slot.classList.remove("osd20-crew-over");
  const value=getDrop(ev);
  if(!value){error(Error("Drag a ship from Actors, or use Choose Vessel."));return}
  try{await selectVessel(scene,value)}catch(err){error(err)}
 });
 const buttons=el("div","osd20-vessel-actions");
 buttons.append(action("Choose Vessel",()=>chooseVessel(scene)));
 if(uuid)buttons.append(action("Clear",async()=>{
  if(same(scene)&&game.user.isGM&&scene.canUserModify(game.user,"update"))await scene.unsetFlag(ID,VESSEL);
 }));
 slot.append(buttons);
 return slot;
}

const eligibleBerthActor=(actor,viewer)=>crewKind(actor)&&!actor.pack&&!vesselKind(actor)&&actor.testUserPermission(viewer,"OBSERVER");

/** Compute the exact Scene flag changes, leaving player-owned selections untouched. */
export function berthConfigurationChanges(before,after,players,validRef){
 const changes={};
 if(after.players){
  const validIds=new Set(players.map(u=>u.id));
  const selected=after.players.filter(Boolean);
  if(selected.some(id=>!validIds.has(id)))throw Error("A player account is no longer available.");
  if(new Set(selected).size!==selected.length)throw Error("Assign each player to only one berth.");
  const next=normalizeRoster(after.players,players);
  if(next.some((id,i)=>id!==before.players[i]))changes["flags."+ID+"."+DECK+".roster"]=next;
 }
 for(let i=0;i<COUNT;i++){
  const uuid=after.placements[i]||null;
  if(uuid===before.placements[i])continue;
  if(uuid&&!validRef(uuid))throw Error("The character in Berth "+(i+1)+" is no longer available.");
  changes["flags."+ID+"."+gmSlotKey(i)]=uuid;
 }
 return changes;
}

async function manageBerths(scene){
 const viewer=game.user;
 if(!viewer.isGM||!same(scene)||!scene.canUserModify(viewer,"update"))return;
 const accounts=users().sort((a,b)=>a.name.localeCompare(b.name));
 const actors=[...game.actors].filter(a=>eligibleBerthActor(a,viewer)).sort((a,b)=>a.name.localeCompare(b.name));
 const before={players:roster(scene),placements:Array.from({length:COUNT},(_,i)=>gmPlacement(scene,i)||null)};
 const content=el("div"), inner=el("div","osd20-berth-manager");
 content.append(inner);
 inner.append(el("p","","Choose a character or NPC for any berth. No player account is required."));
 if(accounts.length)inner.append(el("p","osd20-berth-manager-note","Leave Character / NPC empty if the assigned player should fill their own berth."));
 if(!actors.length&&!before.placements.some(Boolean))inner.append(el("p","osd20-berth-manager-note","No PCs or NPCs yet. Use Character Generator first, then reopen this dialog."));
 const picker=(name,label,options,selected)=>{
  const wrap=el("label","",label), select=el("select");select.name=name;
  for(const [id,title] of options){
   const o=el("option","",title);o.value=id;
   if(id===(selected??""))o.setAttribute("selected","");
   select.append(o);
  }
  wrap.append(select);return wrap;
 };
 for(let i=0;i<COUNT;i++){
  const row=el("fieldset","osd20-berth-manager-row");
  row.append(el("legend","","Berth "+(i+1)));
  const current=before.placements[i];
  const options=[["","No GM placement"],...actors.map(a=>[a.uuid,a.name])];
  if(current&&!options.some(([id])=>id===current)){
   const existing=resolveCrewRef(current,game);
   const name=existing?.actor?.testUserPermission(viewer,"OBSERVER")?existing.actor.name:null;
   options.push([current,name?name+" (current placement)":"Current placement (unavailable)"]);
  }
  row.append(picker("actor"+i,"Character / NPC",options,current));
  if(accounts.length)row.append(picker("player"+i,"Player account (optional)",[["","Unassigned"],...accounts.map(u=>[u.id,u.name])],before.players[i]));
  inner.append(row);
 }
 const configured=await foundry.applications.api.DialogV2.wait({
  classes:["osd20-berth-manager-dialog"],position:{width:670},window:{title:"Manage Crew Berths"},content,
  buttons:[{label:"Save Berths",action:"save",default:true,callback:(_e,b)=>{
   const form=new FormData(b.form);
   return {
    placements:Array.from({length:COUNT},(_,i)=>form.get("actor"+i)),
    players:accounts.length?Array.from({length:COUNT},(_,i)=>form.get("player"+i)):null
   };
  }},{label:"Cancel",action:"cancel",callback:()=>null}],rejectClose:false
 });
 if(!configured||!Array.isArray(configured.placements))return;
 if(!same(scene)||!game.user.isGM||!scene.canUserModify(game.user,"update"))return;
 const updates=berthConfigurationChanges(before,configured,users(),uuid=>{
  const ref=resolveCrewRef(uuid,game);
  return !!ref&&eligibleBerthActor(ref.actor,game.user);
 });
 // Do not overwrite another GM's changes made while this dialog was open.
 for(let i=0;i<COUNT;i++){
  if(Object.hasOwn(updates,"flags."+ID+"."+gmSlotKey(i))&&(gmPlacement(scene,i)||null)!==before.placements[i])
   throw Error("A berth changed while this dialog was open. Reopen Manage Berths.");
 }
 if(Object.hasOwn(updates,"flags."+ID+"."+DECK+".roster")&&roster(scene).some((id,i)=>id!==before.players[i]))
  throw Error("Player assignments changed. Reopen Manage Berths.");
 if(Object.keys(updates).length){await scene.update(updates);ui.notifications.info("Crew berths saved.")}
}

function teardown(){
 detachDeckLayout();detachDeckLayout=()=>{};
 root?.remove();root=null;sceneId=null;collapsed=false;
}

function render(scene,api){
 if(sceneId!==scene.id){teardown();sceneId=scene.id}
 detachDeckLayout();root?.remove();
 root=el("div","osd20-deck-overlay");
 root.dataset.osd20Deck=scene.id;
 root.setAttribute("aria-label","Ocean Sovereigns Crew Deck");
 if(collapsed){
  root.append(action("Open Crew Deck",()=>{collapsed=false;render(scene,api)},{css:"osd20-deck-reopen"}));
  document.body.append(root);detachDeckLayout=attachDeckLayout(root);return;
 }
 const panel=el("section","osd20-deck-panel osd20-tideglass-deck");
 const top=el("header","osd20-deck-top");
 top.append(vesselSlot(scene));
 const identity=el("div","osd20-deck-titling");
 identity.append(el("span","osd20-deck-kicker","STORMGLASS PASSAGE · PLAYER START"),el("h1","","Ocean Sovereigns"),el("p","","Crew Deck"));
 top.append(identity,action("Hide Deck",()=>{collapsed=true;render(scene,api)},{css:"osd20-deck-hide"}));
 panel.append(top);
 const guide=el("ol","osd20-deck-guide");
 const steps=[
  ["Create your character","Open the Character Generator. If you cannot create Actors, ask your GM for a character."],
  ["Board the ship","Open Actors and drag your character into your berth. GMs can fill any berth with a PC or NPC. You can also use Choose Character."],
  ["Choose a course","Explore the Stormglass Passage, then choose a first voyage together."]
 ];
 for(const [title,detail] of steps){const li=el("li");li.append(el("strong","",title),el("span","",detail));guide.append(li)}
 panel.append(guide);
 const controls=el("nav","osd20-deck-controls");
 controls.setAttribute("aria-label","Crew Deck tools");
 const can=canCreate();
 controls.append(action("Character Generator",api.openGenerator,{css:"osd20-deck-primary",disabled:!can,title:can?"Create a player character":"Requires permission to create Actors"}),
  action("World & Geography",()=>openPlayerJournal("guild")),
  action("First Voyage",()=>openPlayerJournal("firstVoyage")),
  action("Ship Generator",api.openVehicleGenerator,{disabled:!can,title:can?"Create a craft":"Requires permission to create Actors"}));
 const tokenDrag=el("button","osd20-deck-drag","Drag selected token");
 tokenDrag.type="button";tokenDrag.draggable=true;
 tokenDrag.title="Select an owned token on this canvas, then drag this handle to its berth.";
 tokenDrag.addEventListener("dragstart",ev=>{
  const token=canvas.tokens?.controlled?.[0]?.document;
  if(!crewKind(token?.actor)||!token.actor.isOwner||(!game.user.isGM&&token.actor.type!=="character")){
   ev.preventDefault();error(Error("Select one owned character token on the canvas first."));return;
  }
  ev.dataTransfer.setData("text/plain",JSON.stringify({type:"Token",uuid:token.uuid}));
  ev.dataTransfer.effectAllowed="copy";
 });
 controls.append(tokenDrag);
 if(game.user.isGM)controls.append(action("Manage Berths",()=>manageBerths(scene),{css:"osd20-deck-manage"}));

 const log=el("section","osd20-deck-log");
 const logHeader=el("header","osd20-deck-log-header");
 logHeader.append(el("small","","CREW ROSTER"),el("h2","","Crew Berths"));
 log.append(logHeader);
 const slots=el("div","osd20-deck-berths");
 slots.setAttribute("role","group");
 slots.setAttribute("aria-label","Five crew berths");
 for(const [i,userId] of roster(scene).entries())slots.append(berth(scene,i,userId));
 log.append(slots);
 panel.append(log,controls,el("p","osd20-deck-note","Portraits and sheets follow Foundry permissions. Ask the GM to grant Observer access if the crew should see your character."));
 root.append(panel);document.body.append(root);detachDeckLayout=attachDeckLayout(root);
}

export async function openCrewDeck(api){
 const existing=deckScene();
 if(existing){
  if(!canViewScene(existing))throw Error("Ask the GM to make the Crew Deck available in Scene Navigation.");
  await existing.view();if(same(existing))render(existing,api);return existing;}
 if(!game.user.isGM)throw Error("Ask the GM to create the Ocean Sovereigns Crew Deck from the Scenes tab.");
 if(initializing)return initializing;
 initializing=(async()=>{
  const roster=normalizeRoster(users().slice(0,COUNT).map(u=>u.id),users());
  const level="osd20DeckBase001";
  const scene=await CONFIG.Scene.documentClass.create({
   name:DECK_TITLE, navigation:true, navName:"Crew Deck", active:false,
   ownership:{default:globalThis.CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OBSERVER??2},
   backgroundColor:"#0b2533", width:1920,height:1080,padding:0,
   initialLevel:level, levels:[{_id:level,name:"Crew Deck",elevation:{bottom:0,top:100},background:{src:DECK_ART}}],
   grid:{type:0,size:100}, tokenVision:false, fog:{mode:0},
   thumb:BADGE,
   flags:{[ID]:{[DECK]:{version:1,roster}}}
  });
  await scene.view();
  if(same(scene))render(scene,api);
  return scene;
 })();
 try{return await initializing}finally{initializing=null}
}

export function registerCrewDeck(api){
 const tryRefresh=()=>{
  if(refreshing)return;
  refreshing=true;
  queueMicrotask(()=>{
   refreshing=false;
   const scene=canvas?.scene;
   if(game.system.id!=="ocean-sovereigns-d20"||!scene||scene.getFlag(ID,DECK)?.version!==1||!canvas.ready){teardown();return}
   render(scene,api);
  });
 };
 Hooks.on("renderSceneDirectory",(_app,html)=>{
  if(game.system.id!=="ocean-sovereigns-d20")return;
  const host=html?.querySelector?html:html?.[0];
  const target=host?.querySelector(".directory-footer, .header-actions, header");
  if(!target||target.querySelector("[data-osd20-deck-launch]"))return;
  if(!game.user.isGM&&!canViewScene(deckScene()))return;
  const button=action(game.user.isGM?"Ocean Sovereigns Crew Deck":"Open Crew Deck",()=>openCrewDeck(api));
  button.dataset.osd20DeckLaunch="";
  target.append(button);
 });
 Hooks.on("canvasReady",tryRefresh);
 Hooks.on("canvasTearDown",teardown);
 Hooks.on("updateScene",scene=>{if(canvas?.scene?.id===scene.id)tryRefresh()});
 Hooks.on("updateUser",()=>{if(sceneId)tryRefresh()});
 for(const hook of ["updateActor","deleteActor","updateToken","deleteToken"])Hooks.on(hook,()=>{if(sceneId)tryRefresh()});
}
