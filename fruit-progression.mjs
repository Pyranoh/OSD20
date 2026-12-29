import {cropProfile} from "./vegetable-art.mjs";
import {canonicalFruitFamily} from "./fruit-families.mjs";
// Source rulebook, PDF pp. 25, 103, 110–114. No Foundry globals.
const whole=(name,n,{min=0,max=Number.MAX_SAFE_INTEGER}={})=>{
 if(!Number.isSafeInteger(n)||n<min||n>max) throw new RangeError(`${name} must be a whole number between ${min} and ${max}.`);
 return n;
};
const types=new Set(["Wonderweave","Wildblood","Elementwake"]);
export const FRUIT_RULES=Object.freeze({
 obtain:"A Power Vegetable must be eaten before its powers take effect, and they take effect immediately. At 1st level the GM must approve it and Power Vegetable User costs one of the character’s normal creation feats. When the character eats a vegetable later in play, Power Vegetable User itself is free.",
 lottery:"The GM assigns a random vegetable and its family. Identifying the vegetable beforehand may inform the decision to eat it, but does not let the player choose its result. Do not reroll except when another PC or NPC already has that power. A fixed story vegetable is a GM plot exception, not a player pick.",
 advancement:"Use the normal feat allowance, the free choices granted by eating and gaining levels, or a rare GM reward. Gain an additional free vegetable-feat choice for each two character levels gained after eating. The ordinary limit is half the current level, rounded down to whole feats; the Human’s one extra vegetable feat does not count against this limit. Other free choices still obey the feat limit and prerequisites.",
 firstLevel:"PDF p.103 describes a free list choice when the vegetable is first eaten; p.111 describes it for acquisition after level 1. Neither states an exception to the half-level cap for a normal paid/list feat at level 1. If acquisition is at initial creation, resolve the timing with the GM; do not silently permit a counted feat over the cap.",
 zoan:"A Wildblood list has exactly seven stances, taken in order. Stance I is granted free; II–VII must be bought normally. Stance VII is the giant animal form, combining I–VI; the GM controls it and determines targets at random without distinguishing allies from enemies. Domesticated requires VII and restores player control, doubles current and maximum HP while in VII, and allows ending VII as a full-round action.",
 logia:"Elementwake Body is granted by consuming the vegetable and does not count toward the vegetable-feat limit. An aware user can avoid ordinary physical attacks with elemental form. Surprise physical attacks, Haki, natural counters, and a stronger expression of the same element can hurt a Elementwake user. The GM adjudicates disputed elemental matchups. This is not immunity to all damage.",
 weaknesses:"A second vegetable is fatal. Swim speed becomes 0. In bodies of water deeper than the knees, a vegetable user sinks, loses power, and cannot move; Elementwake becomes physical and Wildblood reverts. Gilled races can still breathe but are helpless. After rescue, p.103 specifies 10 rounds (one minute) before the character can move; p.111 describes recovery more generally. Sea Stone contact suppresses vegetable powers and weakens the user.",
 table:"The compendium is an optional GM discovery pool, not a character-creation pick list. Check the drawn vegetable against existing PC and NPC users before approving consumption.",
});
export function fruitFeatAllowance(level,{human=false}={}){
 whole("Character level",level,{min:1});
 return {countedLimit:Math.floor(level/2),humanExempt:human?1:0,totalExceptLogiaBody:Math.floor(level/2)+(human?1:0)};
}

/** Advisory planning, not document mutation. p.103 and p.111 differ on the
 * timing of the initial free list choice at creation, so no automatic normal
 * level-one choice is assigned. Human and family automatic rules stay visible.
 */
