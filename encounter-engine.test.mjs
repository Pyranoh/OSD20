import test from "node:test";
import assert from "node:assert/strict";
import {recommendEncounter,estimateEncounter,encounterNpcProfile,opposedHitProbability,attacksForRank,averageDiceDamage,ENC_DIFFICULTIES} from "./encounter-engine.mjs";
import {factionProfiles,buildFactionNpc,npcRoles} from "./faction-npcs.mjs";

const member=(id,changes={})=>({id,name:"PC "+id,level:1,hp:7,maxHp:7,dr:1,attack:6,defense:6,damage:6,attacks:1,...changes});
const startingParty=()=>[1,2,3,4].map(i=>member(i));
const nonnegative=x=>typeof x==="number"&&x>=0&&Number.isFinite(x);

test("opposed rolls use attack-favored ties and natural d20 exceptions",()=>{
 assert.equal(opposedHitProbability(0,0),209/400);
 assert.equal(opposedHitProbability(-50,50),38/400);
 assert.equal(opposedHitProbability(50,-50),362/400);
 assert.ok(opposedHitProbability(5,0)>opposedHitProbability(0,0));
 assert.ok(opposedHitProbability(0,5)<opposedHitProbability(0,0));
 assert.throws(()=>opposedHitProbability(NaN,0),/finite/);
 const exhaustive=(a,d)=>Array.from({length:400},(_,i)=>[1+i%20,1+Math.floor(i/20)])
   .filter(([ar,dr])=>ar!==1&&(ar===20||dr===1||(dr!==20&&ar+a>=dr+d))).length/400;
 for(let a=-35;a<=35;a++) for(const d of [-11,0,9]) assert.equal(opposedHitProbability(a,d),exhaustive(a,d));
});

test("physical DR applies per hit, nonphysical modes are not reduced by DR",()=>{
 const party=[member(1,{damage:5,attacks:2})];
 const enemies=[member(2,{dr:3})];
 const a=estimateEncounter({party,enemies});
 assert.equal(a.metrics.partyDpr,2*(opposedHitProbability(6,6)+opposedHitProbability(1,6)));
 const b=estimateEncounter({party:[{...party[0],damageType:"heat"}],enemies});
 assert.ok(b.metrics.partyDpr>a.metrics.partyDpr);
 assert.deepEqual([0,5,6,10,11,15,16,24].map(attacksForRank),[1,1,2,2,3,3,4,4]);
 assert.equal(averageDiceDamage("2d6 + 4 - 1d4"),8.5);
 assert.equal(averageDiceDamage("@target.hp"),null);
});

test("current HP, action economy and spike risk affect estimates",()=>{
 const party=[member(1,{hp:10,maxHp:10,dr:0})];
 const foe=member(2,{hp:10,maxHp:10,attack:10,damage:5,attacks:2});
 const base=estimateEncounter({party,enemies:[foe]});
 const wounded=estimateEncounter({party:[{...party[0],hp:4}],enemies:[foe]});
 const single=estimateEncounter({party,enemies:[{...foe,attacks:1}]});
 assert.ok(wounded.metrics.score>base.metrics.score);
 assert.ok(wounded.metrics.peakEnemyBurst>base.metrics.peakEnemyBurst);
 assert.ok(base.metrics.score>single.metrics.score);
 assert.equal(base.metrics.actionRatio,2);
});

test("recommended tiers are ordered; faction actors and deterministic seeds are valid",()=>{
 const party=startingParty();
 const input={party,faction:"marines",seed:15,maxEnemies:8};
 const result=ENC_DIFFICULTIES.map(({id})=>recommendEncounter({...input,difficulty:id}));
 assert.deepEqual(result.map(r=>r.selectedDifficulty),ENC_DIFFICULTIES.map(d=>d.id));
 assert.ok(result.every((r,i)=>i===0||r.metrics.score>=result[i-1].metrics.score));
 assert.deepEqual(result[2],recommendEncounter({...input,difficulty:"standard"}));
 for(const r of result) for(const {source,profile,role,level} of r.enemies) {
   assert.equal(source.type,"npc");
   assert.equal(source.flags["ocean-sovereigns-d20"].factionNpc.faction,"marines");
   assert.equal(source.flags["ocean-sovereigns-d20"].factionNpc.role,role);
   assert.equal(source.system.level,level);
   assert.equal(source.system.hp,profile.hp);
 }
 assert.equal(new Set(result[4].enemies.map(e=>e.source.name)).size,result[4].enemies.length);
 assert.ok(result[4].enemies.length<=8);
 assert.ok(result[2].warnings[0].includes("not an official challenge rating"));
});

