import * as rules from "./creation-rules.mjs";
import {ATTRIBUTE_KEYS,SIZES} from "./catalog.mjs";
import {DISADVANTAGES,FEATS,featPrereqIssues} from "./creation-feats.mjs";

const {RACE,CLASSES,CAREERS,ALIGN,SKY,KNOWLEDGE,IMPLANTS,PRIMARY,ATTR_ORDER,levelOf,budget,baseCap,skillsFor,sizesFor,racial,buildCharacter,validateCharacter,chooseStartingItem,featState}=rules;

const first=["Tavian","Sera","Milo","Nera","Ivo","Kestrel","Anwen","Bran","Rumi","Sable"];
const last=["Reefward","Tideglass","Coralchain","Saltwick","Moonwake","Duskfin","Driftrow","Stormreed","Keelmark","Gullswell"];
const epithets=["the Wayfinder","the Watchkeeper","of the Outer Reef","of the Saffron Sea","of the Grey Lantern","of the First Watch","of the Foam Road","of the Lantern Fleet","of the Low Tides","of the Dawn Watch"];
const harbors=["Cindermist Harbor","Gullhook Bay","Roseglass Island","Mooncliff","Kettlewick","Starling Key","Lantern Reach","Northwake Quay","Saffron Sound","Shale Reef"];
const past=[
 "made a name by working through a storm that grounded the rest of the harbor",
 "learned the trade on an unmarked ferry whose crew never turned away a castaway",
 "spent a season keeping a remote harbor open after its lighthouse failed",
 "earned a first share of prize money and quietly sent most of it home",
 "once talked two rival crews into a truce long enough to pull survivors from a wreck",
 "got an unexpected start after a mentor disappeared with the crew's logbook",
 "built a reputation on a route most crews would only sail at noon",
 "left port after a bad commission put the wrong people in debt",
 "lost a berth standing up for a young deckhand and never regretted it",
 "changed crews after an expedition came home with nobody willing to explain the empty cabins"
];
const ambitions=[
 "now wants to recover a friend's old chart before it reaches a collector.",
 "still owes a favor to the quiet crew who offered a bunk at the right moment.",
 "will not leave a port without checking the names on its missing-crew board.",
 "hopes to find the hand that keeps drawing the same strange signal in harbor ledgers.",
 "is saving for a home base where misfit crews can make repairs without questions.",
 "plans to return a sealed letter that has followed them across three oceans.",
 "collects rumors about a floating market that appears only once a year.",
 "keeps a promise to look for an old shipmate whenever the weather turns.",
 "carries an unopened parcel marked with the next port's tide times.",
 "seeks the truth behind a warning carved into the underside of an old dock."
];
const work={
 "Bounty Hunter":"keeps a record of every commission and the stories that never made it onto the posters",
 Chef:"learned to stretch the last barrel of provisions without letting the crew notice",
 Doctor:"can put together a sickbay almost anywhere the sea stays still for a moment",
 Marine:"knows which harbor rules keep people safe and which captains simply like rules",
 Musician:"learned to read a crew's mood before deciding what tune to play",
 Navigator:"takes a second bearing whenever the chart and the waves disagree",
 Pirate:"believes a crew is only as good as the promises it keeps after a prize is divided",
 Scientist:"keeps more field notes than spare clothes",
 Shipwright:"can tell which part of a ship needs mending before anyone agrees it is making a noise"
};
const skillBias={
 "Bounty Hunter":["senseMotive","gatherInformation","trapping","spot","hide"],
 Chef:["cooking","perform","search","research"],Doctor:["heal","senseMotive","research","diplomacy"],
 Marine:["sailing","diplomacy","gatherInformation","intimidate","knowledgeHistory"],
 Musician:["perform","listen","diplomacy","sleightOfHand"],Navigator:["navigation","sailing","spot","knowledgeNature"],
 Pirate:["sailing","appraise","gatherInformation","balance"],Scientist:["invent","research","appraise"],Shipwright:["engineering","invent","sailing","sleightOfHand"]
};
const classAttack={Brawler:"uatk",Marksman:"ratk",Rogue:"watk",Specialist:"watk",Swordsman:"watk",Warrior:"watk"};
const disadvantagePool=["ambitious","bad-luck","brash","consuming-hobby","covetous","cynic","fixation","greedy","gullible","habitual-liar","jealousy","lack-of-orientation","mortal-enemy","needy","nightmares","oath-of-revenge","pretentious","rebellious","reckless-gambler","rival","scarred","secret","stoic","vain","wanted"]
  .filter(id=>DISADVANTAGES.some(x=>x.id===id));
