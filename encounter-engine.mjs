import {buildRosterNpc,npcRoles,factionProfiles,ENCOUNTER_MAX_LEVEL} from "./faction-npcs.mjs";

/**
 * This is a relative tuning aid, not an official challenge-rating system.
 * Only the opposed attack/damage layer is based directly on pp.152,170,174–176.
 * No assumed critical damage, feats in combat, positioning, turns spent moving,
 * ammo/reload, allies, resistance, damage-over-time or other conditions.
 */
export const ENC_DIFFICULTIES=Object.freeze([
  {id:"trivial",label:"Trivial",target:0.18},
  {id:"easy",label:"Easy",target:0.42},
  {id:"standard",label:"Standard",target:0.75},
  {id:"hard",label:"Hard",target:1.13},
  {id:"deadly",label:"Deadly",target:1.70}
].map(Object.freeze));
const heuristicNotes=Object.freeze([
 "Planning estimate only, not an official challenge rating or XP award. Role abilities, positioning, movement, reload, critical damage and nonphysical resistances are not simulated.",
 "Expected damage assumes all listed attacks are available, ordinary opposed Defense rolls, and physical DR applied to each hit. Spells, area damage and unusual action economy need manual review."
]);
const maxPartySize=40;
const maxEnemySize=40;
const bound=(n,min,max)=>Math.min(max,Math.max(min,n));
const avg=nums=>nums.length ? nums.reduce((a,b)=>a+b,0)/nums.length : 0;
const sum=nums=>nums.reduce((a,b)=>a+b,0);
const own=(o,k)=>Object.hasOwn(o,k);
const normalizeLabel=s=>String(s??"").trim().toLowerCase();
const num=(v,d=0)=>Number.isFinite(Number(v)) ? Number(v) : d;

/** The system’s natural 1/20 attack/defense cases and attacker-favored ties.
 * Attacker's natural 1 fails, including simultaneous 1s; an attacking 20
 * hits, including simultaneous 20s (critical confirmation/damage not modeled).
 */
const odds=new Map();
export function opposedHitProbability(attackBonus,defenseBonus) {
  if(!Number.isFinite(attackBonus)||!Number.isFinite(defenseBonus)) throw TypeError("Attack and Defense bonuses must be finite numbers.");
  const delta=bound(Math.floor(attackBonus-defenseBonus),-18,18);
  if(!odds.has(delta)) {
    let successes=0;
    for(let attack=1;attack<=20;attack++)for(let defense=1;defense<=20;defense++) {
      if(attack===1) continue;
      if(attack===20||defense===1||(defense!==20&&attack+delta>=defense))successes++;
    }
    odds.set(delta,successes/400);
  }
  return odds.get(delta);
}

