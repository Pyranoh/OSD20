// Named equipment from Ocean Sovereigns D20, pp.127–142. No prices or crafting
// instructions inferred. These are inventory references, not automated effects.
const groups=[
 [127,"Equipment Examples",["Elbaf Breastplate","Sea King Skin Tunic","Sea-stone Barricade","Flame Dial Imbued Crossbow","Freeze Dial Imbued Hammer","Bracers of the Kuja"]],
 [128,"Poisons",["Weak Sedative","Weak Necrotoxin","Creeping Chill","Dragon’s Spit","Mild Sedative","Mild Neurotoxin","Weak Hemotoxin","Hallucinogen","Darkness","Elder Dragon’s Spit"]],
 [129,"Poisons",["Necrotoxin","Hemotoxin","Strong Sedative","Neurotoxin","Strong Necrotoxin","Strong Hemotoxin","Strong Neurotoxin"]],
 [130,"Medicines",["Tea","Burn Salve","Firewater","Sweet Berry Syrup","Regeneration Potion","Restoration Potion","Caffeine Shot","Adrenaline Shot","Clear Mind Potion","True Sight Potion"]],
 [131,"Medicines",["Dragon’s Fire Potion","Cooling Gel","Large Regeneration Potion","Sweet Berry Serum","Large Restoration Potion","Extra Strength Caffeine Shot","Greater Regeneration Potion","Greater Restoration Potion","Grand Regeneration Potion","Antibiotics","Antipoison","Antiviral","Rumble Ball"]],
 [132,"Ammo",["Basic","Anti-Personnel Round","Smoke","Smoke Stream","Glue","Oil","Explosive Round","Tabasco","Pepper","Spikes","Fire","Fire Bomb","Sleep Gas","Stink"]],
 [133,"Pop Greens",["Devil","Sargasso","Rafflesia","Bamboo Javelin-Grove","Skull Exploding Grass","Humandrake","Trampolia","Impact Wolf Grass","Boaty Banana","Fan Grass"]],
 [134,"Trap Triggers",["Snare Wire","Pressure Plate","Pit Fall","Tension Cable","Trip Wire","Audio Detector","Switches","Weighted Plate"]],
 [135,"Trap Payloads",["Battering Ram","Crossbow","Floor Spikes","Flame Spout","Tesla Coils","Freezing Spray","Acid Spray","Sirens","Falling Boulders","Oil Slick + Lamp","Poisonous Gas","Darts","Spike Wall","Creature Cage"]],
 [136,"Navigation Tools",["Log Pose","Eternal Log Pose","New World Log Pose","South-bird","Kame Pose"]],
 [137,"Dials",["Axe Dial","Ball Dial","Breath Dial","Eisen Dial","Flame Dial"]],
 [138,"Dials",["Flash Dial","Flavor Dial","Freeze Dial","Heat Dial","Impact Dial","Lamp Dial","Milky Dial","Reject Dial","Tone Dial","Vision Dial","Water Dial"]],
 [141,"Den Den Mushi",["Standard Den Den Mushi","Baby Den Den Mushi","Black Den Den Mushi"]],
 [142,"Den Den Mushi",["White Den Den Mushi","Golden Den Den Mushi","Silver Den Den Mushi","Surveillance Den Den Mushi","Visual Den Den Mushi"]]
];
export const advancedEquipment=groups.flatMap(([rulePage,category,names])=>names.map(name=>{
 const id=`ocean-sovereigns-d20-buch-advanced-${rulePage}-${name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`;
 return [id,{name,type:"equipment",system:{name,rulePage,category,quantity:1,equipped:false,
  description:`${category} reference. Rules and effects: Ocean Sovereigns D20 · PDF page ${rulePage}.`},flags:{"ocean-sovereigns-d20":{bookEquipment:id}}}];
}));