test("all faction roles produce viable defense, weapon and attack profiles",()=>{
 for(const faction of Object.keys(factionProfiles))for(const role of Object.keys(npcRoles))for(const level of [1,6,16,40,99]){
  const source=buildFactionNpc({faction,role,level,seed:"test"});
  const p=encounterNpcProfile(source);
  assert.equal(p.level,level);
  assert.ok(p.hp>0);
  assert.ok(nonnegative(p.defense));
  assert.ok(p.modes.length>=3, faction+" "+role+" "+level);
  assert.ok(p.modes.every(m=>m.attacks>=1&&m.attacks<=4));
 }
});

test("small, wounded, mixed, very strong and ineffective parties safely get bounded data",()=>{
 const weak=[member(1,{hp:1,damage:1,attack:-10})];
 const mixed=[member(1,{hp:1}),member(2,{level:16,attack:18,defense:21,damage:17,attacks:4,hp:80,maxHp:100,dr:12}),member(3,{hp:0})];
 const strong=[member(1,{level:99,hp:950,maxHp:950,dr:950,attack:999,defense:999,damage:10000,attacks:4})];
 const ineffective=[member(1,{damage:0,attacks:0})];
 for(const p of [weak,mixed,strong,ineffective]){
   const r=recommendEncounter({party:p,faction:"cipher-pol",difficulty:"deadly",maxEnemies:4});
   assert.ok(r.enemies.length>=1&&r.enemies.length<=4);
   for(const v of Object.values(r.metrics)) if(typeof v==="number") assert.ok(Number.isFinite(v));
   if(p===strong) {
    assert.equal(r.metrics.enemyDpr,0);
    assert.ok(r.warnings.some(w=>w.includes("cannot threaten")));
   }
   if(p===ineffective) {
    assert.equal(r.metrics.enemyRoundsToDefeat,null);
    assert.ok(r.warnings.some(w=>w.includes("cannot reliably damage")));
   }
   if(p===mixed) {
    assert.equal(r.metrics.partySize,2);
    assert.ok(r.warnings.some(w=>w.includes("excluded")));
   }
 }
});

test("invalid inputs do not silently create encounters",()=>{
 assert.throws(()=>recommendEncounter({party:[]}),/between/);
 assert.throws(()=>recommendEncounter({party:[member(1,{hp:0})]}),/No party member/);
 assert.throws(()=>recommendEncounter({party:[member(1),member(1)]}),/more than once/);
 assert.throws(()=>recommendEncounter({party:[member(1,{hp:19})]}),/exceeds/);
 assert.throws(()=>recommendEncounter({party:[member(1)],faction:"bogus"}),/faction/);
 assert.throws(()=>recommendEncounter({party:[member(1)],difficulty:"boss"}),/difficulty/);
 assert.throws(()=>recommendEncounter({party:[member(1)],maxEnemies:0}),/Maximum enemies/);
});

test("one undamageable enemy blocks a finite party clear time even when others take damage",()=>{
 const party=[member(1)];
 const enemies=[member(2),member(3,{dr:10})];
 const result=estimateEncounter({party,enemies});
 assert.ok(result.metrics.partyDpr>0);
 assert.equal(result.metrics.partyCannotDamageEnemyCount,1);
 assert.equal(result.metrics.enemyRoundsToDefeat,null);
 assert.equal(result.metrics.canThreatenEachOther,false);
});