const attackPenaltyOffsets=count=>Array.from({length:count},(_,i)=>-5*i);
export function attacksForRank(rank) {
  return 1+(rank>=6?1:0)+(rank>=11?1:0)+(rank>=16?1:0);
}
function inputNumber(value,label,{min=0,max=1000000,integer=false}={}) {
  if(value===null||value===""||!Number.isFinite(Number(value))||Number(value)<min||Number(value)>max||(integer&&!Number.isSafeInteger(Number(value))))
    throw RangeError(label+" must be "+(integer?"an integer":"a number")+" from "+min+" to "+max+".");
  return Number(value);
}
function combatant(view,i,label) {
  if(!view||typeof view!=="object")throw TypeError(label+" "+(i+1)+" is invalid.");
  const name=String(view.name??label+" "+(i+1));
  const hp=inputNumber(view.hp??view.maxHp,name+" current HP");
  const maxHp=inputNumber(view.maxHp??hp,name+" maximum HP");
  if(hp>maxHp) throw RangeError(name+" current HP exceeds maximum HP.");
  function mode(m,j=0) {
    const given=m.offsets??m.attacks??1;
    const offsets=Array.isArray(given) ? given.map((r)=>inputNumber(r,name+" attack offset",{min:-1000,max:1000}))
      : attackPenaltyOffsets(inputNumber(given,name+" attacks per round",{min:0,max:32,integer:true}));
    if(offsets.length>32) throw RangeError(name+" has too many attack offsets.");
    return {name:String(m.name??"Attack "+(j+1)),attack:inputNumber(m.attack,name+" attack bonus",{min:-100000,max:100000}),
      damage:inputNumber(m.damage,name+" average damage"),damageFormula:m.damageFormula??m.formula,damageType:m.damageType??"physical",criticalRange:m.criticalRange??m.critRange??m.critRng,
      criticalMultiplier:m.criticalMultiplier??m.critMult??m.critDmg,attacks:offsets.length,offsets};
  }
  const modes=(view.modes?.length?view.modes:[{...view,name:"Attack"}]).map(mode);
  return {id:String(view.id??name+":"+i),name,level:inputNumber(view.level??1,name+" level",{min:1,max:99,integer:true}),
    hp,maxHp,dr:inputNumber(view.dr??0,name+" damage reduction"),
    defense:inputNumber(view.defense,name+" Defense",{min:-100000,max:100000}),
    initiative:inputNumber(view.initiative??view.initiativeBonus??0,name+" Initiative",{min:-100000,max:100000}),
    resistances:view.resistances??{},
    attack:modes[0].attack,damage:modes[0].damage,attacks:modes[0].attacks,modes};
}
const distributions=new Map();
function plainDamageDistribution(formula){
  const key=String(formula??"").replace(/\s/g,"").toLowerCase();
  if(distributions.has(key)) return distributions.get(key);
  if(!/^[+-]?(?:\d{0,2}d\d{1,3}|\d+(?:\.\d+)?)(?:[+-](?:\d{0,2}d\d{1,3}|\d+(?:\.\d+)?))*$/.test(key)||key.length>100)return null;
  let constant=0,width=0;
  const dice=[];
  for(const [,sign,numOf,size,flat] of key.matchAll(/([+-]?)(?:(\d{0,2})d(\d{1,3})|(\d+(?:\.\d+)?))/gi)){
    const factor=sign==="-"?-1:1;
    if(size==null){constant+=factor*Number(flat);continue;}
    const count=numOf===""?1:Number(numOf),sides=Number(size);
    width+=count*sides;
    if(count<1||sides<2||width>250)return null;
    for(let i=0;i<count;i++)dice.push([factor,sides]);
  }
  let values=new Map([[constant,1]]);
  for(const [sign,sides] of dice) {
    const next=new Map();
    for(const [damage,chance] of values)for(let die=1;die<=sides;die++) {
      const row=damage+sign*die;
      next.set(row,(next.get(row)??0)+chance/sides);
    }
    values=next;
  }
  const exactZero=!dice.length&&constant===0;
  const result=[...values].map(([damage,chance])=>[exactZero?0:Math.max(1,damage),chance]);
  if(distributions.size>=2000)distributions.clear();
  distributions.set(key,result);
  return result;
}
export function averageDamageAfterReduction(formula,average,reduction=0) {
  const distribution=plainDamageDistribution(formula);
  return distribution
    ? sum(distribution.map(([damage,chance])=>Math.max(0,damage-reduction)*chance))
    : Math.max(0,average-reduction);
}
function damageOnHit(mode,target) {
  const reduction=normalizeLabel(mode.damageType)==="physical"?target.dr:0;
  return averageDamageAfterReduction(mode.damageFormula,mode.damage,reduction);
}

