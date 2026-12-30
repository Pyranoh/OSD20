// OP D20 2.0.1 source: pp. 14, 153, 170–174, 178, 184–185.
// Pure computations only; no automatic damage adjudication or world migration.
export const damageTypes=Object.freeze(["physical","corrosive","cold","electric","energy","heat","sonic"]);
export const resistanceTypes=Object.freeze(damageTypes.filter(type=>type!=="physical"));
const reserved=new Set([...damageTypes,"fire","acid","lightning","electricity","thunder","damage reduction"]);
const normalName=value=>String(value??"").trim().replace(/\s+/g," ");
export function resistanceValue(value){
 if(value==null||String(value).trim()==="")throw new RangeError("Enter a whole number; use 0 to clear this entry.");
 return int(value,"Resistance",{min:-999999});
}
export function customResistanceRows(entries){
 if(!Array.isArray(entries))return [];
 const seen=new Set(),rows=[];
 for(const item of entries.slice(0,12)){
  const label=normalName(item?.label),key=label.toLowerCase(),value=item?.value;
  if(!label||label.length>36||reserved.has(key)||seen.has(key)||!Number.isSafeInteger(value)||!value||Math.abs(value)>999999)continue;
  seen.add(key);rows.push({label,value});
 }
 return rows;
}
export function updateCustomResistance(entries,label,value){
 const clean=customResistanceRows(entries);
 label=normalName(label);value=resistanceValue(value);
 if(!label||label.length>36)throw new RangeError("Enter a custom name of 1 to 36 characters.");
 if(reserved.has(label.toLowerCase()))throw new RangeError("That name is a standard damage type. Select it from the rulebook list.");
 const i=clean.findIndex(row=>row.label.toLowerCase()===label.toLowerCase());
 if(i>=0){if(value)clean[i]={label:clean[i].label,value};else clean.splice(i,1);}
 else if(value){if(clean.length>=12)throw new RangeError("This actor already has 12 custom entries.");clean.push({label,value});}
 return clean;
}
const int=(value,name,{min=0,max=999999}={})=>{
  const n=typeof value==="string"&&value.trim()!==""?Number(value):value;
  if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(name+" must be a whole number between "+min+" and "+max+".");
  return n;
};
const finite=value=>Number.isFinite(Number(value))?Number(value):0;
export function resistanceAdjustment(amount,type,dr=0,resistances={}){
  const n=int(amount,"Damage amount");
  if(!damageTypes.includes(type))throw new RangeError("Choose a listed damage type.");
  const adjustment=type==="physical"?Math.max(0,finite(dr)):finite(resistances[type]);
  return adjustDamage(n,adjustment); // p. 172: vulnerability can never add more than the matching component.
}
const adjustDamage=(amount,adjustment)=>adjustment>=0?Math.max(0,amount-adjustment):amount+Math.min(amount,-adjustment);
export function netAttackDamage(components,{dr=0,resistances={},customResistances=[]}={}){
  const custom=customResistanceRows(customResistances);
  const types=[...damageTypes,...custom.map((_,i)=>"custom-"+i)];
  const raw=Object.fromEntries(types.map(type=>[type,0]));
  for(const [type,amount] of components){
    if(!Object.hasOwn(raw,type))throw new RangeError("Choose a listed damage type.");
    raw[type]+=int(amount,"Damage amount");
  }
  const net=Object.fromEntries(types.map((type,i)=>[type,i<damageTypes.length?resistanceAdjustment(raw[type],type,dr,resistances):adjustDamage(raw[type],custom[i-damageTypes.length].value)]));
  return {raw,net,total:Object.values(net).reduce((a,b)=>a+b,0)};
}
export function accumulatedNonlethal(hpMax,legacyBuffer){
 return Math.max(0,finite(hpMax)-finite(legacyBuffer??hpMax));
}
export function injuryStates({hp,maxHp,nonlethal=0,constitution,stabilized=false}){
  if(Number.isFinite(constitution)&&constitution<=0 || maxHp>0&&hp<=-(maxHp/2))return ["Dead"];
  if(hp<0)return [stabilized?"Stable":"Dying","Unconscious"];
  if(hp===0)return nonlethal>0?["Disabled","Unconscious"]:["Disabled"];
  if(nonlethal>hp)return ["Unconscious"];
  if(nonlethal===hp)return ["Staggered"];
  return [];
}
export function resolveAttackDamage(s,components,{nonlethal=false,customResistances=[]}={}){
 const hp=finite(s.hp),maxHp=finite(s.hpMax);
 const oldNonlethal=accumulatedNonlethal(maxHp,s.hpNonlethal);
 const result=netAttackDamage(components,{dr:s.dr,resistances:s.resistances,customResistances});
 const constitution=s.attributes?.con?.value;
 const newHp=nonlethal?hp:hp-result.total, newNonlethal=oldNonlethal+(nonlethal?result.total:0);
 const massiveDamage=!nonlethal&&result.total>=50&&!injuryStates({hp:newHp,maxHp,constitution}).includes("Dead");
 return {...result,newHp,newNonlethal,massiveDamage,states:injuryStates({hp:newHp,maxHp,nonlethal:newNonlethal,constitution}),update:nonlethal?{"system.hpNonlethal":maxHp-newNonlethal}:{"system.hp":newHp}};
}
export function healDamage(s,{kind="manual",amount=0,hours=0}={}){
 const hp=finite(s.hp),maxHp=finite(s.hpMax),level=Math.max(0,Math.trunc(finite(s.level??1)));
 const rawNonlethal=accumulatedNonlethal(maxHp,s.hpNonlethal);
 if(!["manual","magical","night","bed","nonlethal"].includes(kind))throw new Error("Invalid healing method.");
 const natural=["night","bed","nonlethal"].includes(kind);
 if(natural && String(s.race).trim().toLowerCase()==="cyborg")return {restored:0,healedNonlethal:0,stable:false,blocked:"Cyborgs cannot heal naturally (p. 31).",update:{}};
 const requested=kind==="night"?level:kind==="bed"?2*level:kind==="nonlethal"?0:int(amount,"Healing amount");
 const restored=Math.max(0,Math.min(requested,maxHp-hp));
 const healedNonlethal=Math.min(rawNonlethal,kind==="magical"?restored:kind==="nonlethal"?int(hours,"Hours")*level:0);
 const update={};
 if(restored)update["system.hp"]=hp+restored;
 if(healedNonlethal)update["system.hpNonlethal"]=maxHp-rawNonlethal+healedNonlethal;
 return {restored,healedNonlethal,stable:hp<0&&restored>0,update};
}
export function stabilizationStep(s,die){
 int(die,"d100 result",{min:1,max:100});
 if(!injuryStates({hp:s.hp,maxHp:s.hpMax,constitution:s.attributes?.con?.value}).includes("Dying"))throw new Error("The character must be dying.");
 return die<=10?{stabilized:true,hp:s.hp}:{stabilized:false,hp:s.hp-1};
}
export function takeOnCheck(kind,take,bonus){
 const options={initiative:[10],defense:[10,15,20],parry:[10]};
 if(!options[kind]?.includes(take))throw new RangeError("That fixed result is not allowed for this check.");
 const consequence=kind==="defense"&&take===15?"−5 on all attacks during your next turn."
  :kind==="defense"&&take===20?"No attacks during your next turn. This is not a natural 20."
  :kind==="parry"?"Spend one attack from your next turn for this parry.":"";
 return {take,total:take+finite(bonus),consequence};
}
export function saveEffect(die,total,dc){
 int(die,"d20 result",{min:1,max:20});int(dc,"Save DC");
 if(!Number.isFinite(total))throw new RangeError("Missing save total.");
 if(die===1||total<dc)return "full";
 return total-dc>=20?"none":"partial";
}
export const iterativeOffsets=rank=>Array.from({length:1+[6,11,16].filter(n=>finite(rank)>=n).length},(_,index)=>index ? -5*index : 0);
