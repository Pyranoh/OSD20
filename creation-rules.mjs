import {actorArtwork} from "./system-art.mjs";
import {ATTRIBUTE_KEYS,SIZES,ALIGNMENTS,SECONDARY_SKILL_CATALOG,xpForLevel} from "./catalog.mjs";
import {FEATS,DISADVANTAGES,validateFeats,featBonuses,createFeatItems,createDisadvantageItems} from "./creation-feats.mjs";

export const ATTR = {str:"Strength",con:"Constitution",dex:"Dexterity",int:"Intelligence",wis:"Wisdom",cha:"Charisma"};
export const ALIGN = Object.fromEntries(ALIGNMENTS.map(x=>[x,x]));
export const SIZE = Object.fromEntries(Object.keys(SIZES).map(x=>[x,x]));
const normal=["Small","Medium","Large"];
export const RACE = {
 Human:["Human",normal,{},30,20,25], Merfolk:["Merfolk",normal,{dex:2,int:2,con:-2},15,35,26],
 Fishman:["Fishman",normal.slice(1),{str:2,con:2,int:-2},20,30,27],
 Giant:["Giant",["Huge","Gargantuan","Colossal"],{str:4,con:4,int:-2,wis:-2,dex:-2},40,30,28],
 "Sky Tribesman":["Sky Tribesman",normal,{},30,20,29], Kuja:["Kuja",normal,{cha:2,dex:2,wis:-2},30,20,30],
 Cyborg:["Cyborg",[],{con:2,str:2,cha:-2},0,0,31],
 "Longarm Tribesman":["Longarm Tribesman",["Medium"],{con:2,dex:2,cha:-2},30,20,32],
 "Longleg Tribesman":["Longleg Tribesman",["Large"],{con:2,dex:2,cha:-2},35,20,32]
};
export const SKY = {Skypiean:{int:2,wis:2,str:-2},Shandian:{dex:2,wis:2,int:-2},Birkan:{str:2,int:2,cha:-2}};
export const PRIMARY = {
 watk:["Weapon Attack","str","dex","weaponAttack"], uatk:["Unarmed Strike","dex","str","unarmedStrike"],
 ratk:["Ranged Shot","dex","wis","rangedShot"], def:["Defense","dex","int","defense"],
 initiative:["Initiative","dex","int","initiative"],fsave:["Fortitude Save","con","","fortitudeSave"],
 rsave:["Reflex Save","dex","","reflexSave"],wsave:["Willpower Save","wis","","willpowerSave"]
};
export const SKILL_LABELS={...Object.fromEntries(Object.entries(SECONDARY_SKILL_CATALOG).map(([k,v])=>[k,v.label])),
 knowledgeHistory:"Knowledge (History)",knowledgeNobility:"Knowledge (Nobility and Royalty)",knowledgeLocal:"Knowledge (Local)",
 knowledgeNature:"Knowledge (Nature)",knowledgeArcana:"Knowledge (Arcana)",knowledgeArchitecture:"Knowledge (Architecture and Engineering)",
 knowledgeDials:"Knowledge (Dials)",inventDials:"Invent (Dials)"};