function damageToTarget(attacker,target) {
  return attacker.modes.reduce((best,m)=>{
    const onHit=damageOnHit(m,target);
    if(!onHit||!m.offsets.length)return best;
    const probabilities=m.offsets.map(offset=>opposedHitProbability(m.attack+offset,target.defense));
    const damage=onHit*sum(probabilities);
    // Probability of downing this target in a round using the attack's fixed
    // average damage per hit. A useful spike signal, not the damage distribution.
    const need=Math.ceil(target.hp/onHit);
    let knockdown=0;
    if(need<=probabilities.length){
      const buckets=Array(probabilities.length+1).fill(0);buckets[0]=1;
      for(let i=0;i<probabilities.length;i++){
        const p=probabilities[i];
        for(let hits=i+1;hits>=0;hits--) buckets[hits]=buckets[hits]*(1-p)+(hits?buckets[hits-1]*p:0);
      }
      knockdown=sum(buckets.slice(need));
    }
    return damage>best.damage || (damage===best.damage&&knockdown>best.knockdown) ? {damage,knockdown} : best;
  },{damage:0,knockdown:0});
}
function labelFor(score) {
  // Geometric midpoints between targets give consistent ratio bands.
  for(let i=0;i<ENC_DIFFICULTIES.length-1;i++)
    if(score < Math.sqrt(ENC_DIFFICULTIES[i].target*ENC_DIFFICULTIES[i+1].target)) return ENC_DIFFICULTIES[i].id;
  return ENC_DIFFICULTIES.at(-1).id;
}
function pairMemo() {
  const matchups=new WeakMap();
  return (attacker,target)=>{
    let row=matchups.get(attacker);
    if(!row){row=new WeakMap();matchups.set(attacker,row);}
    if(!row.has(target))row.set(target,damageToTarget(attacker,target));
    return row.get(target);
  };
}
function estimateNormalized(party,enemies,match=damageToTarget) {
  const partyHp=sum(party.map(x=>x.hp)), enemyHp=sum(enemies.map(x=>x.hp));
  const enemyDamage=enemies.map(e=>party.map(p=>match(e,p)));
  const partyDamage=party.map(p=>enemies.map(e=>match(p,e)));
  const partyDpr=sum(partyDamage.map(row=>avg(row.map(x=>x.damage))));
  const enemyDpr=sum(enemyDamage.map(row=>avg(row.map(x=>x.damage))));
  const partyCannotDamageEnemyCount=enemies.filter((_,i)=>partyDamage.every(row=>row[i].damage===0)).length;
  const partyMembersImmune=party.filter((_,i)=>enemyDamage.every(row=>row[i].damage===0)).length;
  const partyRoundsToDefeat=enemyDpr && !partyMembersImmune ? partyHp/enemyDpr : null;
  const enemyRoundsToDefeat=partyDpr && !partyCannotDamageEnemyCount ? enemyHp/partyDpr : null;
  const peakEnemyBurst=Math.max(0,...enemyDamage.flatMap(row=>row.map(x=>x.knockdown)));
  const oneRoundFocus=Math.max(0,...party.map((p,i)=>sum(enemyDamage.map(row=>row[i].damage))/p.hp));
  const enemyActions=sum(enemies.map(e=>Math.max(0,...e.modes.map(m=>m.attacks))));
  const partyActions=sum(party.map(p=>Math.max(0,...p.modes.map(m=>m.attacks))));
  const actionRatio=enemyActions/Math.max(1,partyActions);
  // Clearing enemies reduces their output. Estimate that decline rather than
  // charging peak damage every round; keep one full enemy turn in short fights.
  const exposure=enemyRoundsToDefeat===null?null:Math.max(1,0.65*enemyRoundsToDefeat+0.35);
  const attrition=exposure===null ? (enemyDpr?8:0) : bound(exposure*(enemyDpr/partyHp),0,100);
  const substantialThreat=enemyDpr>0;
  const burst=substantialThreat ? 0.25*peakEnemyBurst+0.12*bound(oneRoundFocus,0,2) : 0;
  const tempo=substantialThreat ? 0.10*bound(actionRatio-1,0,2)*bound(oneRoundFocus,0,1) : 0;
  const score=attrition+burst+tempo;
  return {score,partySize:party.length,enemySize:enemies.length,partyHp,enemyHp,partyDpr,enemyDpr,
    partyRoundsToDefeat,enemyRoundsToDefeat,peakEnemyBurst,oneRoundFocus,actionRatio,attrition,
    partyCannotDamageEnemyCount,partyMembersImmune,
    canThreatenEachOther:partyDpr>0&&enemyDpr>0&&partyCannotDamageEnemyCount===0};
}
function availableParty(rows) {
  if(!Array.isArray(rows)||!rows.length||rows.length>maxPartySize)throw RangeError("Choose between 1 and "+maxPartySize+" party members.");
  const verified=rows.map((member,i)=>combatant(member,i,"Party member"));
  if(new Set(verified.map(p=>p.id)).size!==verified.length)throw Error("A party member was selected more than once.");
  const living=verified.filter(p=>p.hp>0);
  if(!living.length)throw Error("No party member has current HP remaining.");
  return {verified,living};
}
export function estimateEncounter({party,enemies}={}) {
  const {living}=availableParty(party);
  if(!Array.isArray(enemies)||!enemies.length||enemies.length>maxEnemySize)
    throw RangeError("Supply between 1 and "+maxEnemySize+" opponents.");
  const lineup=enemies.map((e,i)=>combatant(e?.profile??e,i,"Opponent")).filter(e=>e.hp>0);
  if(!lineup.length)throw Error("No opponent has HP remaining.");
  const metrics=estimateNormalized(living,lineup);
  return {estimatedDifficulty:labelFor(metrics.score),metrics,warnings:[...heuristicNotes]};
}
export function averageDiceDamage(formula) {
  const code=String(formula??"").replace(/\s+/g,"");
  if(!/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/i.test(code))return null;
  return sum((code.match(/[+-]?[^+-]+/g)??[]).map(part=>{
    const dice=/^([+-]?)(\d*)d(\d+)$/i.exec(part);
    return dice ? (dice[1]==="-"?-1:1)*Number(dice[2]||1)*(Number(dice[3])+1)/2 : Number(part);
  }));
}
const bonus=x=>num(x?.race)+num(x?.size)+sum(Array.isArray(x?.other)?x.other.map(v=>num(v)):[]);
const asArray=v=>Array.isArray(v)?v:[];
/** Compute from the same registered flat source that the sheet will reopen. */
export function encounterNpcProfile(source) {
  const s=source.system??{};
  const skills=s.primarySkills??s.skills?.primary??{};
  const modifier=k=>num(s.attributes?.[k]?.mod);
  const armors=asArray(source.items).filter(i=>i.type==="armor"&&i.system?.equipped).map(i=>i.system);
  const dexterity=Math.min(modifier("dex"),...armors.map(a=>a.dexBonus>0?a.dexBonus:Infinity));
  const defenseAttr=Math.max(dexterity,...(s.defenseMode==="dex-wis"?[]:[modifier("int")]),...(String(s.defenseMode).includes("wis")?[modifier("wis")]:[]));
  const defense=defenseAttr+num(skills.def?.rank)+num(skills.def?.extra)+bonus(s.bonuses?.def)+sum(armors.map(a=>num(a.defBonus)));
  const attacks=[];
  const base=(name,skillKey,basis,weaponBonus=0,proficiency=0,damageType="physical")=>{
    const r=skills[skillKey]??{};
    return {name,attack:num(r.rank)+num(r.extra)+modifier(r.attribute?.primary)+bonus(s.bonuses?.atk)+weaponBonus+proficiency,
      damage:basis,damageType,attacks:attacksForRank(num(r.rank))};
  };
  for(const item of asArray(source.items).filter(i=>i.type==="weapon"&&i.system?.equipped!==false)){
    const o=item.system??{}, damage=averageDiceDamage(o.dmg);
    if(damage===null||num(o.reqStr)>num(s.attributes?.str?.value)) continue;
    const category=normalizeLabel(o.category);
    const isRanged=/ranged|fernkampf/.test(category)||(!num(o.melee)&&num(o.range)>0);
    const martial=/martial|kampfkunst/.test(category);
    const attackKeys=[isRanged?"ratk":martial?"uatk":"watk",...(!isRanged&&num(o.range)>0?["ratk"]:[])];
    for(const k of attackKeys){
      const grants=s.proficiencies??[];
      const isTrained=normalizeLabel(skills[k]?.category)===normalizeLabel(item.name)
        || k==="ratk"&&grants.includes("ranged")
        || k==="uatk"&&grants.includes("martial")
        || k==="watk"&&(grants.includes("all-melee")||grants.includes("light-melee")&&/light|leicht/.test(category)
          || grants.includes("sword")&&(/sword|katana|sabre|rapier|cutlass|scimitar/.test(normalizeLabel(item.name))||normalizeLabel(o.type)==="sword"))
        || item.flags?.["ocean-sovereigns-d20"]?.proficient===true;
      const dmgMod=k==="ratk"?Math.max(modifier("dex"),modifier("wis")):/two.hand|zweih[aä]nd/.test(category)?Math.floor(1.5*modifier("str")):modifier(skills[k]?.attribute?.primary);
      attacks.push({...base(item.name+(k==="ratk"&&!isRanged?" (thrown)":""),k,damage===0?0:Math.max(1,damage+dmgMod),num(o.attackBonus),isTrained?0:-4,o.damageType??"physical"),
        damageFormula:damage===0?"0":String(o.dmg??"")+(dmgMod<0?dmgMod:"+"+dmgMod),
        criticalRange:o.critRng??o.critRange??"20",criticalMultiplier:o.critDmg??o.critMult??"x2"});
    }
  }
  const str=modifier("str");
  attacks.push({...base("Unarmed Strike","uatk",Math.max(1,2+str)),damageFormula:"1d3"+(str<0?str:"+"+str),criticalRange:"20",criticalMultiplier:"x2"});
  const best=[...attacks].sort((a,b)=>(b.damage*(b.attacks+1)+b.attack)-(a.damage*(a.attacks+1)+a.attack))[0];
  return {name:source.name,id:source.name,level:num(s.level,1),hp:num(s.hp),maxHp:num(s.hpMax,s.hp),dr:num(s.dr),defense,
    attack:best.attack,damage:best.damage,attacks:best.attacks,initiative:num(s.initiativeBonus),resistances:s.resistances??{},modes:attacks.map(a=>({...a,offsets:attackPenaltyOffsets(a.attacks)}))};
}
const canonical=(id,value)=>own(value,id)?id:Object.keys(value).find(k=>normalizeLabel(value[k].label)===normalizeLabel(id));
const hash=value=>{let h=2166136261;for(const c of String(value)) h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;};
function rolePatterns(count,seed,roles,focus) {
  if(focus)return [Array(count).fill(focus)];
  const shift=hash(seed)%roles.length;
  const rotated=roles.slice(shift).concat(roles.slice(0,shift));
  return rotated.flatMap((role,i)=>[
    [role,...Array.from({length:count-1},(_,j)=>rotated[(i+j*3+1)%roles.length])],
    // Solo and repeated-role probes preserve pure packs as well as mixed groups.
    ...(count>1 ? [Array(count).fill(role)] : [])
  ]);
}
export function encounterLevelRange(party,selection="any") {
  if(selection==="any") return {min:1,max:ENCOUNTER_MAX_LEVEL};
  if(selection==="near") {
    const levels=party.map(p=>p.level).sort((a,b)=>a-b);
    const middle=Math.floor(levels.length/2);
    const median=bound(Math.round((levels[middle]+levels[Math.floor((levels.length-1)/2)])/2),1,ENCOUNTER_MAX_LEVEL);
    return {min:bound(median-2,1,ENCOUNTER_MAX_LEVEL),max:bound(median+2,1,ENCOUNTER_MAX_LEVEL)};
  }
  const exact=inputNumber(selection,"Enemy level",{min:1,max:ENCOUNTER_MAX_LEVEL,integer:true});
  return {min:exact,max:exact};
}
function optionsFor(party,maxEnemies,range) {
  const levels=party.map(p=>p.level).sort((a,b)=>a-b);
  const median=levels[Math.floor((levels.length-1)/2)];
  const offsets=[-8,-5,-3,-2,-1,0,1,2,3,5,8,12];
  const anchors=[...new Set([range.min,range.max,median,levels[0],levels.at(-1),...offsets.map(x=>median+x)].map(x=>bound(x,range.min,range.max)))].sort((a,b)=>a-b);
  // Keep the search finite for large parties without excluding the supplied cap.
  const stride=Math.floor(maxEnemies/14)||1;
  const counts=[...new Set([1,...Array.from({length:Math.floor(maxEnemies/stride)},(_,i)=>(i+1)*stride),maxEnemies])];
  return {anchors,counts};
}
const relativeTierCost=(score,target)=>Math.abs(Math.log((score+0.025)/(target+0.025)));
export function recommendEncounter({party,difficulty="standard",faction="marines",seed=0,maxEnemies,alternativeCount=0,roleFocus="",enemyLevel="any"}={}) {
  const {verified,living}=availableParty(party);
  const selectedDifficulty=ENC_DIFFICULTIES.find(d=>d.id===normalizeLabel(difficulty));
  if(!selectedDifficulty) throw RangeError("Unknown difficulty. Choose Trivial, Easy, Standard, Hard or Deadly.");
  const factionId=canonical(faction,factionProfiles);
  if(!factionId) throw RangeError("Choose a supported faction.");
  const focus=roleFocus?canonical(roleFocus,npcRoles):"";
  if(roleFocus&&!focus)throw RangeError("Choose a supported opponent role.");
  const rolesAvailable=focus?[focus]:Object.keys(npcRoles);
  const extra=inputNumber(alternativeCount,"Alternative count",{min:0,max:36,integer:true});
  const cap=inputNumber(maxEnemies??Math.min(16,Math.max(4,living.length+4)),"Maximum enemies",{min:1,max:maxEnemySize,integer:true});
  const levelRange=encounterLevelRange(living,enemyLevel);
  const {anchors,counts}=optionsFor(living,cap,levelRange);
  const chosenProfile=factionProfiles[factionId];
  const candidates=[], cache=new Map(), match=pairMemo();
  function getCandidate(role,level) {
    const key=role+":"+level;
    if(!cache.has(key)){
      const source=buildRosterNpc(factionId,role,level);
      const profile=encounterNpcProfile(source);
      cache.set(key, {profile:combatant(profile,0,"Opponent"),role,roleLabel:npcRoles[role].label,level});
    }
    return cache.get(key);
  }
  const signatureSet=new Set();
  function screen(members) {
    const signature=JSON.stringify(members.map(x=>x.join(":")).sort());
    if(signatureSet.has(signature))return;
    signatureSet.add(signature);
    const entries=members.map(([r,n])=>getCandidate(r,n));
    if(entries.some(e=>e.profile.hp<=0))return;
    const metrics=estimateNormalized(living,entries.map(e=>e.profile),match);
    const cost=relativeTierCost(metrics.score,selectedDifficulty.target);
    candidates.push({entries,metrics,cost,signature});
  }
  // Score every exact role/level profile against the current party before
  // exploring mixed lineups near the party's range.
  for(const role of rolesAvailable)for(let level=levelRange.min;level<=levelRange.max;level++)
    screen([[role,level]]);
  for(const count of counts.filter(n=>n>1))for(const roles of rolePatterns(count,seed,rolesAvailable,focus))for(const base of anchors)for(const spread of [0,1,2,3]) {
    const members=roles.map((role,i)=>{
      const mix=spread===1?(i===0?0:-2):spread===2?(i%2===0?0:-3):spread===3?(i===0?1:-1):0;
      return [role,bound(base+(role==="captain"?2:role==="skirmisher"?-1:0)-(i>living.length?1:0)+mix,levelRange.min,levelRange.max)];
    });
    screen(members);
  }
  if(!candidates.length)throw Error("No usable opponent roster could be created.");
  // Prefer clashes that both sides can end. A one-way fight the party can
  // finish is safer than sending them against an undamageable roster simply
  // because its theoretical score looks closer to the requested difficulty.
  const usable=candidates.filter(c=>c.metrics.canThreatenEachOther);
  const clearable=candidates.filter(c=>c.metrics.partyDpr>0&&c.metrics.partyCannotDamageEnemyCount===0);
  const viable=usable.length?usable:clearable.length?clearable:candidates;
  viable.sort((a,b)=>(usable.length||clearable.length?0:a.metrics.enemyDpr-b.metrics.enemyDpr)
    ||a.cost-b.cost||a.metrics.peakEnemyBurst-b.metrics.peakEnemyBurst||a.entries.length-b.entries.length||a.signature.localeCompare(b.signature,"en"));
  function materialize(candidate) {
    const {entries,metrics}=candidate;
    const occurrences=new Map();
    const enemies=entries.map((entry,i)=>{
      const source=buildRosterNpc(factionId,entry.role,entry.level);
      const count=(occurrences.get(source.name)??0)+1;
      occurrences.set(source.name,count);
      if(count>1) source.name+=" "+count;
      return {...entry,source,profile:{...structuredClone(entry.profile),id:"encounter-"+(i+1),name:source.name}};
    });
    return {enemies,metrics};
  }
  const {enemies,metrics}=materialize(viable[0]);
  const alternatives=[];
  if(extra) {
    const seen=new Set([viable[0].signature]);
    const take=(p)=>{
      if(p&&!seen.has(p.signature)&&alternatives.length<extra) {
        seen.add(p.signature);
        alternatives.push(materialize(p));
      }
    };
    const close=(a,b)=>a.cost-b.cost||a.entries.length-b.entries.length||a.signature.localeCompare(b.signature,"en");
    // Reserve room for nearby encounters, headcount variants, and threshold
    // probes. Some only threaten through damage variance/crit, and should not
    // be silently discarded by the approximate first pass.
    const all=[...candidates].sort(close);
    const nearby=all.filter(x=>x.metrics.enemyRoundsToDefeat!=null);
    const shortest=all.filter(x=>x.metrics.enemySize<=living.length+1&&x.metrics.enemyRoundsToDefeat!=null)
      .sort((a,b)=>(a.metrics.enemyRoundsToDefeat+2*a.cost)-(b.metrics.enemyRoundsToDefeat+2*b.cost));
    for(const x of viable.slice(1,Math.max(2,Math.floor(extra/5)))) take(x);
    const covered=new Set();
    for(const x of [...viable].sort(close)) {
      if(x.entries.every(e=>covered.has(e.role)))continue;
      take(x);
      for(const entry of x.entries)covered.add(entry.role);
      if(covered.size===rolesAvailable.length)break;
    }
    for(const x of shortest.slice(0,Math.max(2,Math.floor(extra/8)))) take(x);
    // Across playtests the probability of losing someone changes much sooner
    // than novice parties' win rate. Densely sample the lower estimated
    // exposure range as well as comparable opponents.
    for(const target of [.09,.14,.20,.27,.34,.44,.55,.68,.85,1.03,1.25,1.60,2.1]) {
      const byTarget=nearby.toSorted((a,b)=>
        relativeTierCost(a.metrics.score,target)-relativeTierCost(b.metrics.score,target)
        || (a.metrics.enemyRoundsToDefeat??1000)-(b.metrics.enemyRoundsToDefeat??1000));
      take(byTarget[0]);
    }
    const byCount=new Map();
    for(const candidate of nearby) if(!byCount.has(candidate.entries.length)) byCount.set(candidate.entries.length,candidate);
    for(const x of [...byCount.values()].toSorted(close)) take(x);
    for(const x of all) take(x);
  }
  const estimatedDifficulty=labelFor(metrics.score);
  const warnings=[...heuristicNotes];
  if(verified.length!==living.length) warnings.push((verified.length-living.length)+" party member(s) at 0 HP were excluded from the estimate.");
  if(living.some(p=>p.hp<p.maxHp)) warnings.push("The estimate uses current HP rather than full recovery.");
  if(metrics.enemyDpr===0) warnings.push("The proposed enemies cannot threaten the current party under these damage assumptions.");
  if(metrics.partyDpr===0) warnings.push("The party cannot reliably damage this roster with the supplied attacks; change equipment, tactics or opponents.");
  else if(metrics.partyCannotDamageEnemyCount) warnings.push(metrics.partyCannotDamageEnemyCount+" opponent(s) take no expected damage from any supplied party attack. The party cannot clear this roster under the model.");
  if(metrics.enemyDpr>0&&metrics.partyMembersImmune) warnings.push(metrics.partyMembersImmune+" party member(s) take no expected damage, though their companions remain at risk.");
  if(metrics.peakEnemyBurst>=0.25) warnings.push("One opponent has at least a 25% chance of dropping one party member in a modeled round at the supplied average damage per hit.");
  if(metrics.oneRoundFocus>=0.75) warnings.push("If enemies can all concentrate fire, one party member may be overwhelmed even if the group estimate looks manageable.");
  if(estimatedDifficulty!==selectedDifficulty.id) warnings.push("The closest supported roster is "+estimatedDifficulty+", not "+selectedDifficulty.id+". Review levels, gear and the enemy cap before using it.");
  return {levelRange,screenedProfiles:cache.size,screenedLineups:candidates.length,faction:factionId,factionLabel:chosenProfile.label,selectedDifficulty:selectedDifficulty.id,estimatedDifficulty,metrics,enemies,warnings,...(extra?{alternatives}:{})};
}
