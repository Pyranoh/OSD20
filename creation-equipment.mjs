// Ocean Sovereigns D20, PDF pp. 121–126. The equipment tables provide no purchase
// prices. null means a GM price is required, never a free item.
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const kindLabel={weapon:"Weapons",armor:"Armor and Shields",equipment:"Items"};
function record(type,id,name,rulePage,system={}) {
  const fullId=`ocean-sovereigns-d20-buch-${type}-${slug(id)}`;
  return Object.freeze({id:fullId,book:true,packLabel:`Ocean Sovereigns D20 · ${kindLabel[type]}`,item:Object.freeze({
    type,name,system:Object.freeze({name,rulePage,price:null,quantity:1,equipped:false,
      description:`Rules reference: Ocean Sovereigns D20 · PDF page ${rulePage}.`,...system}),
    flags:Object.freeze({"ocean-sovereigns-d20":{bookEquipment:fullId}})
  })});
}
const combat=[
 ["martial","Martial Weapons",124,[
  ["unarmed-strike","Default Unarmed Strike", "1d3","x2",5],
  ["gauntlet","Gauntlet","1d2+U.S.","x2",5],
  ["knuckles","Knuckles","1d4+U.S.","x2",5],
  ["spiked-gauntlet","Spiked Gauntlet","1d6+U.S.","x2",5]
 ]],
 ["light-melee","Light One-Hand Melee Weapons",124,[
  ["club","Club","1d6","x2",5,10,10],
  ["dagger","Dagger","1d4","19-20/x2",5,20,6],
  ["light-hammer","Hammer, Light","1d4","x2",5,20,10],
  ["handaxe","Handaxe","1d6","x3",5,0,10],
  ["kama","Kama","1d6","x2",5,0,8],
  ["kukri","Kukri","1d4","18-20/x2",5,0,8],
  ["light-mace","Mace, Light","1d6","x2",5,0,10],
  ["light-pick","Pick, Light","1d4","x4",5,0,8],
  ["rapier","Rapier","1d6","18-20/x2",5,0,6],
  ["sai","Sai","1d4","x2",5,0,8],
  ["sap","Sap","1d6","x2",5,0,10],
  ["light-shield","Shield, Light","1d2","x2",5,0,8],
  ["shortspear","Shortspear","1d6","x2",10,20,10],
  ["shortsword","Shortsword","1d6","19-20/x2",5,0,8],
  ["sickle","Sickle","1d6","x2",5,0,10],
  ["starknife","Starknife","1d4","x3",5,20,6],
  ["throwing-axe","Throwing Axe","1d6","x2",5,10,10],
  ["whip","Whip","1d4","x2",5,0,6]
 ]],
 ["heavy-melee","Heavy One-Hand Melee Weapons",124,[
  ["bastard-sword","Bastard Sword","1d10","x2",5,0,14],
  ["battleaxe","Battleaxe","1d8","x3",5,0,14],
  ["cutlass","Cutlass","1d8","x2",5,0,12],
  ["falchion","Falchion","2d4","18-20/x2",5,0,12],
  ["flail","Flail","1d8","x2",5,0,12],
  ["katana","Katana","1d10","x2",5,0,14],
  ["longsword","Longsword","1d8","19-20/x2",5,0,10],
  ["heavy-mace","Mace, Heavy","1d8","x2",5,0,14],
  ["morningstar","Morningstar","1d8","x2",5,0,14],
  ["heavy-pick","Pick, Heavy","1d6","x4",5,0,14],
  ["scimitar","Scimitar","1d6","18-20/x2",5,0,10],
  ["heavy-shield","Shield, Heavy","1d4","x2",5,0,12],
  ["spiked-shield","Spiked Shield, Heavy","1d6","x2",5,0,16],
  ["spiked-armor","Spiked Armor","1d6","x2",5,0,18],
  ["trident","Trident","1d8","x2",10,20,12],
  ["warhammer","Warhammer","1d8","x3",5,0,12]
 ]],
 ["two-hand","Two-Handed Melee Weapons",125,[
  ["curve-blade","Curve Blade","1d10","18-20/x2",5,0,12],
  ["halberd","Halberd","1d10","x3",10,0,16],
  ["heavy-flail","Heavy Flail","1d10","19-20/x2",5,0,14],
  ["glaive","Glaive","1d10","x3",5,0,14],
  ["greataxe","Greataxe","1d12","x3",5,0,16],
  ["greatclub","Greatclub","1d10","x2",5,0,14],
  ["greatsword","Greatsword","2d6","19-20/x2",5,0,16],
  ["guisarme","Guisarme","2d4","x3",5,0,14],
  ["lance","Lance","1d8","x3",10,0,12],
  ["longspear","Longspear","1d8","x3",15,0,14],
  ["quarterstaff","Quarterstaff","1d6","x2",5,0,10],
  ["ranseur","Ranseur","2d4","x3",5,0,12],
  ["scythe","Scythe","2d4","x4",5,0,12],
  ["spear","Spear","1d8","x3",10,20,12],
  ["spiked-chain","Spiked Chain","2d4","x2",5,0,10],
  ["two-bladed-sword","Two-Bladed Sword","1d8","19-20/x2",5,0,12]
 ]],
 ["ranged","Ranged Weapons",125,[
  ["bazooka","Bazooka","3d6","x2",0,200,16,1],
  ["blowgun","Blowgun","1d2","x2",0,20,0,1],
  ["bolas","Bolas","1d4","x2",0,10,0,1],
  ["boomerang","Boomerang","1d4","x2",0,100,10,0,"One throw per round, with a second attack on the return at −3. Does not use ammo."],
  ["cannon-gun","Cannon-Gun","4d6","x2",0,200,22,1],
  ["hand-crossbow","Crossbow, Hand","1d4","19-20/x2",0,30,6,1],
  ["heavy-crossbow","Crossbow, Heavy","1d10","19-20/x2",0,80,12,1],
  ["heavy-repeating-crossbow","Crossbow, Heavy Repeating","1d10","19-20/x2",0,120,14,5],
  ["light-crossbow","Crossbow, Light","1d8","19-20/x2",0,120,8,1],
  ["light-repeating-crossbow","Crossbow, Light Repeating","1d8","19-20/x2",0,80,10,3],
  ["dart","Dart","1d4","x2",0,20,0,3],
  ["flintlock","Flintlock","1d6","x2",0,50,8,1],
  ["gatling-gun","Gatling Gun","1d6","x2",0,150,20,100,"The table footnote doubles the normal number of shots per round."],
  ["javelin","Javelin","1d6","x2",0,30,10,1],
  ["longbow","Longbow","1d8","x3",0,100,12,1],
  ["composite-longbow","Longbow, Composite","1d8","x3",0,110,10,1],
  ["musket","Musket","1d10","x2",0,100,12,1],
  ["net","Net","0","",0,10,8,1,"Deals no damage."],
  ["pellet-rifle","Pellet Rifle","1d4","x2",0,100,6,50],
  ["pistol","Pistol","1d8","x3",0,100,8,20],
  ["revolver","Revolver","1d8","x2",0,80,10,6],
  ["hunting-rifle","Rifle, Hunting","1d8","x3",0,150,10,15],
  ["sniper-rifle","Rifle, Sniper","1d10","x4",0,1000,12,1],
  ["shortbow","Shortbow","1d6","x3",0,60,10,1],
  ["composite-shortbow","Shortbow, Composite","1d6","x3",0,70,8,1],
  ["shotgun","Shotgun","2d6","x2",0,50,12,2],
  ["shuriken","Shuriken","1d2","x2",0,10,0,6],
  ["sling","Sling","1d4","x2",0,50,0,1],
  ["sling-staff","Sling Staff","1d8","x3",0,80,0,1]
 ]],
];
const swords=new Set(["rapier","shortsword","bastard-sword","cutlass","falchion","katana","longsword","scimitar",
 "curve-blade","greatsword","two-bladed-sword"]);
