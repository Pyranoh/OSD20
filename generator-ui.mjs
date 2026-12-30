import {displayTerm,raceIdentity,raceLabel} from "./terminology.mjs";
import {ATTR,ALIGN,SIZE,RACE,SKY,PRIMARY,SKILL_LABELS,CLASSES,CAREERS,BIO,KNOWLEDGE,IMPLANTS,sizesFor,skillsFor,budget,baseCap,featCap,levelOf,spentPoints,autoAttributes,autoFavored,featState,deriveCharacter,buildCharacter,validateCharacter,chooseStartingItem,getShopping,quickDraft} from "./creation-rules.mjs";
import {FEATS,DISADVANTAGES,featPrereqIssues,featChoiceSpec} from "./creation-feats.mjs";
import {shipChoices,shipSteps,renderShipStep,buildShip} from "./ship-generator.mjs";
import {bookEquipment} from "./creation-equipment.mjs";

export const modes={character:"Player Character",npc:"Nonplayer Character",ship:"Ship / Vehicle"};
const steps=["Profile","Attributes","Skills","Feats","Equipment","Review"];
const repeated=new Set(["knowledge","favPrimary","favSecondary","disadvantages","implants","npcAbilities","gear"]);
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const map=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v,k)]));
const a=x=>Array.isArray(x)?x:(x?[x]:[]);
const selected=(d,k,v)=>a(d[k]).includes(v);
const input=(d,k,label,{type="text",attrs="",fallback=""}={})=>`<label>${h(label)} <input name="${h(k)}" type="${type}" value="${h(d[k]??fallback)}" ${attrs}></label>`;
const dropdown=(d,k,label,opts,{prompt="Choose one",fallback=""}={})=>`<label>${h(label)} <select name="${h(k)}">${prompt?`<option value="">${h(prompt)}</option>`:""}${Object.entries(opts).map(([id,name])=>`<option value="${h(id)}"${(d[k]??fallback)===id?" selected":""}>${h(displayTerm(name))}</option>`).join("")}</select></label>`;
const check=(d,k,id,label,detail="")=>`<label class="gl-wizard-choice" data-search-text="${h(displayTerm(label+" "+detail))}"><input type="checkbox" name="${h(k)}" value="${h(id)}"${selected(d,k,id)?" checked":""}><span>${h(displayTerm(label))}${detail?`<small>${h(displayTerm(detail))}</small>`:""}</span></label>`;
const button=(action,label)=>`<button type="button" data-action="${action}">${label}</button>`;
const grid=body=>`<div class="entries gl-wizard-grid">${body}</div>`;
const money=x=>new Intl.NumberFormat("en-US").format(x);
const signed=x=>x>=0?"+"+x:String(x);
const chosenFeats=d=>Object.entries(d).filter(([k,v])=>k.startsWith("pickedFeat_")&&v).sort((a,b)=>a[0].localeCompare(b[0],"en",{numeric:true})).map(x=>x[1]);
const normalized=d=>({...d,feats:chosenFeats(d),approved:Object.keys(d).filter(k=>k.startsWith("approve_")&&d[k]==="1").map(k=>k.slice(8)),
  featChoices:Object.fromEntries(Object.entries(d).filter(([k,v])=>k.startsWith("featChoice_")&&v?.length).map(([k,v])=>[k.slice(11),a(v)]))});