const NPC_DEFAULT_LEVELS=[1,1,1,2,2,3,4,5,6,8];
const own=(o,k)=>Object.hasOwn(o,k);
const list=x=>Array.isArray(x)?x.filter(x=>x!==""):(x==null||x===""?[]:[x]);
const has=(d,k)=>d[k]!=null && (typeof d[k]!=="string"||d[k].trim()!=="");
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function rngFor(index,attempt=0) {
  let s=(Math.imul(index+1,0x9E3779B1)^Math.imul(attempt+1,0x6C078965))>>>0;
  return ()=>{
    s=(s+0x6D2B79F5)>>>0;
    let t=Math.imul(s^(s>>>15),1|s);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
const shuffled=(xs,rng)=>xs.map(x=>[rng(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const pickWeighted=(xs,weight,rng)=>pick(xs.flatMap(x=>Array(Math.max(1,weight(x))).fill(x)),rng);
function fill(original,eligible,count,rng,preferred=[],label="Selections") {
  const values=[...new Set(list(original))];
  if(values.length>count || values.some(x=>!eligible.includes(x))) throw Error(label+" do not fit the selected rules.");
  const pool=eligible.filter(x=>!values.includes(x));
  while(values.length<count && pool.length) {
    const next=pickWeighted(pool,x=>preferred.includes(x)?4:1,rng);
    values.push(next);pool.splice(pool.indexOf(next),1);
  }
  if(values.length!==count) throw Error("Not enough valid "+label.toLowerCase()+".");
  return values;
}

function profileText(index,d) {
  const a=index%10,b=Math.floor(index/10)%10,c=Math.floor(index/100);
  if(!has(d,"name")) d.name=first[a]+" "+last[b]+" "+epithets[c];
  if(!has(d,"island")) d.island=harbors[(b+c)%harbors.length];
  if(!has(d,"biography")) {
    const career=d.career==="Marine"?"Marine":d.career.toLowerCase();
    const role=career==="Marine"?"a Marine":"a "+career;
    d.biography="A "+d.class.toLowerCase()+" from "+d.island+" "+past[a]+". As "+role+", they "+work[d.career]+". Long after that first voyage, they "+ambitions[(b+c)%ambitions.length]+" A friend would call them "+["tenacious","observant","restless","loyal","earnest","careful","curious","bold","patient","wary"][c]+".";
  }
}

function chooseProfile(input,d,rng) {
  if(!has(d,"alignment")) d.alignment=pick(Object.keys(ALIGN),rng);
  const forcedRace=has(input,"originRace")||list(input.implants).length?"Cyborg":has(input,"subrace")?"Sky Tribesman":"";
  if(forcedRace && has(input,"race") && input.race!==forcedRace)
    throw Error("The selected racial options do not fit "+input.race+".");
  if(!has(d,"race")) {
    let choices=forcedRace?[forcedRace]:Object.keys(RACE);
    if(has(d,"size")&&!forcedRace) choices=choices.filter(r=>r==="Cyborg" || sizesFor({race:r}).includes(d.size));
    if(d.traitSex==="male") choices=choices.filter(r=>r!=="Kuja");
    d.race=pick(choices,rng);
  }
  if(d.race==="Cyborg"&&!has(d,"originRace")) {
    const origins=Object.keys(RACE).filter(r=>r!=="Cyborg"&&(!has(d,"size")||sizesFor({race:r}).includes(d.size)));
    d.originRace=pick(origins,rng);
  }
  if(!has(d,"size")) d.size=pick(sizesFor(d),rng);
  if(d.race==="Sky Tribesman"&&!has(d,"subrace")) d.subrace=pick(Object.keys(SKY),rng);
  if(d.race==="Merfolk"&&!has(d,"traitSex")) d.traitSex=pick(["male","female"],rng);
  if(d.race==="Kuja"&&!has(d,"traitSex")) d.traitSex="female";
  if(!has(d,"class")) d.class=pick(Object.keys(CLASSES),rng);
  if(!has(d,"career")) d.career=list(input.knowledge).length?"Scientist":pick(Object.keys(CAREERS),rng);
  if(list(input.knowledge).length && d.career!=="Scientist") throw Error("Selected Knowledge specialties require the Scientist career.");
  if(d.career==="Scientist") {
    d.knowledge=fill(d.knowledge,KNOWLEDGE,2,rng,[],"Scientist Knowledge specialties");
  }
}

function fillImplants(d,n,rng) {
  if(d.race!=="Cyborg") return;
  const need=1+Math.floor(n/4);
  const listAll=IMPLANTS.map(x=>x.id);
  const impl=new Set(list(d.implants));
  const prereq=rules.IMPLANT_REQ??{};
  function add(id,seen=new Set()) {
    if(!listAll.includes(id)||seen.has(id)) throw Error("Unknown or circular Cyborg implant: "+id+".");
    if(prereq[id]) add(prereq[id],new Set([...seen,id]));
    impl.add(id);
  }
  for(const id of impl) add(id);
  const available=shuffled(listAll,rng);
  while(impl.size<need && available.length) {
    const id=available.pop();
    if(impl.has(id) || (prereq[id]&&!impl.has(prereq[id]))) continue;
    add(id);
    // A just-added prerequisite may make earlier skipped implants eligible.
    if(impl.size<need) for(const option of listAll) {
      if(!impl.has(option)&&prereq[option]===id&&!available.includes(option)) available.unshift(option);
    }
  }
  if(impl.size!==need) throw Error("At this level the selected Cyborg profile cannot be completed with the available implants.");
  d.implants=[...impl];
}

function fillAttributes(d,input,type,rng) {
  const n=levelOf(d,type), available=budget(d,n), top=baseCap(n);
  const levelBonus=Math.floor(Math.min(20,n)/10);
  const size=SIZES[d.size]??{};
  const race=racial(d).bonuses;
  const values=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,has(input,"base_"+k)?Number(input["base_"+k]):8]));
  const fixed=new Set(ATTRIBUTE_KEYS.filter(k=>has(input,"base_"+k)));
  if(Object.values(values).some(v=>!Number.isSafeInteger(v)||v<1||v>top)) throw Error("A fixed base attribute is not valid at this level.");
  const order=ATTR_ORDER[d.class]??ATTRIBUTE_KEYS;
  const clauses=rules.CLASS_REQ?.[d.class]??[];
  const requiredBase=([k,min])=>Math.max(1,min-levelBonus-(size[k]??0)-(race[k]??0));
  const attainable=x=>values[x[0]]>=requiredBase(x)||(!fixed.has(x[0])&&requiredBase(x)<=top);
  const compatible=clauses.filter(attainable);
  if(clauses.length&&(d.class==="Warrior"?compatible.length!==clauses.length:!compatible.length)) throw Error("The fixed attributes do not meet the prerequisites for "+d.class+".");
  const already=compatible.filter(x=>values[x[0]]>=requiredBase(x));
  const requirements=d.class==="Warrior"?compatible:compatible.length?[pick(already.length?already:compatible,rng)]:[];
  const lockedMin=Object.fromEntries(requirements.map(([k,min])=>[k,requiredBase([k,min])]));
  for(const [k,min] of Object.entries(lockedMin)) values[k]=Math.max(values[k],min);
  const spent=()=>sum(Object.values(values))-8*ATTRIBUTE_KEYS.length;
  const canExceed=()=>sum(Object.values(values).map(v=>Math.max(0,v-16)))<budget(d,n)-budget(d,1);
  function bias(k){return Math.max(1,6-order.indexOf(k));}
  while(spent()>available) {
    const candidates=order.filter(k=>!fixed.has(k)&&values[k]>(lockedMin[k]??1));
    if(!candidates.length) throw Error("The fixed attribute scores exceed the point budget.");
    values[pickWeighted(candidates,k=>7-bias(k),rng)]--;
  }
  const ceiling=Math.min(top,16+budget(d,n)-budget(d,1));
  while(spent()<available) {
    const candidates=order.filter(k=>!fixed.has(k)&&values[k]<ceiling&&(values[k]<16||canExceed()));
    if(!candidates.length) break;
    values[pickWeighted(candidates,bias,rng)]++;
  }
  for(const k of ATTRIBUTE_KEYS) if(!fixed.has(k)) d["base_"+k]=values[k];
}

function defaultProficiency(input,items,key) {
  const gear=new Set(list(input.gear));
  const options=items.map(chooseStartingItem).filter(row=>row && gear.has(row.id) && row.src.type==="weapon" && Number(row.src.system[key])>0);
  return options[0]?.name ?? (key==="melee"?"Dagger":"Sling");
}
function safeFeats(d,type,rng) {
  const state=featState(d,type);
  const known=new Set(["alertness","athletic","persuasive","stealthy","toughness"]);
  const classScoped=FEATS.filter(f=>f.source===d.class||f.source===d.career);
  const limit=type==="character"?5:Math.min(12,rules.featCap(state.level));
  const options=shuffled([...classScoped,...FEATS.filter(f=>known.has(f.id))],rng);
  const picked=[];
  for(let pass=0;pass<2&&picked.length<limit;pass++)for(const f of options) {
    if(picked.length>=limit)break;
    if(picked.includes(f.id)||f.prereq==null||featPrereqIssues(f,{...state,selected:picked}).length)continue;
    if(!validateCharacter({...d,feats:[...picked,f.id]},type,[],3).length)picked.push(f.id);
  }
  return picked;
}

function matchingGear(d,items,rng,type){
  const attribute=featState(d,type).attributes;
  const all=items.map(chooseStartingItem).filter(row=>row&&!row.src.flags?.["ocean-sovereigns-d20"]?.vehicleWeapon&&(!Number(row.src.system?.reqStr)||attribute.str>=Number(row.src.system.reqStr)));
  const selected=[];
  let left=100000;
  const score=(r,kind)=>{
    const text=String(r.src.system?.category??"")+" "+r.name;
    if(kind==="weapon"){
      if(d.class==="Marksman")return /ranged|flintlock|bow|sling/i.test(text)?8:1;
      if(d.class==="Swordsman")return /sword|katana|cutlass|sabre|rapier/i.test(text)?8:1;
      if(d.class==="Brawler")return /martial|gauntlet|knuckles/i.test(text)?8:1;
      if(d.class==="Rogue")return /light|dagger/i.test(text)?6:1;
      if(d.class==="Warrior")return /melee|shield|axe|hammer/i.test(text)?6:1;
    }
    if(kind==="armor")return /light|leather|buckler/i.test(text)?4:1;
    if(kind==="equipment")return text.toLowerCase().includes(d.career.toLowerCase())?14:/kit/i.test(text)?2:3;
    return 2;
  };
  for(const kind of ["weapon","armor","equipment"]){
    const choices=all.filter(x=>x.src.type===kind&&x.price<=left);
    if(!choices.length)continue;
    const row=pickWeighted(choices,x=>score(x,kind),rng);
    selected.push(row.id);left-=row.price;
  }
  return selected;
}
/**
 * Deterministic suggestion, not a document write. Missing draft inputs may vary;
 * explicit values are fixed (including validated optional items/feats).
 */
export function characterVariant(draft={},type="character",index=0,items=[]) {
  if(!["character","npc"].includes(type)) throw Error("Unknown character type.");
  if(!Number.isInteger(index)||index<0||index>=1000) throw RangeError("Character variant index must be between 0 and 999.");
  if(type==="character"&&has(draft,"level")&&Number(draft.level)!==1) throw Error("A newly created player character starts at level 1.");
  for(const [key,allowed] of [["race",RACE],["class",CLASSES],["career",CAREERS],["alignment",ALIGN],["subrace",SKY]]) {
    if(has(draft,key)&&!own(allowed,draft[key])) throw Error("Unknown "+key+": "+draft[key]+".");
  }
  let importantError="";
  for(let attempt=0;attempt<96;attempt++){
    const rng=rngFor(index,attempt);
    const d={...draft};
    // Arrays/objects are read, never mutated in place.
    try{
      if(type==="npc"&&!has(d,"level")) d.level=pick(NPC_DEFAULT_LEVELS,rng);
      const n=levelOf(d,type);
      if(!Number.isInteger(n)||n<1||n>99) throw Error("The NPC level must be between 1 and 99.");
      chooseProfile(draft,d,rng);
      if(!own(RACE,d.race)||!own(CLASSES,d.class)||!own(CAREERS,d.career)) throw Error("No compatible race, class and career could be selected.");
      if(!sizesFor(d).includes(d.size)) throw Error("The selected size does not match the race.");
      profileText(index,d);
      fillImplants(d,n,rng);
      fillAttributes(d,draft,type,rng);
      if(!has(d,"mainAttack")) d.mainAttack=classAttack[d.class];
      d.favPrimary=fill(d.favPrimary,Object.keys(PRIMARY),4,rng,[d.mainAttack,"def","initiative"],"Favored Primary Skills");
      d.favSecondary=fill(d.favSecondary,skillsFor(d),d.race==="Human"?7:6,rng,skillBias[d.career]??[],"Favored Secondary Skills");
      if(!has(d,"gear")){
        const gear=matchingGear(d,items,rng,type);
        if(gear.length)d.gear=gear;
      }
      if(!has(d,"prof_watk")) d.prof_watk=defaultProficiency(d,items,"melee");
      if(!has(d,"prof_ratk")) d.prof_ratk=defaultProficiency(d,items,"range");
      const dislikes=list(d.disadvantages);
      const minimum=type==="character"?3:has(draft,"disadvantages")?dislikes.length:1;
      if(dislikes.some(id=>!DISADVANTAGES.some(x=>x.id===id))) throw Error("Unknown disadvantage in the draft.");
      if(dislikes.length<minimum) {
        const eligible=[...new Set([...dislikes,...disadvantagePool])];
        d.disadvantages=fill(dislikes,eligible,minimum,rng,[],"Disadvantages");
      }
      if(!has(draft,"feats")) d.feats=safeFeats(d,type,rng);
      buildCharacter(d,type,items);
      return d;
    } catch (error) {
      if(!importantError || importantError.startsWith("No compatible") || importantError==="The selected size does not match the race.") importantError=String(error.message??error);
      // A completely locked attribute profile cannot be improved by rerolling stats.
      if(has(draft,"race")&&has(draft,"class")&&has(draft,"career")&&has(draft,"size")&&ATTRIBUTE_KEYS.every(k=>has(draft,"base_"+k))
        && /fixed (base )?attribute|prerequisites|point budget/i.test(String(error.message??error))) break;
    }
  }
  throw Error("No rule-valid variant matches the draft. "+importantError);
}
