import {buildFactionNpc} from "./faction-npcs.mjs";
import {ENC_DIFFICULTIES,encounterNpcProfile,recommendEncounter} from "./encounter-engine.mjs";
import {recommendSimulatedEncounter,simulateEncounter} from "./encounter-sim.mjs";

const crew=(levels,health=1)=>levels.map((level,i)=>{
 const role=["guard","skirmisher","marksman","captain"][i%4];
 const source=buildFactionNpc({faction:"pirate-crews",role,level,seed:"test-crew-"+i,name:"Crew "+(i+1)});
 const p=encounterNpcProfile(source);
 return {...p,id:"pc-"+i,hp:Math.max(1,Math.floor(p.hp*health))};
});
const scenes=[
 ["level 1 crew",crew([1,1,1,1])],
 ["level 5 crew",crew([5,5,5,5])],
 ["level 10 crew",crew([10,10,10,10])],
 ["wounded level 5",crew([5,5,5,5],0.55)],
 ["mixed levels",crew([1,4,8,11])],
 ["one level 1 PC",crew([1])],
 ["six level 5 PCs",crew([5,5,5,5,5,5])],
];
for(const [scene,party] of scenes) {
 const results=ENC_DIFFICULTIES.map(({id})=>{
  const input={party,difficulty:id,faction:"marines",seed:"calibration"};
  const r=process.argv.includes("--analytical")?recommendEncounter(input):recommendSimulatedEncounter({...input,trials:400});
  const s=r.simulation??simulateEncounter({party,enemies:r.enemies,trials:400,seed:"calibration-dice",maxRounds:24});
  return {tier:id,estimated:r.estimatedDifficulty,score:+r.metrics.score.toFixed(2),opponents:r.enemies.map(x=>x.role+":"+x.level).join(","),win:Math.round(s.partyWinRate*100),wipe:Math.round(s.partyWipeRate*100),knockout:Math.round(s.anyPcKnockoutRate*100),cap:Math.round(s.cappedRate*100),median:s.medianRounds};
 });
 console.log(scene);
 console.table(results);
}