const recordId=(doc,collection)=>doc.uuid??(collection?`Compendium.${collection}.Item.${doc.id}`:doc.id);
export async function collectEquipment(){
  const records=[];
  const types=new Set(["weapon","armor","equipment","power","devilFruit"]);
  for(const item of game.items??[])if(types.has(item.type))records.push({id:recordId(item),document:item,packLabel:"World Items"});
  const packs=[...(game.packs??[])].filter(p=>p.documentName==="Item"&&p.visible!==false);
  const loaded=await Promise.allSettled(packs.map(async pack=>{
    const index=await pack.getIndex({fields:["type","img","system.price","system.category","system.melee","system.range","flags.ocean-sovereigns-d20.bookEquipment","flags.ocean-sovereigns-d20.vehicleWeapon"]});
    return [...index].filter(row=>types.has(row.type)).map(row=>({id:`Compendium.${pack.collection}.Item.${row._id}`,packLabel:pack.title??pack.metadata?.label??"Compendium",
      book:Boolean(row.flags?.["ocean-sovereigns-d20"]?.bookEquipment),item:{...row,id:row._id},load:()=>pack.getDocument(row._id)}));
  }));
  for(const result of loaded)if(result.status==="fulfilled")records.push(...result.value);
  const bookIds=new Set(records.map(r=>r.item?.flags?.["ocean-sovereigns-d20"]?.bookEquipment).filter(Boolean));
  records.push(...bookEquipment.filter(row=>!bookIds.has(row.id)));
  const inaccessible=loaded.filter(r=>r.status==="rejected").length;
  return {records,inaccessible};
}
async function resolveSelected(d,records){
 const need=new Set([...a(d.gear),...a(d.npcAbilities)]);
 if(d.shipType)records.forEach((v,i)=>{if(d["shipGear_"+i]==="1")need.add(v.id)});
 return Promise.all(records.map(async record=>{
   if(!record.load||!need.has(record.id))return record;
   try{const document=await record.load();return document?{...record,document}:{...record,missing:true,item:null};}
   catch{return {...record,missing:true,item:null};}
 }));
}
function tablePrices(d,rows,gm){
 return rows.map(row=>{
   if(row.missing||!gm||!/^(0|[1-9]\d*)$/.test(String(d["price_"+row.id]??"")))return row.missing?{id:row.id}:row;
   const src=row.document?.toObject?.()??row.document??row.item??row;
   const price=Number(d["price_"+row.id]);if(!Number.isSafeInteger(price))return row;
   return {...row,document:{...src,system:{...src.system,price}},explicitFree:true};
 });
}
export function renderCharacterStep(index,draft,type,records,canApprove=false){
 const d=normalized(draft), n=levelOf(d,type), gear=tablePrices(d,records,canApprove);
 if(index===0){
  const origin=map(Object.fromEntries(Object.entries(RACE).filter(([k])=>k!=="Cyborg")),(_,key)=>raceLabel(key));
  const s=sizesFor(d);
  return (type==="npc"?`<p>Quick and random presets can be edited before creation.</p><div class="gl-wizard-tools">${button("quick","Quick Fill")}${button("random","Randomize")}</div>`:"")+
   grid(input(d,"name","Name",{attrs:'required maxlength="200"'}) +(type==="npc"?input(d,"level","Level",{type:"number",attrs:'min="1" max="99"',fallback:"1"}):"")+
   dropdown(d,"alignment","Alignment",ALIGN)+dropdown(d,"race","Race",map(RACE,(_,key)=>raceLabel(key)))+
   (d.race==="Cyborg"?dropdown(d,"originRace","Original Race",origin):"")+
   (d.race==="Sky Tribesman"?dropdown(d,"subrace","Sky Tribe",map(SKY,(_,k)=>k)):"")+
   (d.race==="Merfolk"?dropdown(d,"traitSex","Racial Traits",{male:"Male",female:"Female"}):"")+
   (d.race==="Kuja"?'<input type="hidden" name="traitSex" value="female">':"")+
   (s.length?dropdown(d,"size","Size",Object.fromEntries(s.map(x=>[x,SIZE[x]]))):"")+
   dropdown(d,"class","Class",map(CLASSES,x=>x[0]))+dropdown(d,"career","Career",map(CAREERS,x=>x[0]))+
   Object.entries(BIO).filter(([k])=>k!=="biography").map(([k,v])=>input(d,k,v)).join("")+
   `<label class="wide">Biography <textarea name="biography">${h(d.biography)}</textarea></label>`)+
   (d.career==="Scientist"?`<fieldset><legend>Two Knowledge Skills</legend><input type="hidden" name="knowledge" value="">${KNOWLEDGE.map(k=>check(d,"knowledge",k,SKILL_LABELS[k])).join("")}</fieldset>`:"");
 }
 if(index===1){
  const v=deriveCharacter(d,type,gear);
  return `<p>Attributess start at 8. Lower a score as far as 1 to reclaim points. Unspent points are lost.${n===1?" The maximum before racial and size modifiers is 16.":""}</p>
   <p data-budget-live role="status">Remaining: ${budget(d,n)-spentPoints(d)} / ${budget(d,n)} points</p>
   ${button("auto","Allocate for Class")}<div class="gl-wizard-attributes">${Object.entries(ATTR).map(([k,label])=>{
    const t=v.attributes[k];return `<div>${input(d,"base_"+k,label,{type:"number",attrs:`min="1" ${Number.isFinite(baseCap(n))?'max="'+baseCap(n)+'"':""} step="1"`,fallback:8})}
      <small>Race ${signed(t.bonus.race)} · Size ${signed(t.bonus.size)} · Total ${t.value} (${signed(t.mod)})</small></div>`;
   }).join("")}</div>`;
 }
 if(index===2){
  const weaponOptions=gear.map(r=>({name:r.document?.name??r.item?.name,item:r.document??r.item??r})).filter(r=>r.item.type==="weapon"&&r.name&&!r.item.flags?.["ocean-sovereigns-d20"]?.vehicleWeapon);
  const melee=Object.fromEntries(weaponOptions.filter(({item})=>Number(item.system?.melee)>0).map(x=>[x.name,x.name]));
  const ranged=Object.fromEntries(weaponOptions.filter(({item})=>Number(item.system?.range)>0).map(x=>[x.name,x.name]));
  return `<p>Favored skills start at Rank 4; all other unlocked skills start at Rank 1.</p>${button("favor","Suggest Favored Skills")}
  <fieldset><legend>Four Favored Primary Skills</legend><input type="hidden" name="favPrimary" value="">${Object.entries(PRIMARY).map(([k,[v]])=>check(d,"favPrimary",k,v)).join("")}</fieldset>
  ${grid(["watk","uatk","ratk"].map(k=>dropdown(d,"attr_"+k,PRIMARY[k][0]+" · Attribut",Object.fromEntries(PRIMARY[k].slice(1,3).map(a=>[a,ATTR[a]])),{prompt:"",fallback:PRIMARY[k][1]})).join("")+
    dropdown(d,"prof_watk","Melee Weapon Proficiency",melee,{prompt:"Choose one",fallback:"Dagger"})+dropdown(d,"prof_ratk","Ranged Weapon Proficiency",ranged,{prompt:"Choose one",fallback:"Sling"})+dropdown(d,"mainAttack","Primary Attack Skill",{watk:PRIMARY.watk[0],uatk:PRIMARY.uatk[0],ratk:PRIMARY.ratk[0]},{prompt:"Not Set"}))}
  <fieldset><legend>${d.race==="Human"?"Seven":"Six"} Favored Secondary Skills</legend><input type="hidden" name="favSecondary" value="">${skillsFor(d).map(k=>check(d,"favSecondary",k,SKILL_LABELS[k])).join("")}</fieldset>`;
 }
 if(index===3){
  const f=featState(d,type), chosen=d.feats;
  const labels=new Map();
  const candidates=FEATS.filter(row=>!featPrereqIssues(row,{...f,selected:chosen.filter(k=>k!==row.id)}).some(x=>!x.manual));
  for(const row of [...candidates,...FEATS.filter(x=>chosen.includes(x.id))])if(!labels.has(row.id))labels.set(row.id,row.label+" · p. "+row.page);
  const options=Object.fromEntries([...labels].sort((a,b)=>a[1].localeCompare(b[1],"en")));
  const cap=featCap(n), count=Math.min(cap,Math.max(chosen.length+1,5));
  const demands=[...new Set(chosen)].map(id=>[id,FEATS.find(row=>row.id===id)]).filter(x=>x[1]);
  return `<p>${h(CLASSES[d.class]?.[0])}: free class feats are added automatically. Feat allowance: ${chosen.length} / ${cap}. Select prerequisite feats first.</p>
   <div class="entries">${Array.from({length:count},(_,i)=>dropdown(d,"pickedFeat_"+i,"Feat "+(i+1),options,{prompt:"Unused"})).join("")}</div>
   ${demands.map(([id,row])=>{const notes=featPrereqIssues(row,{...f,selected:chosen}).filter(x=>x.manual);const spec=featChoiceSpec(id,f), key="featChoice_"+id;return (spec?`<fieldset><legend>${h(displayTerm(row.label))} · ${h(spec.label)} (${spec.count})</legend><input type="hidden" name="${h(key)}" value="">${spec.options.map(x=>check(d,key,x.key,x.label)).join("")}</fieldset>`:"")+(notes.length?`<p>${h(displayTerm(row.label))}: ${notes.map(x=>h(displayTerm(x.reason))).join("; ")}</p>`+(canApprove?`<input type="hidden" name="approve_${h(id)}" value="0">${check(d,"approve_"+id,"1","GM: Prerequisite for "+row.label+" confirmed")}`:"<small>Only the GM can confirm this prerequisite.</small>"):"")}).join("")}
   ${d.race==="Cyborg"?`<fieldset><legend>Cyborg Implants</legend><input type="hidden" name="implants" value="">${IMPLANTS.map(i=>check(d,"implants",i.id,i.label,"p. "+i.page)).join("")}</fieldset>`:""}
   <fieldset><legend>Disadvantages ${type==="character"?"(at least three)":""}</legend><input type="hidden" name="disadvantages" value=""><label>Filter <input type="search" data-gl-filter></label><div class="gl-wizard-list">${DISADVANTAGES.map(x=>check(d,"disadvantages",x.id,x.label)).join("")}</div></fieldset>`;
 }
 if(index===4){
  const shopping=getShopping(d,gear,type==="npc"), priced=new Map(shopping.rows.map(x=>[x.id,x]));
  return `<p data-money-live role="status">Cost: ${money(shopping.cost)} Crowns · Remaining: ${money(shopping.balance)} Crowns</p>
  <p>Prices come from the item entries. When the rulebook gives no price, only the GM can enter a campaign price.</p>
  <input type="hidden" name="gear" value=""><input type="hidden" name="npcAbilities" value="">
  <fieldset><legend>Compendiums and Rulebook Catalog</legend><label>Filter <input type="search" data-gl-filter></label><div class="gl-wizard-list">
  ${gear.filter(x=>!x.missing).map(row=>{
   const src=row.document??row.item??row, id=row.id;
   if(!id)return "";
   if(["power","devilFruit"].includes(src.type))return type==="npc"?check(d,"npcAbilities",id,src.name,row.packLabel):"";
   if(!["equipment","armor","weapon"].includes(src.type)||src.flags?.["ocean-sovereigns-d20"]?.vehicleWeapon)return "";
   const item=priced.get(id);
   return `<div class="gl-wizard-gear" data-search-text="${h(src.name+" "+row.packLabel)}">
    ${item||canApprove?check(d,"gear",id,src.name,row.packLabel+(item?" · "+money(item.price)+" Crowns":" · no listed price")):`<span>${h(displayTerm(src.name))} <small>No confirmed price</small></span>`}
    ${item||canApprove?input(d,"qty_"+id,"Quantity",{type:"number",attrs:'min="1" max="999"',fallback:1}):""}
    ${canApprove&&(row.book||!item||d["price_"+id]!=null)?input(d,"price_"+id,"Campaign Price (Crowns)",{type:"number",attrs:'min="0" step="1"'}):""}</div>`;
  }).join("")||"<p>No eligible items are available.</p>"}</div></fieldset>`;
 }
 const v=deriveCharacter(d,type,gear), errors=validateCharacter(d,type,gear);
 return `<dl><dt>Name</dt><dd>${h(d.name)}</dd>${d.biography?`<dt>Biography</dt><dd>${h(d.biography)}</dd>`:""}<dt>Race / Size</dt><dd>${h(raceIdentity(d))} / ${h(SIZE[d.size])}</dd>
  <dt>Class / Career / Level</dt><dd>${h(CLASSES[d.class]?.[0])} / ${h(CAREERS[d.career]?.[0])} / ${n}</dd>
  <dt>Health Points · DR</dt><dd>${v.hp} · ${v.dr}</dd><dt>Defense · Initiative</dt><dd>${signed(v.defenseBonus)} · ${signed(v.initiativeBonus)}</dd>
  <dt>Attributes</dt><dd>${Object.entries(v.attributes).map(([k,x])=>h(ATTR[k])+" "+x.value+" ("+signed(x.mod)+")").join(", ")}</dd>
  <dt>Skills</dt><dd>${[...Object.values(v.primary),...v.secondary].map(x=>h(x.label)+" "+x.rank+(x.favored?" ★":"")).join(", ")}</dd>
  <dt>Selected Feats</dt><dd>${d.feats.map(k=>h(displayTerm(FEATS.find(x=>x.id===k)?.label??k))).join(", ")||"None"}</dd>
  <dt>Disadvantages</dt><dd>${a(d.disadvantages).map(k=>h(DISADVANTAGES.find(x=>x.id===k)?.label??k)).join(", ")||"None"}</dd>
  <dt>Purchases / Remaining Crowns</dt><dd>${v.shopping.selected.map(x=>x.qty+" × "+h(displayTerm(x.name))).join(", ")||"None"} · ${money(v.shopping.balance)} Crowns</dd></dl>
  ${errors.length?`<ul role="alert">${errors.map(e=>`<li>${h(displayTerm(e))}</li>`).join("")}</ul>`:""}`;
}