export function fruitProgression({type,level,eatenLevel,human=false,counted=0,humanFeatClaimed=false,freeChoicesSpent=0,gmAwarded=0}={}){
 type=canonicalFruitFamily(type);
 if(!types.has(type)) throw new RangeError("Choose Wonderweave, Wildblood, or Elementwake.");
 const allowance=fruitFeatAllowance(level,{human});
 whole("Level at consumption",eatenLevel,{min:1,max:level});
 for(const [name,value] of [["Counted vegetable feats",counted],["Free choices spent",freeChoicesSpent],["GM free choices",gmAwarded]]) whole(name,value);
 if(humanFeatClaimed&&!human) throw new Error("The uncounted Human vegetable feat requires Human ancestry.");
 const afterCreation=eatenLevel>1;
 const repeatFree=Math.floor((level-eatenLevel)/2);
 const initialFree=afterCreation?1:0;
 const ordinaryChoicesEarned=initialFree+repeatFree+gmAwarded;
 const countedSlotsRemaining=Math.max(0,allowance.countedLimit-counted);
 return {...allowance,countedSlotsRemaining,overCountedLimit:counted>allowance.countedLimit,
   normalFeatCostForUser:afterCreation?0:1,initialFree,repeatFree,
   ordinaryChoicesEarned,ordinaryChoicesUnspent:Math.max(0,ordinaryChoicesEarned-freeChoicesSpent),
   ordinaryChoicesUsable:Math.min(countedSlotsRemaining,Math.max(0,ordinaryChoicesEarned-freeChoicesSpent)),
   humanFreeUsable:human&&!humanFeatClaimed,creationTimingNeedsGM:!afterCreation,
   automatic:type==="Elementwake"?[{id:"logia-body",excludedFromLimit:true}]:
      type==="Wildblood"?[{id:"zoan-stance-1",excludedFromLimit:false,grantCost:0}]:[]};
}
export function checkFruitPick(plan,{owned=[],candidate,purchase="normal",progression=null,level=undefined}={}){
 if(!Array.isArray(plan)||!candidate) throw new TypeError("Provide a vegetable feat list and a feat id.");
 const feat=plan.find(f=>f.id===candidate);
 if(!feat) return {ok:false,reason:"Unknown feat for this vegetable."};
 if(owned.includes(feat.id)) return {ok:false,reason:"This vegetable feat is already owned."};
 if(feat.acquisition==="automatic") return {ok:false,reason:"This feat is gained automatically on consumption."};
 const missing=(feat.requires??[]).find(id=>!owned.includes(id));
 if(missing) return {ok:false,reason:`Missing prerequisite: ${plan.find(f=>f.id===missing)?.title??missing}.`};
 if(feat.acquisition==="normal-purchase"&&purchase!=="normal")
   return {ok:false,reason:"This Wildblood stance must be purchased normally."};
 if(feat.minimumLevel&&typeof level==="number"&&level<feat.minimumLevel)
   return {ok:false,reason:`This campaign feat requires level ${feat.minimumLevel}.`};
 if(progression){
  if(purchase==="human"&&!progression.humanFreeUsable)
   return {ok:false,reason:"The uncounted Human vegetable feat is not available."};
  if(purchase!=="human"&&!progression.countedSlotsRemaining)
   return {ok:false,reason:"The counted vegetable-feat limit is already reached."};
  if(purchase==="free"&&!progression.ordinaryChoicesUsable)
   return {ok:false,reason:"No earned free choice can be used at this level."};
 }
 return {ok:true};
}
/** Applies the textual RAW exception decision, not armor, damage, or combat automation. */
export function logiaBodyProtects({aware=false,physical=false,haki=false,naturalCounter=false,strongerElement=false,suppressed=false}={}){
 return aware&&physical&&!haki&&!naturalCounter&&!strongerElement&&!suppressed;
}
/** Pick uniformly among unclaimed documented powers. Null means no unclaimed vegetable remains. */
export function chooseUnclaimedFruit(fruits,claimed=[],rng=Math.random){
 const used=new Set(claimed.flatMap(f=>f&&typeof f==="object"?[f.n,f.index,f.flags?.["ocean-sovereigns-d20"]?.fruitDesign?.index,f.id,f.name].filter(x=>x!=null).map(String):[String(f)]));
 const choices=fruits.filter(f=>!used.has(String(f.n))&&!used.has(f.name)&&!used.has(cropProfile(f).name));
 if(!choices.length)return null;
 const roll=rng();
 if(typeof roll!=="number"||!Number.isFinite(roll)||roll<0||roll>=1) throw new RangeError("Random source must return a number from 0 inclusive to 1 exclusive.");
 return choices[Math.floor(roll*choices.length)];
}