const customDescription=(page,note)=>note?`${note} Ocean Sovereigns D20 · PDF page ${page}.`:`Rules reference: Ocean Sovereigns D20 · PDF page ${page}.`;
const weapons=combat.flatMap(([group,category,page,list])=>list.map(([id,name,dmg,critical,melee,range=0,reqStr=0,reload=0,note])=>{
  const [a,b]=critical.split("/");
  return record("weapon",id,name,page,{category,type:swords.has(id)?"Sword":id.includes("shield")?"Shield":"",dmg,
    critDmg:b??a,critRng:b?a:critical?"20":"",melee,range,reqStr,reload,damageType:"physical",
    attackAttribute:group==="ranged"?"dex":"str",description:customDescription(page,note)});
}));

const armorRows=[
 ["leather","Leather","Light Armor",1,6,0,0],
 ["studded-leather","Studded Leather","Light Armor",2,4,-2,0],
 ["scale-mail","Scale Mail","Medium Armor",3,3,-4,-5],
 ["chainmail","Chainmail","Medium Armor",4,2,-5,-5],
 ["banded-mail","Banded Mail","Heavy Armor",5,1,-6,-5],
 ["full-plate","Full-Plate","Heavy Armor",6,1,-6,-10],
 ["buckler","Buckler","Shield",1,0,-1,0],
 ["light-round-shield","Light Round","Shield",2,0,-1,0],
 ["heavy-round-shield","Heavy Round","Shield",3,0,-2,0],
 ["tower-shield","Tower","Shield",4,2,-10,0,"Can provide cover."]
];
const armor=armorRows.map(([id,name,type,defBonus,dexBonus,armPenalty,speedPenalty,note])=>
 record("armor",id,name,126,{type,category:type,defBonus,dexBonus,armPenalty,speedPenalty,
   description:customDescription(126,note)}));

