import {BRAWLER_DAMAGE} from "./catalog.mjs";
const finite=(x,f=0)=>x==null||x===""?f:Number.isFinite(+x)?+x:f;
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const num=(x,f=0)=>Math.trunc(finite(x,f));
const lower=x=>String(x??"").trim().toLowerCase();
const signed=x=>x<0?String(x):"+"+x;
export const iterativeAttacks=rank=>1+[6,11,16].filter(n=>rank>=n).length;

/** Deliberately parses only plain additive dice. Never evaluates input as code. */
export function averageDice(text,unarmed=0){
  const exp=String(text??"").trim().toLowerCase().replace(/\bu\.?s\.?(?![a-z])/g,String(unarmed)).replace(/\s/g,"");
  if(!/^[+\-]?(?:\d{1,2}d\d{1,3}|\d+(?:\.\d+)?)(?:[+\-](?:\d{1,2}d\d{1,3}|\d+(?:\.\d+)?))*$/.test(exp))return null;
  let out=0;
  for(const [,sign,a,b,c] of exp.matchAll(/([+-]?)(?:(\d{1,2})d(\d{1,3})|(\d+(?:\.\d+)?))/g)){
    if(a&&(Number(a)<1||Number(b)<2))return null;
    out+=(sign==="-"?-1:1)*(a?Number(a)*(Number(b)+1)/2:Number(c));
  }
  return Number.isFinite(out)?Math.max(0,out):null;
}
const armorOn=actor=>Array.from(actor?.items??[]).some(i=>i.type==="armor"&&i.system?.equipped&&/medium|heavy|mittel|schwer/i.test([i.system.armorType,i.system.type,i.system.category].join(" ")));
const isRanged=item=>/ranged|fernkampf/i.test(item.system?.category??"")||(Number(item.system?.range)>0&&Number(item.system?.melee)<=0);
const isMartial=item=>/martial|kampfkunst/i.test(item.system?.category??"");
export function partySnapshot(actor,options={}){
  const s=actor?.system??{}, rows=s.primarySkills??s.skills?.primary??{}, level=clamp(num(s.level,1),1,99);
  const roll=actor?.getRollData?.()??{};
  const maxHp=finite(typeof s.hp==="object"?s.hp.max:s.hpMax,0);
  const hp=finite(typeof s.hp==="object"?s.hp.value:s.hp,maxHp);
  const dex=finite(s.attributes?.dex?.mod),int=finite(s.attributes?.int?.mod),str=finite(s.attributes?.str?.mod);
  const defense=finite(roll.skill_def,s.generated?finite(s.defenseBonus):num(rows.def?.rank)+Math.max(dex,int)+num(rows.def?.extra));
  const brawler=lower(s.class)==="brawler"&&!armorOn(actor);
  const brawlerDice=brawler?BRAWLER_DAMAGE[clamp(level,1,BRAWLER_DAMAGE.length)-1]:"1d3";
  const fists=averageDice(brawlerDice)??2;
  const fistMod=brawler?finite(s.attributes?.[rows.uatk?.attribute?.primary]?.mod,str):str;
  const fallback={weapon:"Unarmed Strike",attack:finite(roll.skill_uatk,num(rows.uatk?.rank)+fistMod+num(rows.uatk?.extra)),damage:Math.max(1,fists+fistMod),damageFormula:brawlerDice+signed(fistMod),criticalRange:20,criticalMultiplier:2,rank:num(rows.uatk?.rank),damageType:"physical"};
  const items=Array.from(actor?.items??[]).filter(i=>i.type==="weapon"&&!i.getFlag?.("ocean-sovereigns-d20","vehicleWeapon")&&finite(i.system?.reqStr)<=finite(s.attributes?.str?.value,99)&&finite(i.system?.quantity,1)>0);
  const equipped=items.filter(i=>i.system?.equipped);
  const usable=(equipped.length?equipped:items).flatMap(item=>{
    const data=item.system??{}, ranged=isRanged(item), martial=isMartial(item), skill=ranged?"ratk":martial?"uatk":"watk";
    const formula=String(data.dmg||data.damage||"").replace(/\bu\.?s\.?(?![a-z])/gi,brawlerDice);
    const avg=averageDice(formula);
    if(!(avg>0))return [];
    const attack=finite(options.weaponAttack?.(item,actor),finite(roll["skill_"+skill]));
    const bonus=finite(options.weaponDamageBonus?.(item,actor));
    return [{weapon:item.name,attack,damage:Math.max(1,avg+bonus),damageFormula:formula+signed(bonus),criticalRange:clamp(num(String(data.critRng??"20").match(/\d+/)?.[0],20),16,20),criticalMultiplier:clamp(num(String(data.critDmg??"x2").match(/\d+/)?.[0],2),1,4),rank:num(rows[skill]?.rank),
      damageType:lower(data.damageType)||"physical",ranged}];
  });
  const held=usable.sort((a,b)=>(b.attack+.75*b.damage)-(a.attack+.75*a.damage))[0]??fallback;
  const exceptional=Array.from(actor?.items??[]).some(i=>["devilFruit","power"].includes(i.type));
  const warnings=[];
  if(items.length&&!equipped.length&&held!==fallback)warnings.push("Uses the best readable carried weapon; none was marked equipped.");
  if(!usable.length&&items.length)warnings.push("No supported weapon dice were readable; uses an unarmed estimate.");
  if(exceptional)warnings.push("Fruit powers and other special abilities need a separate GM review.");
  if(!s.generated)warnings.push("Older sheet: check that its equipped weapon and derived scores reflect play.");
  const capacity=Math.max(0,maxHp||hp);
  return {id:actor.id,name:actor.name,level,hp:options.rested?capacity:clamp(hp,0,capacity),maxHp:capacity,
    dr:Math.max(0,finite(s.dr)),defense,initiative:finite(roll.initiativeBonus,finite(s.initiativeBonus)),resistances:{...s.resistances},...held,attacks:iterativeAttacks(held.rank),warnings};
}
export function normalizeManual(source,i,rested=false){
  const name=String(source.name??"").trim();
  const read=(key,min,max,integer=true)=>{
    const x=source[key]==null||source[key]===""?NaN:+source[key];
    if(!Number.isFinite(x)||x<min||x>max||integer&&!Number.isInteger(x))throw Error(`Manual PC ${i+1}: ${key} must be ${integer?"a whole number":"a number"} from ${min} to ${max}.`);
    return x;
  };
  if(!name)throw Error(`Manual PC ${i+1}: enter a name.`);
  const hp=read("hp",0,9999),maxHp=read("maxHp",1,9999);
  if(hp>maxHp)throw Error(`${name}: current HP cannot exceed maximum HP.`);
  return {id:"manual-"+i,name,level:read("level",1,99),hp:rested?maxHp:hp,maxHp,
    dr:read("dr",0,99),attack:read("attack",-50,100),defense:read("defense",-50,100),initiative:source.initiative==null?0:read("initiative",-50,100),damage:read("damage",0.5,999,false),attacks:read("attacks",1,4),
    damageType:lower(source.damageType)||"physical",weapon:"Manual Entry",warnings:[]};
}