export const CLASSES = {
 Brawler:["Brawler","balance tumble spot climb intimidate jump listen perform ride",["Weapon Proficiency: Martial Weapons","Brawler’s Unarmed Strike","Blooded"],["martial"],34],
 Marksman:["Marksman","balance concentration jump climb bluff hide listen sleightOfHand spot trapping tumble",["Weapon Proficiency: Ranged","Lock On"],["ranged"],38],
 Rogue:["Rogue","balance bluff climb escapeArtist spot listen perform hide moveSilently sleightOfHand search trapping tumble",["Weapon Proficiency: Light Melee Weapons","Armor Proficiency: Light","Sneak Attack"],["light-melee","armor-light"],42],
 Specialist:["Specialist","climb jump hide invent research spot tumble ride",["Craft Specialist Weapon","Specialist Weapon Attack","Optimism"],[],46],
 Swordsman:["Swordsman","balance concentration intimidate jump hide invent spot trapping tumble",["Weapon Proficiency: Swords","Armor Proficiency: Light","Blade Guard"],["sword","armor-light"],50],
 Warrior:["Warrior","balance bluff climb intimidate jump search spot ride",["Weapon Proficiency: All Melee Weapons","Weapon Proficiency: Shield (Light and Medium)","Armor Proficiency (Light and Medium)"],["all-melee","shield-light","shield-medium","armor-light","armor-medium"],54]
};
export const CAREERS={
 "Bounty Hunter":["Bounty Hunter","balance climb senseMotive listen gatherInformation intimidate hide jump spot trapping"],
 Chef:["Chef","balance intimidate perform cooking research search tumble"], Doctor:["Doctor","balance bluff diplomacy gatherInformation heal senseMotive research"],
 Marine:["Marine","bluff climb diplomacy gatherInformation intimidate jump knowledgeHistory knowledgeNobility senseMotive sailing search trapping"],
 Musician:["Musician","diplomacy intimidate knowledgeLocal listen perform moveSilently sleightOfHand"],
 Navigator:["Navigator","diplomacy gatherInformation knowledgeNature listen senseMotive navigation sailing spot trapping"],
 Pirate:["Pirate","appraise balance bluff climb diplomacy gatherInformation intimidate jump senseMotive sailing search spot trapping"],
 Scientist:["Scientist","appraise bluff gatherInformation invent research trapping"],
 Shipwright:["Shipwright","appraise balance climb jump sleightOfHand invent engineering sailing tumble"]
};