export function registerGenerators(){
 const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
 const canCreate=()=>game.user?.can?.("ACTOR_CREATE")??false;
 class GrandLineWizard extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={tag:"form",classes:["ocean-sovereigns-d20","gl-wizard"],position:{width:720,height:740},window:{resizable:true},
    form:{closeOnSubmit:false,submitOnChange:false,handler:async()=>{}},actions:{
      factionTemplate:async function(){this.capture();return game.OP.encounter({mode:"single",name:this.draft.name,level:this.draft.level});},
      back:function(){this.capture();this.step--;return this.render();},
      next:async function(){this.capture();return this.next();},
      finish:async function(){this.capture();return this.finish();},
      auto:function(){this.capture();Object.assign(this.draft,autoAttributes(this.draft,this.mode));return this.render();},
      favor:function(){this.capture();Object.assign(this.draft,autoFavored(this.draft));return this.render();},
      quick:function(){this.capture();this.draft=quickDraft(this.draft);return this.render();},
      random:function(){this.capture();this.draft=quickDraft(this.draft,{random:true});return this.render();},
      variants:function(){return this.beginVariants();},
      variantPrevious:function(){return this.showVariant(Math.max(0,this.variantIndex-1));},
      variantNext:function(){return this.showVariant(Math.min(999,this.variantIndex+1));},
      variantJump:function(){const n=Number(this.element.querySelector("[data-variant-number]")?.value);return this.showVariant(Number.isInteger(n)?Math.min(999,Math.max(0,n-1)):0);},
      variantCancel:function(){this.variantAnchor=null;this.variantCandidate=null;this.errors=[];return this.render();},
      variantUse:function(){return this.useVariant();}
    }};
  static PARTS={body:{template:"systems/ocean-sovereigns-d20/templates/grand-line-wizard.hbs",scrollable:[".gl-wizard-scroll"]}};
  constructor(mode,draft,records,failures,options={}){super(options);this.mode=mode;this.draft=draft;this.records=records;this.failures=failures;this.step=0;this.errors=[];this.touched=new Set(Object.keys(draft));}
  get title(){return "Ocean Sovereigns D20 · "+modes[this.mode];}
  get titles(){return this.mode==="ship"?shipSteps:steps;}
  get isGM(){return Boolean(game.user?.isGM);}
  get isLast(){return this.step===this.titles.length-1;}
  async _prepareContext(o){
    const c=await super._prepareContext(o);
    return {...c,title:modes[this.mode],showFaction: this.mode==="npc"&&this.isGM,stepNumber:this.step+1,stepCount:this.titles.length,titles:this.titles.map((label,i)=>({label,ordinal:i+1,active:i===this.step,complete:i<this.step})),errors:this.errors.map(displayTerm),
      previous:this.step>0,last:this.isLast,failures:this.failures,variantOpen:Boolean(this.variantAnchor),
      variantNumber:(this.variantIndex??0)+1,variantReady:Boolean(this.variantCandidate),variantRepeat:this.variantRepeat,
      variantMarkup:this.variantCandidate?(this.mode==="ship"
       ?renderShipStep(shipSteps.length-1,this.variantCandidate,this.records)
       :renderCharacterStep(steps.length-1,this.variantCandidate,this.mode,this.records,this.isGM)):"",
      markup:this.mode==="ship"?renderShipStep(this.step,this.draft,this.records):renderCharacterStep(this.step,this.draft,this.mode,this.records,this.isGM)};
  }
  capture(){
    const form=this.element?.querySelector(".gl-wizard-scroll");
    if(!form)return;
    const entries=new Map();
    for(const node of form.querySelectorAll("input[name],select[name],textarea[name]")){
      if(node.disabled)continue;
      if(repeated.has(node.name)||node.name.startsWith("featChoice_")){
        if(!entries.has(node.name))entries.set(node.name,[]);
        if((node.type!=="checkbox"||node.checked)&&node.value)entries.get(node.name).push(node.value);
      }else if(node.type!=="checkbox"||node.checked) entries.set(node.name,node.value);
    }
    const change=Object.fromEntries(entries);
    if(change.shipType!==undefined&&change.shipType!==this.draft.shipType){
      for(const k of Object.keys(this.draft))if(/^(mod_|gun_|shipGear_)/.test(k)||["wood","metal","cloth","engineInstalled","fuel","barrels","colaEngineeringConfirmed","dockedBeam"].includes(k))delete this.draft[k];
    }
    if(change.race&&change.race!==this.draft.race){
      delete this.draft.implants;delete this.draft.favSecondary;
      if(!sizesFor({...this.draft,...change}).includes(change.size??this.draft.size))change.size="";
    }
    Object.assign(this.draft,change);
  }
  beginVariants(){
    this.capture();
    const d={};
    for(const [key,value] of Object.entries(this.draft)){
      const locked=this.touched.has(key)||(key.startsWith("price_")&&String(value).trim()!=="");
      if(locked&&(Array.isArray(value)?(value.length||key==="gear"):value!==""&&value!=null))d[key]=value;
    }
    this.variantAnchor=this.mode==="ship"?d:normalized(d);
    this.variantAnchor.approved=this.isGM?this.variantAnchor.approved:[];
    this.variantSeen=new Map();
    return this.showVariant(0);
  }
  async showVariant(index){
    if(!this.variantAnchor||this.variantBusy)return;
    this.variantBusy=true;
    this.variantIndex=index;
    this.errors=[];
    this.variantCandidate=null;
    this.variantRepeat=null;
    try{
      const data=structuredClone(this.variantAnchor);
      if(this.mode==="ship"){
        const {shipVariant}=await import("./ship-variants.mjs");
        this.variantCandidate=shipVariant(data,index,this.records);
      }else{
        const {characterVariant}=await import("./character-variants.mjs");
        const candidate=characterVariant(data,this.mode,index,tablePrices(data,this.records,this.isGM));
        for(const k of Object.keys(candidate))if(k.startsWith("pickedFeat_"))delete candidate[k];
        (candidate.feats??[]).forEach((value,i)=>candidate["pickedFeat_"+i]=value);
        this.variantCandidate=candidate;
      }
      const signature=JSON.stringify(Object.entries(this.variantCandidate).sort(([a],[b])=>a.localeCompare(b)));
      const previous=this.variantSeen.get(signature);
      if(previous!==undefined&&previous!==index)this.variantRepeat=previous+1;
      else this.variantSeen.set(signature,index);
    }catch(error){this.errors=String(error?.message??"No valid variant found.").split("\n");}
    finally{this.variantBusy=false;}
    return this.render();
  }
  useVariant(){
    if(!this.variantCandidate)return;
    this.draft=this.variantCandidate;
    this.variantAnchor=null;
    this.variantCandidate=null;
    this.errors=[];
    this.step=this.titles.length-1;
    return this.render();
  }
  async next(){
    if(this.isLast||this.busy)return;
    this.errors=[];
    if(this.mode==="ship"){
      if(this.step===0&&(!String(this.draft.name??"").trim()||!Object.hasOwn(shipChoices,this.draft.shipType??"")))this.errors=["Enter a name and choose a vehicle profile."];
      if(this.step===2)try{buildShip(this.draft,this.records);}catch(e){this.errors=[e.message];}
    }else{
      const data=normalized(this.draft);
      this.errors=validateCharacter(data,this.mode,tablePrices(data,this.records,this.isGM),this.step);
    }
    if(!this.errors.length)this.step++;
    return this.render();
  }
  async finish(){
    if(this.busy||!this.isLast||!canCreate())return;
    this.busy=true;
    try{
      const d=normalized(this.draft);
      const full=await resolveSelected(d,this.records);
      if(full.some(x=>x.missing))throw Error("A selected compendium item could not be loaded.");
      const source=this.mode==="ship"?buildShip(d,full):buildCharacter({...d,approved:this.isGM?d.approved:[]},this.mode,tablePrices(d,full,this.isGM));
      
      const cls=CONFIG.Actor.documentClass;
      new cls(source,{strict:true}).validate({strict:true});
      const actor=await cls.create(source);
      if(!actor)throw Error("Foundry did not save the actor.");
      await this.close();
      actor.sheet?.render({force:true});
      ui.notifications.info("Created: "+actor.name);
    }catch(error){this.errors=String(error?.message??"Unknown error").split("\n");await this.render();}
    finally{this.busy=false;}
  }
  _onRender(context,options){
    super._onRender(context,options);
    const el=this.element;
    const renderNames=new Set(["race","originRace","class","career","traitSex","shipType","engineInstalled","mod_soldierDock","alignment"]);
    el.querySelector(".gl-wizard-scroll")?.addEventListener("change",e=>{
      const key=e.target.name;
      if(key)this.touched.add(key);
      if(renderNames.has(key)||key?.startsWith("pickedFeat_")){
        this.capture();this.errors=[];this.render();
      }else this.updateNumbers();
    });
    el.querySelector(".gl-wizard-scroll")?.addEventListener("input",e=>{
      if(e.target.name)this.touched.add(e.target.name);
      if(e.target.matches("[data-gl-filter]")){
        const query=e.target.value.toLocaleLowerCase("en");
        for(const row of e.target.closest("fieldset").querySelectorAll("[data-search-text]"))row.hidden=!row.dataset.searchText.toLocaleLowerCase("en").includes(query);
      }else this.updateNumbers();
    });
  }
  updateNumbers(){
    if(this.mode==="ship"||![1,4].includes(this.step))return;
    this.capture();
    if(this.step===1){const b=budget(this.draft,levelOf(this.draft,this.mode));this.element.querySelector("[data-budget-live]").textContent="Remaining: "+(b-spentPoints(this.draft))+" / "+b+" points";}
    if(this.step===4){const d=normalized(this.draft),s=getShopping(d,tablePrices(d,this.records,this.isGM),this.mode==="npc");this.element.querySelector("[data-money-live]").textContent="Cost: "+money(s.cost)+" Crowns · Remaining: "+money(s.balance)+" Crowns";}
  }
 }
 const open=async (mode,draft={})=>{
   if(!Object.hasOwn(modes,mode)||!canCreate()){ui.notifications.warn("You do not have permission to create actors.");return;}
   const {records,inaccessible}=await collectEquipment();
   const app=new GrandLineWizard(mode,draft,records,inaccessible);
   await app.render({force:true});
   return app;
 };
 game.OP.generator=open;
 game.OP.generatorSources=async()=>{
    const values=Object.keys(RACE).flatMap(race=>Object.keys(CLASSES).filter(cls=>race!=="Giant"||cls!=="Rogue").map(cls=>buildCharacter({...quickDraft({race,class:cls,name:"Test "+raceLabel(race)+" "+cls}),disadvantages:DISADVANTAGES.slice(0,3).map(x=>x.id)},"character")));
    return [...values,buildCharacter(quickDraft({name:"NPC Test",level:8}),"npc"),buildShip({name:"Ship Test",shipType:"Sloop"})];
 };
 const directoryButtons=(app,html)=>{
   const root=html instanceof HTMLElement?html:html?.[0]??app?.element;
   if(!root?.querySelector||!canCreate()||root.querySelector("[data-gl-generators]"))return;
   const bar=document.createElement("div");bar.dataset.glGenerators="1";bar.className="gl-directory-generators";
   for(const [key,label] of Object.entries(modes)){
      const b=document.createElement("button");b.type="button";b.textContent=({character:"Create PC",npc:"Create NPC",ship:"Create Ship"})[key];b.title=label+" generator";
      b.addEventListener("click",()=>open(key).catch(error=>{console.error(error);ui.notifications.error("Could not open the generator.");}));
      bar.append(b);
   }
   const area=root.querySelector(".directory-header, .sidebar-tab-header")??root.querySelector(".directory-list");
   if(area?.matches(".directory-list"))area.before(bar);else (area??root).append(bar);
 };
 Hooks.on("renderActorDirectory",directoryButtons);
}