// Separate body slots share the selected armor type's physical restrictions.
// Do not group or combine their defense with the main armor's base here.
const slotNames=["Head","Gloves","Pants","Boots"];
const slotIds=["head","gloves","pants","boots"];
const slotDefense=[[0,0,0,0],[0,0,1,0],[1,0,1,0],[1,0,2,1],[2,1,2,1],[2,1,3,2]];
const armorSlots=armorRows.slice(0,6).flatMap(([id,name,type,baseDef,dexBonus,armPenalty],index)=>
 slotNames.map((slot,i)=>record("armor",`${id}-${slotIds[i]}`,`${slot} (${name})`,126,{
   type,category:`${type} · ${slot}`,defBonus:slotDefense[index][i],dexBonus,armPenalty,speedPenalty:0,
   description:customDescription(126,"Secondary armor slot. Armor check penalties do not stack.")
 })));

const generalRows=[
 ["bubbly-coral","Bubbly Coral",121],["caltrops","Caltrops",121],["candle","Candle",121],["chain","Chain",121],
 ["flint-and-steel","Flint and Steel",121],["grappling-hook","Grappling Hook",121],["hammer","Hammer",121],
 ["common-lamp","Lamp, Common",121],["bullseye-lantern","Lantern, Bullseye",122],
 ["simple-lock","Lock, Simple",122],["average-lock","Lock, Average",122],
 ["good-lock","Lock, Good",122],["superior-lock","Lock, Superior",122],
 ["standard-manacles","Manacles, Standard",122],["masterwork-manacles","Manacles, Masterwork",122],
 ["miners-pick","Pick, Miner’s",122],["portable-ram","Ram, Portable",122],["hemp-rope","Rope, Hemp",122],
 ["shovel","Shovel",122],["spyglass","Spyglass",122],["torch","Torch",122],
 ["vivre-card","Vivre Card",122],["water-clock","Water Clock",122]
];
const kits=[
 ["bounty-hunter","Bounty Hunter", "Current bounty list and a government license."],
 ["chef","Chef", "Knives, whisk, tongs, scissors, skillet, and pot."],
 ["doctor","Doctor", "Stethoscope, scalpel, blood pressure gauge, needles, mortar and pestle, bandages."],
 ["marine","Marine", "Marine uniform, protocol guide, and a choice of longsword or musket."],
 ["navigator","Navigator", "Compass, sextant, quadrant, cross-staff, and spyglass."],
 ["musician","Musician", "Blank sheet music, a standard instrument, and a metronome."],
 ["pirate","Pirate", "Eye patch, custom hat, small chest, and a choice of flintlock or cutlass."],
 ["scientist","Scientist", "Test tubes, wires, microscope, gloves, and goggles."],
 ["shipwright","Shipwright", "Plane, chisel, crowbar, hammer, nails, and saw."]
];
const misc=generalRows.map(([id,name,page])=>record("equipment",id,name,page,{ category:"General Items" }));
const professions=kits.map(([id,name,note])=>record("equipment",`kit-${id}`,`${name} Kit`,123,{
 category:"Career Kit",description:customDescription(123,note)
}));
export const bookEquipment=Object.freeze([...weapons,...armor,...armorSlots,...misc,...professions]);