export const BIO={age:"Age",gender:"Gender",height:"Height",weight:"Weight",skinColor:"Skin Color",eyeColor:"Eye Color",hairColor:"Hair Color",island:"Home Island",faction:"Faction",biography:"Biography"};
const skillRank=(n,f)=>f?3+n:1+Math.floor(n/2);
const list=x=>Array.isArray(x)?x:(x?[x]:[]);
const unique=x=>[...new Set(list(x))];
const sum=x=>x.reduce((a,b)=>a+b,0);
const own=(o,k)=>Object.hasOwn(o,k);
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const int=(x,fallback=0)=>x===""||x==null?fallback:Number(x);
const mod=x=>Math.floor((x-10)/2);
const toSlug=x=>String(x).toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g,"");
export function sizesFor(d){return (d.race==="Cyborg"?RACE[d.originRace]:RACE[d.race])?.[1]??[]}
export function skillsFor(d){
 const raw=[...(CLASSES[d.class]?.[1]??"").split(" "),...(CAREERS[d.career]?.[1]??"").split(" ")].filter(Boolean);
 if(d.career==="Scientist") raw.push(...unique(d.knowledge).filter(k=>KNOWLEDGE.includes(k)));
 return [...new Set(raw)];
}
export const KNOWLEDGE=["knowledgeHistory","knowledgeNobility","knowledgeLocal","knowledgeNature","knowledgeArcana","knowledgeArchitecture"];
export const budget=(d,n=1)=>(d.race==="Human"?22:20)+2*Math.floor(Math.min(20,n)/4);
export const baseCap=n=>n===1?16:Infinity;
export const featCap=n=>5+n-1+Math.floor(Math.min(20,n)/3);
export const levelOf=(d,type)=>type==="npc"?int(d.level,1):1;
export const spentPoints=d=>sum(ATTRIBUTE_KEYS.map(k=>int(d["base_"+k],8)-8));
export const ATTR_ORDER={
 Brawler:["str","con","dex","wis","int","cha"], Marksman:["dex","wis","con","str","int","cha"],
 Rogue:["dex","int","cha","con","str","wis"], Specialist:["int","dex","wis","con","str","cha"],
 Swordsman:["str","dex","con","int","wis","cha"], Warrior:["str","con","dex","wis","cha","int"]
};
export function autoAttributes(d,type,{random=false,rng=Math.random}={}){
 const n=levelOf(d,type), capacity=budget(d,n);
 const order=ATTR_ORDER[d.class]??ATTRIBUTE_KEYS;
 const weights=[0,0,1,1,2,2,3,4,5];
 const b=racial(d).bonuses, size=SIZES[d.size]??{};
 const values=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,8]));
 const req=CLASS_REQ[d.class]??[];
 let used=0;
 const need=([k,min])=>Math.max(0,min-8-(b[k]??0)-(size[k]??0)-Math.floor(Math.min(n,20)/10));
 const picks=d.class==="Warrior"?req:req.length?[req.toSorted((a,c)=>need(a)-need(c))[0]]:[];
 for(const row of picks){const gap=Math.min(8+budget(d,n)-budget(d,1),need(row));values[row[0]]+=gap;used+=gap;}
 for(let i=0;i<capacity-used;i++){
  const available=order.filter(k=>values[k]<16);
  const preferred=weights.map(w=>order[w]).filter(k=>available.includes(k));
  const pick=random?preferred[Math.floor(rng()*preferred.length)]:(i<12&&available.includes(order[i%2])?order[i%2]:available[(i-12+12)%available.length]);
  if(pick)values[pick]++;
 }
 return Object.fromEntries(Object.entries(values).map(([k,v])=>["base_"+k,v]));
}
export function autoFavored(d,{random=false,rng=Math.random}={}){
 const shuffled=a=>{a=[...a];if(random)for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const preferred={Brawler:"uatk",Marksman:"ratk",Rogue:"watk",Specialist:"watk",Swordsman:"watk",Warrior:"watk"}[d.class];
 const pri=[...new Set([preferred,"def","initiative","fsave",...Object.keys(PRIMARY)].filter(Boolean))];
 return {favPrimary:shuffled(pri).slice(0,4),favSecondary:shuffled(skillsFor(d)).slice(0,d.race==="Human"?7:6)};
}
export function racial(d){
 const r=RACE[d.race];if(!r)return {bonuses:{},land:0,water:0,reach:0,grants:[]};
 const origin=d.race==="Cyborg"?RACE[d.originRace]:null;
 let land=origin?.[3]??r[3],water=origin?.[4]??r[4],reach=0;
 const grants=[];
 const add=(name,notes)=>grants.push({name,notes,page:r[5]});
 if(d.race==="Human")add("Gluttonous","Gain an extra Devil Fruit feat when you obtain a power; it does not count against the usual level restrictions.");
 if(d.race==="Merfolk"||d.race==="Fishman"){
  add("Fish Talk","Can speak to sea creatures other than Sea Kings.");add("Gills","Can breathe and speak underwater.");
  if(d.race==="Fishman")add("Aquatic Force","+4 Strength while underwater.");
  else if(d.traitSex==="male")add("Aquatic Combat","+2 Strength and +2 Dexterity while underwater.");
  else if(d.traitSex==="female"){water+=15;if(Number(d.age)>30)land+=10;add("High-Speed Swimmer","Increased swim speed; increased land speed after age 30 (Tail-Split).");}
 }
 if(d.race==="Giant")add("Jolly Laughter","+2 Charisma when in a good mood, especially while laughing.");
 if(d.race==="Sky Tribesman"){add("Dial Mastery","Sky Tribesman racial feat for Dials.");add("Mantra (Kenbunshoku Haki)","Active bonus +5; DC 17 to maintain. Full benefits and further ranks require the standard prerequisites.");}
 if(d.race==="Kuja"){add("Haki Arrows (Busoshoku Haki)","Only the stance’s +3 damage applies; DC 17 to maintain. Defensive benefits require the standard prerequisites.");add("Kuja Snake","Starting companion. See Secondary Crewmates for its profile.");}
 if(d.race==="Cyborg"){add("Unnatural Body","Cannot heal naturally; poison and disease last twice as long.");add("Gas Guzzler","Starts with storage for three fuel bottles; consumes half a bottle per day.");}
 if(d.race==="Longarm Tribesman"){reach=5;add("Double Elbows","Natural reach increases by 5 feet.");}
 if(d.race==="Longleg Tribesman")add("Living Stilts","+5 feet of land speed. Small foes can reach only your legs, and you can stand in deeper water.");
 return {bonuses: d.race==="Sky Tribesman"?(SKY[d.subrace]??{}):r[2],land,water,reach,grants};
}
export const CLASS_REQ={Brawler:[["str",14],["dex",14]],Marksman:[["dex",14],["wis",14]],Rogue:[["dex",14]],Specialist:[["int",14],["wis",14]],Swordsman:[["str",14],["dex",14]],Warrior:[["str",12],["con",12]]};
const CLASS_REQ_DE={Brawler:"STR or DEX 14",Marksman:"DEX or WIS 14",Rogue:"DEX 14",Specialist:"INT or WIS 14",Swordsman:"STR or DEX 14",Warrior:"STR and CON 12"};
export const IMPLANT_REQ={beam:"handcannon",centralair:"airfilter",coupdevent:"centralair",flailhand:"steelskin",flamethrower:"handcannon",heavybodyslam:"steelskin",icecannon:"handcannon",subwoofer:"airfilter",supremebeam:"beam",zapcannon:"handcannon"};
const featState=(d,type)=> {
 const n=levelOf(d,type), r=racial(d), sz=SIZES[d.size]??{};
 const values=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,int(d["base_"+k],8)+Math.floor(Math.min(20,n)/10)+(r.bonuses[k]??0)+(sz[k]??0)]));
 const ranks=Object.fromEntries(Object.entries(PRIMARY).flatMap(([k,[,,,canonical]])=>[[k,skillRank(n,list(d.favPrimary).includes(k))],[canonical,skillRank(n,list(d.favPrimary).includes(k))]]));
 for(const k of skillsFor(d))ranks[k]=skillRank(n,list(d.favSecondary).includes(k));
 return {race:d.race,class:d.class,career:d.career,level:n,attributes:values,ranks,granted:[...(CLASSES[d.class]?.[2]??[]),...r.grants.map(x=>x.name),...(d.race==="Sky Tribesman"?["Kenbunshoku Haki"]:[]),...(d.race==="Kuja"?["Busoshoku Haki"]:[])],alignment:d.alignment,npc:type==="npc",approved:list(d.approved),mainAttack:PRIMARY[d.mainAttack]?.[3],choices:d.featChoices??{}};
};
export {featState};
export function chooseStartingItem(row){
 const item=row?.document??row?.item??row;
 const src=typeof item?.toObject==="function"?item.toObject():item;
 if(!src||!["armor","weapon","equipment"].includes(src.type))return null;
 const id=String(row.id??item.uuid??item.id??src._id??"");
 const price=src.system?.price;
 if(!id||!Number.isSafeInteger(price)||price<0||(!row.book&&price===0&&!row.explicitFree&&src.flags?.["ocean-sovereigns-d20"]?.freeStartingGear!==true))return null;
 return {id,name:String(src.name??""),img:src.img,price,src,group:row.packLabel??"Ocean Sovereigns D20"};
}
export function getShopping(d,records,npc=false){
 const selected=[],errors=[];
 const rows=records.map(chooseStartingItem).filter(Boolean);
 for(const id of unique(d.gear)){
  const row=rows.find(x=>x.id===id);
  if(!row){errors.push("A selected item is unavailable or has no confirmed price.");continue;}
  const qty=int(d["qty_"+id],1);
  if(!Number.isSafeInteger(qty)||qty<1||qty>999){errors.push("Invalid quantity: "+row.name);continue;}
  selected.push({...row,qty});
 }
 const cost=sum(selected.map(x=>x.qty*x.price));
 if(!Number.isSafeInteger(cost))errors.push("The total price is outside the supported numeric range.");
 if(!npc&&cost>100000)errors.push("Equipment costs more than the starting 100,000 Beli.");
 return {rows,selected,cost,balance:npc?Math.max(0,100000-cost):100000-cost,errors};
}
export function validateCharacter(d,type,records=[],stage=5){
 const errors=[],npc=type==="npc",n=levelOf(d,type);
 if(!["character","npc"].includes(type))return ["Unknown character type."];
 if(!String(d.name??"").trim())errors.push("Enter a name.");
 if(!own(ALIGN,d.alignment))errors.push("Choose an alignment.");
 if(!Number.isInteger(n)||n<1||n>99)errors.push("Level must be between 1 and 99 (supported range).");
 if(!own(RACE,d.race))errors.push("Choose a playable race.");
 if(d.race==="Cyborg"&&(!own(RACE,d.originRace)||d.originRace==="Cyborg"))errors.push("Choose the Cyborg’s original race.");
 if(!sizesFor(d).includes(d.size))errors.push("This size is not available for the selected race.");
 if(d.race==="Sky Tribesman"&&!own(SKY,d.subrace))errors.push("Choose a Sky Tribe.");
 if(d.race==="Merfolk"&&!["male","female"].includes(d.traitSex))errors.push("Choose the Merfolk racial trait option.");
 if(d.race==="Kuja"&&d.traitSex!=="female")errors.push("The rulebook lists the Kuja as female.");
 if(!own(CLASSES,d.class)||!own(CAREERS,d.career))errors.push("Choose a class and career.");
 if(d.career==="Scientist"&&(unique(d.knowledge).length!==2||unique(d.knowledge).some(k=>!KNOWLEDGE.includes(k))))errors.push("Choose two different Knowledge skills for the Scientist.");
 if(stage<1)return errors;
 if(ATTRIBUTE_KEYS.some(k=>!Number.isSafeInteger(int(d["base_"+k],8))||int(d["base_"+k],8)<1||int(d["base_"+k],8)>baseCap(n)))errors.push("Base attributes must be at least 1 before racial and size modifiers, and no higher than 16 at level 1.");
 if(spentPoints(d)>budget(d,n))errors.push("The attribute point budget is exceeded.");
 if(sum(ATTRIBUTE_KEYS.map(k=>Math.max(0,int(d["base_"+k],8)-16)))>budget(d,n)-budget(d,1))errors.push("Only attribute points earned after level 1 can raise a base score above 16.");
 const effective=featState(d,type).attributes, clauses=CLASS_REQ[d.class]??[];
 const check=([k,min])=>effective[k]>=min;
 if(clauses.length&&(d.class==="Warrior"?!clauses.every(check):!clauses.some(check)))errors.push("Class prerequisite: "+CLASS_REQ_DE[d.class]+".");
 if(stage<2)return errors;
 const a=unique(d.favPrimary),b=unique(d.favSecondary);
 if(a.length!==4||a.some(k=>!own(PRIMARY,k)))errors.push("Choose four favored primary skills.");
 if(b.length!==(d.race==="Human"?7:6)||b.some(k=>!skillsFor(d).includes(k)))errors.push("Choose "+(d.race==="Human"?7:6)+" unlocked secondary skills.");
 for(const k of ["watk","uatk","ratk"])if(d["attr_"+k]&&!PRIMARY[k].slice(1,3).includes(d["attr_"+k]))errors.push("Invalid attack attribute.");
 if(!String(d.prof_watk??"").trim()||!String(d.prof_ratk??"").trim())errors.push("Choose one melee and one ranged weapon for your starting proficiencies.");
 if(stage<3)return errors;
 const dis=unique(d.disadvantages);
 if((!npc&&dis.length<3)||dis.some(k=>!DISADVANTAGES.some(x=>x.id===k)))errors.push("Choose at least three valid disadvantages.");
 if(list(d.feats).length>featCap(n))errors.push("The feat allowance is exceeded.");
 const im=unique(d.implants);
 if(d.race==="Cyborg"&&(im.length!==1+Math.floor(n/4)||im.some(k=>!IMPLANTS.some(x=>x.id===k))))errors.push("Choose "+(1+Math.floor(n/4))+" different Cyborg implants.");
 for(const [id,req] of Object.entries(IMPLANT_REQ))if(im.includes(id)&&!im.includes(req))errors.push(IMPLANTS.find(x=>x.id===id).label+" requires "+IMPLANTS.find(x=>x.id===req).label+" voraus.");
 errors.push(...validateFeats(list(d.feats),featState(d,type)));
 if(stage<4)return errors;
 errors.push(...getShopping(d,records,npc).errors);
 return errors;
}
export const IMPLANTS=[
 ["Air Filter",149],["Beam",149],["Central Air",149],["Centuar Legs",149],
 ["Coup de Vent",149],["Extra Bottle",149],["Flail Hand",149],["Flamethrower",149],
 ["Hand Cannon",149],["Heavy Body Slam",149],["Ice Cannon",150],["Steel Skin",150],
 ["Propeller",150],["Subwoofer",150],["Supreme Beam",150],["X-Ray Vision",150],["Zap Cannon",150]
].map(([label,page])=>({id:toSlug(label),label,page}));
const featItem=(name,type,page,description="")=>({name,type,system:{name,rulePage:page,description}});
export function deriveCharacter(d,type,records=[]){
 const npc=type==="npc", n=levelOf(d,type), r=racial(d), sz=SIZES[d.size]??{}, f=featState(d,type);
 const pass=featBonuses([...f.granted,...list(d.feats)],f)??{};
 const attributes=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>{
  const base=int(d["base_"+k],8), race=r.bonuses[k]??0, size=sz[k]??0, other=Math.floor(Math.min(20,n)/10)+(pass.attributes?.[k]??0);
  const value=base+race+size+other;
  return [k,{base,value,mod:mod(value),bonus:{race,size,other:[other]}}];
 }));
 const pBonus=(k,canonical)=>pass.skills?.[canonical]??pass.skills?.[k]??0;
 const primary=Object.fromEntries(Object.entries(PRIMARY).map(([k,[label,pa,sa,canonical]])=>{
  const favored=Number(list(d.favPrimary).includes(k)), rank=skillRank(n,favored);
  const stat=["def","initiative"].includes(k)?(attributes.int.mod>attributes.dex.mod?"int":"dex"):(d["attr_"+k]||pa);
  const row={label,rank,favored,extra:pBonus(k,canonical),attribute:{primary:stat,secondary:stat===sa?pa:sa}};
  if(k==="watk"||k==="ratk")row.category=String(d["prof_"+k]??"").trim().slice(0,150);
  return [k,row];
 }));
 const secondary=[...new Set([...skillsFor(d),...Object.keys(pass.unlocked??{})])].map(key=>({key,label:SKILL_LABELS[key],rank:skillRank(n,list(d.favSecondary).includes(key)),favored:Number(list(d.favSecondary).includes(key)),extra:pass.skills?.[key]??0,attribute:{primary:pass.unlocked?.[key]??(key.startsWith("knowledge")?"wis":SECONDARY_SKILL_CATALOG[key]?.attribute??"wis")}}));
 const initiativeBonus=primary.initiative.rank+Math.max(attributes.dex.mod,attributes.int.mod)+primary.initiative.extra;
 const defenseBonus=primary.def.rank+Math.max(attributes.dex.mod,...(pass.defenseMode==="dex-wis"?[]:[attributes.int.mod]),...((pass.defenseMode??"").includes("wis")?[attributes.wis.mod]:[]))+primary.def.extra+(sz.defenseBonus??0);
 const hp=Math.max(0,n*(5+attributes.con.mod)+(pass.hp??0));
 const dr=Math.min(n,20)+Math.max(list(d.implants).includes("steelskin")?1:0,pass.dr??0);
 return {n,r,sz,attributes,primary,secondary,initiativeBonus,defenseBonus,hp,dr,pass,shopping:getShopping(d,records,npc)};
}
export function buildCharacter(d,type,records=[]){
 const errors=validateCharacter(d,type,records);
 if(errors.length)throw Error(errors.join("\n"));
 const val=deriveCharacter(d,type,records);
 const {n,r,sz,attributes,primary,secondary,initiativeBonus,defenseBonus,hp,dr,pass,shopping}=val;
 const bio=Object.fromEntries(Object.keys(BIO).map(k=>[k,String(d[k]??"").slice(0,k==="biography"?20000:300)]));bio.biography=esc(bio.biography).replaceAll("\n","<br>");
 const system={...bio,generated:true,level:n,xp:xpForLevel(n),race:d.race,class:d.class,career:d.career,alignment:d.alignment,size:d.size,subrace:d.race==="Sky Tribesman"?d.subrace:"",originRace:d.race==="Cyborg"?d.originRace:"",
   hp,hpMax:hp,hpNonlethal:hp,dr,space:sz.space,reach:sz.reach+r.reach,speed:{land:r.land+(pass.land??0),water:r.water,air:0},attributes,initiativeBonus,defenseBonus,defenseMode:pass.defenseMode??"",proficiencies:CLASSES[d.class][3],
   currency:shopping.balance,bonuses:{atk:{race:sz.attackBonus,other:[0]},def:{race:sz.defenseBonus,other:[0]}},resistances:Object.fromEntries(["corrosive","cold","electric","energy","heat","sonic"].map(k=>[k,pass.resistances?.[k]??0]))};
 if(type==="npc"){system.skills=secondary;system.primarySkills=primary;}else system.skills={primary,secondary};
 const items=[
   ...createFeatItems(list(d.feats),CLASSES[d.class][2].map(name=>({name,label:name,page:CLASSES[d.class][4]})),featState(d,type)),
   ...createDisadvantageItems(unique(d.disadvantages)),
   ...r.grants.map(x=>featItem(x.name,"power",x.page,x.notes)),
   ...unique(d.implants).map(k=>{const x=IMPLANTS.find(i=>i.id===k);return featItem(x.label,"power",x.page,"Cyborg implant. See its rulebook entry for use and conditions.");}),
   ...secondary.map(({key,label,rank,favored,extra,attribute})=>({...featItem(label,"skill",154),system:{name:label,rulePage:154,rank,favored,extra,attribute:{...attribute,secondary:""}},flags:{"ocean-sovereigns-d20":{skillKey:key}}})),
   ...shopping.selected.map(({src,qty})=>{const sys={...src.system,quantity:qty};return {name:src.name,img:src.img,type:src.type,system:sys,flags:src.flags};})
 ];
 if(type==="npc")for(const row of records){
  const item=row?.document??row?.item??row;const id=String(row.id??item?.uuid??item?.id??item?._id??"");
  if(!list(d.npcAbilities).includes(id)||!["power","devilFruit"].includes(item?.type)) continue;
  const src=item.toObject?.()??item;items.push({type:src.type,name:src.name,img:src.img,system:src.system,flags:src.flags});
 }
 return actorArtwork({name:String(d.name).trim().slice(0,200),type,system,items},{generated:true});
}
export function quickDraft(input={}, {random=false,rng=Math.random}={}){
 const choose=a=>a[random?Math.floor(rng()*a.length):0];
 const d={...input};
 d.name=String(d.name??"").trim()||"New NPC";
 d.level=Number.isInteger(+d.level)&&+d.level>=1&&+d.level<=99?+d.level:1;
 if(!own(RACE,d.race))d.race=choose(Object.keys(RACE));
 if(!own(CLASSES,d.class))d.class=choose(Object.keys(CLASSES));
 if(!own(CAREERS,d.career))d.career=choose(Object.keys(CAREERS));
 if(!own(ALIGN,d.alignment))d.alignment=random?choose(ALIGNMENTS):"Neutral";
 if(d.race==="Cyborg"&&(!own(RACE,d.originRace)||d.originRace==="Cyborg"))d.originRace=choose(Object.keys(RACE).filter(k=>k!=="Cyborg"));
 if(!sizesFor(d).includes(d.size))d.size=sizesFor(d).includes("Medium")&&!random?"Medium":choose(sizesFor(d));
 if(d.race==="Sky Tribesman"&&!own(SKY,d.subrace))d.subrace=choose(Object.keys(SKY));
 if(d.race==="Merfolk"&&!["male","female"].includes(d.traitSex))d.traitSex=choose(["male","female"]);
 if(d.race==="Kuja")d.traitSex="female";
 if(d.career==="Scientist"&&unique(d.knowledge).length!==2)d.knowledge=[KNOWLEDGE[0],KNOWLEDGE[1]];
 if(d.race==="Cyborg"&&unique(d.implants).length!==1+Math.floor(d.level/4))d.implants=["airfilter","handcannon","steelskin","extrabottle","centralair","beam","centuarlegs","coupdevent","flailhand","flamethrower","heavybodyslam","icecannon","propeller","subwoofer","supremebeam","xrayvision","zapcannon"].slice(0,1+Math.floor(d.level/4));
 d.prof_watk??="Dagger";d.prof_ratk??="Sling";
 d.mainAttack??=d.class==="Marksman"?"ratk":d.class==="Brawler"?"uatk":"watk";
 Object.assign(d,autoAttributes(d,"npc",{random,rng}),autoFavored(d,{random,rng}));
 if(random&&!input.class&&validateCharacter(d,"npc",[],1).some(e=>e.startsWith("Class prerequisite"))){
   d.class="Warrior";d.mainAttack="watk";Object.assign(d,autoAttributes(d,"npc",{random,rng}),autoFavored(d,{random,rng}));
 }
 return d;
}
