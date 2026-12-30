import {opposedHitProbability,averageDamageAfterReduction,encounterNpcProfile,estimateEncounter,recommendEncounter} from "./encounter-engine.mjs";

import {buildRosterNpc} from "./faction-npcs.mjs";

export const EDITABLE_ROSTER_CAP=16;
const minTrials=200,maxTrials=1000;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const sum=(values)=>values.reduce((a,b)=>a+b,0);
const lower=x=>String(x??"").trim().toLowerCase();
const resistanceAliases={fire:"heat",lightning:"electric",acid:"corrosive",thunder:"sonic",electricity:"electric"};
function assertRange(value,label,min,max,integer=false) {
  const x=value==null||value===""?NaN:Number(value);
  if(!Number.isFinite(x)||x<min||x>max||integer&&!Number.isSafeInteger(x)) throw RangeError(label+" must be "+(integer?"an integer":"a number")+" from "+min+" to "+max+".");
  return x;
}
function diceSrc(source) {
  const expression=String(source??"").trim().toLowerCase().replace(/\s/g,"");
  if(!expression||expression.length>200||!/^[+-]?(?:\d{0,2}d\d{1,3}|\d+(?:\.\d+)?)(?:[+-](?:\d{0,2}d\d{1,3}|\d+(?:\.\d+)?))*$/.test(expression))return null;
  let constant=0,min=0,max=0,avg=0;
  const dice=[];
  for(const term of expression.matchAll(/([+-]?)(?:(\d{0,2})d(\d{1,3})|(\d+(?:\.\d+)?))/gi)) {
    const sign=term[1]==="-"?-1:1;
    if(term[3]!=null){
      const count=term[2]===""?1:Number(term[2]),sides=Number(term[3]);
      if(count<1||sides<2||dice.length+count>64)return null;
      for(let i=0;i<count;i++)dice.push({sign,sides});
      avg+=sign*count*(sides+1)/2;
      min+=count*(sign>0?1:-sides);
      max+=count*(sign>0?sides:-1);
    }else constant+=sign*Number(term[4]);
  }
  if(!Number.isFinite(constant)||Math.max(Math.abs(min+constant),Math.abs(max+constant))>1e6) return null;
  return {dice,constant,avg:avg+constant,min:min+constant,max:max+constant,source:expression,exact:true};
}
export function parseSimulationDamage(formula,average) {
  return diceSrc(formula)??{
    dice:[],constant:assertRange(average,"Average damage",0,1e6),avg:Number(average),min:Math.floor(Number(average)),max:Math.ceil(Number(average)),source:null,exact:false
  };
}
function hash(value){let h=2166136261;for(const c of String(value))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
function seeded(value){let state=hash(value);return ()=>{
  state=(state+0x9E3779B9)>>>0;
  let x=state;
  x=Math.imul(x^x>>>16,0x21f0aaad);x=Math.imul(x^x>>>15,0x735a2d97);
  return ((x^x>>>15)>>>0)/4294967296;
};}
const die=(sides,rng)=>1+Math.floor(rng()*sides);
const critThreshold=v=>{
 const first=String(v??"20").match(/\d+/)?.[0];
 return clamp(Number(first??20),2,20);
};
const critMultiplier=v=>{
 const first=String(v??"2").match(/\d+/)?.[0];
 return clamp(Number(first??2),1,6);
};
function modeOf(m={},role) {
 const attacks=m.offsets??m.attacks??1;
 const offsets=Array.isArray(attacks)?attacks.map(x=>assertRange(x,role+" attack offset",-1000,1000)):
  Array.from({length:assertRange(attacks,role+" attacks",0,32,true)},(_,i)=>-5*i);
 if(offsets.length>32)throw RangeError(role+" has too many attack offsets.");
 const profile=parseSimulationDamage(m.damageFormula??m.formula,m.damage??0);
 const damageType=resistanceAliases[lower(m.damageType)]??lower(m.damageType)??"";
 return {name:String(m.weapon??m.name??"Attack"),attack:assertRange(m.attack,role+" attack bonus",-100000,100000),
  profile,offsets,expectations:new Map(),damageType:damageType||"physical",criticalRange:critThreshold(m.criticalRange??m.critRange??m.critRng),
  criticalMultiplier:critMultiplier(m.criticalMultiplier??m.critMult??m.critDmg)};
}
function actorOf(raw,side,i) {
  const view=raw?.profile??(raw?.source?.system?encounterNpcProfile(raw.source):raw?.system?encounterNpcProfile(raw):raw);
  if(!view||typeof view!=="object")throw TypeError("Invalid combatant.");
  const name=String(view.name??side+" "+(i+1));
  const hp=assertRange(view.hp??view.maxHp,name+" current HP",0,1e6);
  const maxHp=assertRange(view.maxHp??hp,name+" maximum HP",0,1e6);
  if(hp>maxHp) throw RangeError(name+" current HP exceeds maximum HP.");
  return {id:String(view.id??name+":"+i),name,side,hp,maxHp,dr:assertRange(view.dr??0,name+" DR",0,1e6),
    defense:assertRange(view.defense,name+" Defense",-100000,100000),
    initiative:assertRange(view.initiative??view.initiativeBonus??0,name+" Initiative",-100000,100000),
    resistances:view.resistances&&typeof view.resistances==="object"?view.resistances:{},
    modes:(Array.isArray(view.modes)&&view.modes.length?view.modes:[view]).map(m=>modeOf(m,name))};
}
const floorHit=(p,rolled)=>(!p.dice.length&&p.constant===0)?0:Math.max(1,rolled);
const chanceRounded=(v,rng)=>Math.floor(v)+(v%1>0&&rng()<v%1?1:0);
function rollBase(p,rng) {
 if(!p.exact)return floorHit(p,chanceRounded(p.constant,rng));
 return floorHit(p,p.constant+sum(p.dice.map(x=>x.sign*die(x.sides,rng))));
}
const damageReduction=(m,target)=>m.damageType==="physical"?target.dr:(Number(target.resistances[m.damageType])||0);
const adjustedDamage=(raw,reduction)=>reduction<0?raw+Math.min(raw,-reduction):Math.max(0,raw-reduction);
function hit(a,d,attBonus,defBonus){
 if(a===1)return false;
 return a===20||d===1||(d!==20&&a+attBonus>=d+defBonus);
}
const isThreat=(m,d)=>m.offsets.length>0&&floorHit(m.profile,m.profile.max)*(m.criticalMultiplier+1)>d;
// Approximate planning strength deliberately leaves out critical damage unless it
// is the only damage path; actual simulation rolls and applies it explicitly.
function modeAgainst(attacker,target) {
 let best=null,impact=-1;
 for(const mode of attacker.modes) {
  const reduction=damageReduction(mode,target);
  if(!isThreat(mode,reduction))continue;
  if(!mode.expectations.has(reduction))mode.expectations.set(reduction,reduction<0?adjustedDamage(mode.profile.avg,reduction):averageDamageAfterReduction(mode.profile.source,mode.profile.avg,reduction));
  const regular=mode.expectations.get(reduction);
  const critical=adjustedDamage(mode.profile.avg*mode.criticalMultiplier,reduction)*0.035;
  const average=Math.max(0.001,regular+critical);
  const score=mode.offsets.reduce((n,offset)=>n+opposedHitProbability(mode.attack+offset,target.defense)*average,0);
  if(score>impact){impact=score;best=mode;}
 }
 return best;
}
function targetFor(attacker,rows,policy,rng,fixedMode) {
 const possible=[];
 for(const a of rows) {
  if(a.hp<=0)continue;
  const m=fixedMode?(isThreat(fixedMode,damageReduction(fixedMode,a))?fixedMode:null):modeAgainst(attacker,a);
  if(m)possible.push([a,m]);
 }
 if(!possible.length)return null;
 if(policy==="random")return possible[Math.floor(rng()*possible.length)];
 // Both sides use the same simple policy: focus the lowest current HP
 // they can damage, breaking ties by lower Defense and initiative order.
 possible.sort((a,b)=>a[0].hp-b[0].hp||a[0].defense-b[0].defense||a[0].order-b[0].order);
 return possible[0];
}
function simulateFight(party,enemies,seed,maxRounds,policy,keepTrace,maxCritical) {
 const rng=seeded(seed);
 const init=actors=>actors.map(a=>({...a,initiativeRoll:die(20,rng)+a.initiative,tie:rng()}));
 const pcs=init(party),npcs=init(enemies);
 const order=[...pcs,...npcs].sort((a,b)=>b.initiativeRoll-a.initiativeRoll||b.tie-a.tie);
 order.forEach((a,i)=>a.order=i);
 const trace=[];
 let attackRolls=0,hits=0,criticalHits=0;
 let remainingPcs=pcs.length,remainingNpcs=npcs.length;
 for(let round=1;round<=maxRounds;round++){
  for(const unit of order){
   if(unit.hp<=0)continue;
   const targets=unit.side==="party"?npcs:pcs;
   const initial=targetFor(unit,targets,policy,rng);
   if(!initial)continue;
   let [target,mode]=initial;
   for(const offset of mode.offsets){
    if(target.hp<=0){
     const replacement=targetFor(unit,targets,policy,rng,mode);
     if(!replacement)break;
     target=replacement[0];
    }
    const a=die(20,rng), d=die(20,rng), bonus=mode.attack+offset;
    attackRolls++;
    let success=hit(a,d,bonus,target.defense)
      || (a!==1&&d===20&&a>=mode.criticalRange&&a+bonus>=d+target.defense);
    let hpLoss=0,multiple=1,confirmation=null,rawDamage=0;
    if(success && a>=mode.criticalRange && (maxCritical || d===20)) {
     // Reuse the hit's Defense total for p.176 confirmation; a natural 20
     // defending normally blocks the strike, except a confirmed threat can
     // still deal normal damage (p.170).
     confirmation=die(20,rng);
     const confirmed=confirmation!==1&&(confirmation===20||d===1||confirmation+bonus>=d+target.defense);
     if(d===20)success=confirmed;
     if(confirmed&&d!==20&&maxCritical)multiple=mode.criticalMultiplier;
    }
    if(success){
     hits++;
     if(maxCritical && a===20 && d===1) multiple++;
     if(multiple>1)criticalHits++;
     for(let i=0;i<multiple;i++)rawDamage+=rollBase(mode.profile,rng);
     hpLoss=adjustedDamage(rawDamage,damageReduction(mode,target));
     target.hp=Math.max(0,target.hp-hpLoss);
    }
    if(keepTrace&&trace.length<60)trace.push({round,attacker:unit.name,target:target.name,weapon:mode.name,
      attackDie:a,attackBonus:bonus,defenseDie:d,defenseBonus:target.defense,hit:success,confirmation,multiplier:multiple,rawDamage,damage:hpLoss,targetHp:target.hp});
    if(target.hp<=0){
     if(target.side==="party")remainingPcs--;else remainingNpcs--;
     if(!remainingPcs||!remainingNpcs)return {outcome:remainingPcs?"party-win":"party-wipe",rounds:round,pcKnockouts:pcs.length-remainingPcs,attackRolls,hits,criticalHits,trace,traceTruncated:keepTrace&&attackRolls>trace.length};
    }
   }
  }
 }
 return {outcome:"capped",rounds:maxRounds,pcKnockouts:pcs.length-remainingPcs,attackRolls,hits,criticalHits,trace,traceTruncated:keepTrace&&attackRolls>trace.length};
}
const median=sorted=>sorted.length%2?sorted[Math.floor(sorted.length/2)]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
export function simulateEncounter({party,enemies,trials=300,seed=0,maxRounds=24,targeting="focus",criticalHits=true,trace=false}={}) {
 const n=assertRange(trials,"Trials",minTrials,maxTrials,true),cap=assertRange(maxRounds,"Maximum rounds",1,60,true);
 if(!["focus","random"].includes(targeting))throw RangeError("Targeting must be focus or random.");
 if(!Array.isArray(party)||!party.length||party.length>40||!Array.isArray(enemies)||!enemies.length||enemies.length>40)
  throw RangeError("Enter 1 to 40 actors per side.");
 const pcs=party.map((r,i)=>actorOf(r,"party",i)).filter(r=>r.hp>0);
 const npcs=enemies.map((r,i)=>actorOf(r,"enemy",i)).filter(r=>r.hp>0);
 if(!pcs.length||!npcs.length)throw Error("Both sides need at least one actor with HP remaining.");
 const rounds=[];
 let partyWins=0,partyWipes=0,capped=0,anyPcKnockout=0,totalPcKnockouts=0,attackRolls=0,hits=0,crits=0,example=null;
 for(let i=0;i<n;i++){
  const fight=simulateFight(pcs,npcs,String(seed).slice(0,180)+":"+i,cap,targeting,trace&&i===0,criticalHits);
  if(trace&&i===0)example=fight;
  if(fight.outcome==="party-win")partyWins++;
  else if(fight.outcome==="party-wipe")partyWipes++;
  else capped++;
  rounds.push(fight.rounds);
  if(fight.pcKnockouts>0)anyPcKnockout++;
  totalPcKnockouts+=fight.pcKnockouts;
  attackRolls+=fight.attackRolls;hits+=fight.hits;crits+=fight.criticalHits;
 }
 const warnings=[
  "Simulates initiative, one chosen weapon per turn, contested d20, iterative strikes, critical confirmations, damage and removals at 0 HP. Spatial tactics, maneuver actions, reload, spells and conditional abilities are not simulated.",
  targeting==="focus"?"Both sides focus the lowest-HP target they can damage.":"Both sides choose a random damageable target."
 ];
 const averageDamage= [...pcs,...npcs].filter(x=>x.modes.some(m=>!m.profile.exact)).map(x=>x.name);
 if(averageDamage.length)warnings.push("Uses the entered average rather than a damage die for at least one attack by: "+averageDamage.join(", ")+". Decimal averages are randomly rounded.");
 if(!criticalHits) warnings.push("Extra critical damage is disabled for this run.");
 if(capped)warnings.push(capped+" of "+n+" trials reached the round cap without a winner.");
 if(pcs.length<party.length||npcs.length<enemies.length)warnings.push("Actors already at 0 HP were excluded.");
 const ordered=[...rounds].sort((a,b)=>a-b);
 return {trials:n,partyWins,partyWipes,capped,anyPcKnockout,totalPcKnockouts,maxRounds:cap,medianRounds:median(ordered),meanRounds:sum(rounds)/n,
  longestFight:ordered.at(-1),partyWinRate:partyWins/n,partyWipeRate:partyWipes/n,cappedRate:capped/n,anyPcKnockoutRate:anyPcKnockout/n,
  meanPcKnockouts:totalPcKnockouts/n,attackRolls,hits,criticalHits:crits,targeting,example,warnings};
}

export const SIMULATION_TARGETS=Object.freeze({
 trivial:Object.freeze({partyWin:0.99,pcKnockout:0.05,rounds:3}),
 easy:Object.freeze({partyWin:0.95,pcKnockout:0.20,rounds:5}),
 standard:Object.freeze({partyWin:0.81,pcKnockout:0.40,rounds:7}),
 hard:Object.freeze({partyWin:0.61,pcKnockout:0.63,rounds:8}),
 deadly:Object.freeze({partyWin:0.30,pcKnockout:0.82,rounds:10})
});
const simulationRisk=(win,drop)=>0.70*(1-win)+0.30*drop;
function labelSimulation(sim) {
 if(sim.cappedRate>=0.25)return "inconclusive";
 const risk=simulationRisk(sim.partyWinRate,sim.anyPcKnockoutRate);
 const names=Object.keys(SIMULATION_TARGETS);
 const severity=id=>{
  const t=SIMULATION_TARGETS[id];
  return simulationRisk(t.partyWin,t.pcKnockout);
 };
 for(let i=1;i<names.length;i++) if(risk<(severity(names[i-1])+severity(names[i]))/2) return names[i-1];
 return names.at(-1);
}
function tuningCost(s,goal,candidate) {
 const winError=s.partyWinRate-goal.partyWin,dropError=s.anyPcKnockoutRate-goal.pcKnockout;
 return 6*winError*winError+1.6*dropError*dropError+7*s.cappedRate
  +0.018*Math.max(0,s.medianRounds-goal.rounds)
  +0.10*(candidate.metrics.partyCannotDamageEnemyCount&&!s.partyWinRate?1:0);
}
/**
 * Use the fast analytical pass to propose diverse legal rosters, then compare
 * them with common seeded rolls. Finally use independent rolls for the winner.
 */
export function recommendSimulatedEncounter({
 party,difficulty="standard",faction="marines",seed=0,maxEnemies,trials=600,
 candidateCount=22,roleFocus="",enemyLevel="any",maxRounds=24,targeting="focus",criticalHits=true,trace=false
}={}) {
 const n=assertRange(trials,"Trials",minTrials,maxTrials,true);
 const wanted=assertRange(candidateCount,"Candidate count",1,36,true);
 const maxCandidates=Math.min(wanted,party?.length>16?12:36);
 const anchor=recommendEncounter({party,difficulty,faction,seed,maxEnemies,roleFocus,enemyLevel,alternativeCount:maxCandidates-1});
 const {alternatives=[],...base}=anchor;
 const all=[{enemies:base.enemies,metrics:base.metrics},...alternatives];
 const goal=SIMULATION_TARGETS[base.selectedDifficulty];
 const shortlist=all.map((candidate,i)=>{
  const sim=simulateEncounter({party,enemies:candidate.enemies,trials:200,seed:String(seed)+":tune",maxRounds,targeting,criticalHits});
  return {i,candidate,score:tuningCost(sim,goal,candidate)};
 }).sort((a,b)=>a.score-b.score||a.i-b.i);
 const picked=shortlist[0].candidate;
 const simulation=simulateEncounter({party,enemies:picked.enemies,trials:n,seed:String(seed)+":validate",maxRounds,targeting,criticalHits,trace});
 const estimatedDifficulty=labelSimulation(simulation);
 const warnings=[...simulation.warnings,"Difficulty labels are campaign tuning targets, not official challenge ratings or predictions for a single fight."];
 if(estimatedDifficulty==="inconclusive")warnings.push("Too many trials reached the round cap to classify the encounter. Try different weapons, an adjusted enemy level, fewer opponents or a longer round cap.");
 else if(estimatedDifficulty!==base.selectedDifficulty)warnings.push("The nearest tested roster plays like "+estimatedDifficulty+", not "+base.selectedDifficulty+". Consider changing the enemy cap, roster or tactical assumptions.");
 if(simulation.anyPcKnockoutRate>=0.50&&simulation.partyWinRate>=0.80)warnings.push("The party often wins, but at least one member still goes down in many trials.");
 if(simulation.partyWinRate>=0.98 && simulation.anyPcKnockoutRate<=0.05 && ["standard","hard","deadly"].includes(base.selectedDifficulty))warnings.push("These baseline faction loadouts do not meaningfully threaten the party in the selected model. Review the party’s DR and the opponents’ actual weapon or ability damage before using this roster.");
 return {...base,metrics:picked.metrics,enemies:picked.enemies,estimatedDifficulty,simulation,difficultyTarget:goal,testedRosters:all.length,warnings};
}

/** Re-evaluate the exact manual lineup, without invoking the optimizer. */
export function simulateEditedRoster({
 party,faction,roster,difficulty="standard",seed=0,trials=600,maxRounds=24,
 targeting="focus",criticalHits=true,trace=false
}={}) {
 if(!Array.isArray(roster)||roster.length<1||roster.length>EDITABLE_ROSTER_CAP)
   throw RangeError("Keep between 1 and "+EDITABLE_ROSTER_CAP+" enemies in the preview.");
 const difficultyTarget=SIMULATION_TARGETS[difficulty];
 if(!Object.hasOwn(SIMULATION_TARGETS,difficulty))throw RangeError("Choose a supported difficulty.");
 const counts=new Map();
 const enemies=roster.map(({role,level},i)=>{
   const source=buildRosterNpc(faction,role,level);
   const name=source.name, n=(counts.get(name)??0)+1;
   counts.set(name,n);
   if(n>1)source.name=name+" "+n;
   return {role,level,source,profile:{...encounterNpcProfile(source),id:"encounter-"+(i+1)}};
 });
 const {metrics}=estimateEncounter({party,enemies});
 // Same validation seed as the initial result reduces incidental roll variance.
 const simulation=simulateEncounter({party,enemies,trials,seed:String(seed)+":validate",maxRounds,targeting,criticalHits,trace});
 const estimatedDifficulty=labelSimulation(simulation);
 const warnings=[
   ...simulation.warnings,
   "This is your edited roster. The builder will not replace any opponents to match the requested difficulty."
 ];
 if(estimatedDifficulty==="inconclusive")warnings.push("Too many trials reached the round cap to classify the edited encounter.");
 else if(estimatedDifficulty!==difficulty)warnings.push("This lineup plays like "+estimatedDifficulty+", not "+difficulty+".");
 return {manual:true,selectedDifficulty:difficulty,estimatedDifficulty,difficultyTarget,metrics,enemies,simulation,warnings};
}
