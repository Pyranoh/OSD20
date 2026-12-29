// Source rulebook 2.0.1 — English terminology used internally by the rules catalog.
export const ATTRIBUTES = {
  str: { label: "Strength", abbr: "STR" },
  con: { label: "Constitution", abbr: "CON" },
  dex: { label: "Dexterity", abbr: "DEX" },
  int: { label: "Intelligence", abbr: "INT" },
  wis: { label: "Wisdom", abbr: "WIS" },
  cha: { label: "Charisma", abbr: "CHA" }
};
export const ATTRIBUTE_KEYS = Object.keys(ATTRIBUTES);

// Primary Skills (rulebook p.152), Save Skills (p.171).
// attributePrimary/attributeSecondary are the rulebook options; "higher" = Defense/Initiative (higher of DEX/INT).
export const PRIMARY_SKILLS = {
  weaponAttack:   { label: "Weapon Attack",   attributePrimary: "str", attributeSecondary: "dex", category: true },
  unarmedStrike:  { label: "Unarmed Strike", attributePrimary: "str", attributeSecondary: "dex" },
  rangedShot:     { label: "Ranged Shot",     attributePrimary: "dex", attributeSecondary: "wis", category: true },
  defense:        { label: "Defense",         attributePrimary: "dex", attributeSecondary: "int" },
  initiative:     { label: "Initiative",      attributePrimary: "dex", attributeSecondary: "int" },
  fortitudeSave:  { label: "Fortitude Save",  attributePrimary: "con", attributeSecondary: "" },
  reflexSave:     { label: "Reflex Save",     attributePrimary: "dex", attributeSecondary: "" },
  willpowerSave:  { label: "Willpower Save",  attributePrimary: "wis", attributeSecondary: "" }
};
export const PRIMARY_SKILL_KEYS = Object.keys(PRIMARY_SKILLS);

// Secondary Skills (p.154) with their rulebook key attribute.
export const SECONDARY_SKILL_CATALOG = {
  appraise:      { label: "Appraise",           attribute: "int" },
  balance:       { label: "Balance",            attribute: "dex" },
  bluff:         { label: "Bluff",              attribute: "cha" },
  climb:         { label: "Climb",              attribute: "str" },
  concentration: { label: "Concentration",      attribute: "con" },
  cooking:       { label: "Cooking",            attribute: "wis" },
  diplomacy:     { label: "Diplomacy",          attribute: "cha" },
  engineering:   { label: "Engineering",        attribute: "wis" },
  escapeArtist:  { label: "Escape Artist",      attribute: "dex" },
  gatherInformation: { label: "Gather Information", attribute: "cha" },
  heal:          { label: "Heal",               attribute: "wis" },
  hide:          { label: "Hide",               attribute: "dex" },
  intimidate:    { label: "Intimidate",         attribute: "cha" },
  invent:        { label: "Invent",             attribute: "int" },
  jump:          { label: "Jump",               attribute: "str" },
  knowledge:     { label: "Knowledge",          attribute: "wis" },
  listen:        { label: "Listen",             attribute: "wis" },
  moveSilently:  { label: "Move Silently",      attribute: "dex" },
  navigation:    { label: "Navigation",         attribute: "int" },
  perform:       { label: "Perform",            attribute: "cha" },
  research:      { label: "Research",           attribute: "wis" },
  ride:          { label: "Ride",               attribute: "dex" },
  sailing:       { label: "Sailing",            attribute: "wis" },
  search:        { label: "Search",             attribute: "int" },
  senseMotive:   { label: "Sense Motive",       attribute: "wis" },
  sleightOfHand: { label: "Sleight of Hand",    attribute: "dex" },
  spot:          { label: "Spot",               attribute: "wis" },
  trapping:      { label: "Trapping",           attribute: "dex" },
  tumble:        { label: "Tumble",             attribute: "dex" },
  useRope:       { label: "Use Rope",           attribute: "dex" }
};
export const RESISTANCES = {
  corrosive: "Corrosive", cold: "Cold", electric: "Electric",
  energy: "Energy", heat: "Heat", sonic: "Sonic"
};
export const DAMAGE_TYPES = ["physical", ...Object.keys(RESISTANCES)];

export const RACES = ["Human", "Merfolk", "Fishman", "Giant", "Sky Tribesman", "Kuja", "Cyborg", "Longarm Tribesman", "Longleg Tribesman"];
export const CLASSES = ["Brawler", "Marksman", "Rogue", "Specialist", "Swordsman", "Warrior"];
export const CAREERS = ["Bounty Hunter", "Chef", "Doctor", "Marine", "Musician", "Navigator", "Pirate", "Scientist", "Shipwright"];
export const PRESTIGE_CLASSES = ["Aquatic Karate Master", "Assassin", "Berserker", "Brigand", "Fencer", "Fiend", "Guardian", "Gunslinger", "Okama Kenpo Master", "Pyromancer", "Rokushiki Master", "Sky Knight", "Sniper", "Storm Lord"];
export const PRESTIGE_CAREERS = ["Admiral", "Butcher", "Headhunter", "Maestro", "Mechanic", "Meteorologist", "Surgeon", "Tinkerer", "Yonko"];
export const ALIGNMENTS = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"];

// Character Sizes (p.23): space/reach in feet.
export const SIZES = {
  Small:      { space: 5,  reach: 5,  attackBonus: 1,  defenseBonus: 1,  str: -1, con: -1, dex: 1 },
  Medium:     { space: 5,  reach: 5,  attackBonus: 0,  defenseBonus: 0,  str: 0,  con: 0,  dex: 0 },
  Large:      { space: 10, reach: 10, attackBonus: -1, defenseBonus: -1, str: 1,  con: 1,  dex: -1 },
  Huge:       { space: 15, reach: 15, attackBonus: -2, defenseBonus: -2, str: 2,  con: 2,  dex: -2 },
  Gargantuan: { space: 20, reach: 20, attackBonus: -3, defenseBonus: -3, str: 3,  con: 3,  dex: -3 },
  Colossal:   { space: 30, reach: 30, attackBonus: -4, defenseBonus: -4, str: 4,  con: 4,  dex: -4 }
};

// Level Experience Needed (p.17).
export const XP_TABLE = [0, 1000, 3000, 6000, 10000, 15000, 21000, 28000, 36000, 45000, 55000, 66000, 78000, 91000, 105000, 120000, 136000, 153000, 171000, 190000];
export function xpForLevel(level) {
  if (level <= 20) return XP_TABLE[Math.min(Math.max(level, 1), 20) - 1];
  let xp = XP_TABLE[19];
  for (let l = 20; l < level; l++) xp += 1000 * l;
  return xp;
}
export function levelForXp(xp) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp && level < 99) level++;
  return level;
}

// Brawler Damage table (p.152), "+Attr. Mod" is added by the roll formula.
export const BRAWLER_DAMAGE = ["1d3", "1d4", "1d6", "1d6", "1d6+1", "1d8", "1d8", "1d8+1", "1d10", "1d10", "2d6", "2d6", "2d6+1", "2d6+1", "2d6+2", "2d6+2", "2d8", "2d8", "2d8", "3d6"];

// Ships (p.143): Size, Cargo, Max Crew, Top Speed (knots), Cannons, HP, DR.
export const SHIP_TYPES = {
  "Sloop":            { size: "S", cargo: 0.5, maxCrew: 3,   topSpeed: 15, cannons: 0,  hp: 60,  dr: 1 },
  "Caravel":          { size: "S", cargo: 1,   maxCrew: 5,   topSpeed: 15, cannons: 1,  hp: 70,  dr: 1 },
  "Lugger":           { size: "S", cargo: 1,   maxCrew: 8,   topSpeed: 16, cannons: 1,  hp: 80,  dr: 2 },
  "Schooner":         { size: "M", cargo: 2,   maxCrew: 10,  topSpeed: 15, cannons: 5,  hp: 100, dr: 2 },
  "Corsair":          { size: "M", cargo: 9,   maxCrew: 40,  topSpeed: 17, cannons: 10, hp: 200, dr: 3 },
  "Galley":           { size: "M", cargo: 3,   maxCrew: 50,  topSpeed: 9,  cannons: 2,  hp: 100, dr: 2 },
  "Brig Sloop":       { size: "M", cargo: 10,  maxCrew: 80,  topSpeed: 15, cannons: 5,  hp: 180, dr: 3 },
  "Frigate":          { size: "M", cargo: 20,  maxCrew: 150, topSpeed: 12, cannons: 10, hp: 400, dr: 6 },
  "Brigantine":       { size: "L", cargo: 8,   maxCrew: 100, topSpeed: 13, cannons: 6,  hp: 260, dr: 4 },
  "Clipper":          { size: "L", cargo: 3,   maxCrew: 120, topSpeed: 19, cannons: 4,  hp: 140, dr: 2 },
  "Carrack":          { size: "L", cargo: 10,  maxCrew: 160, topSpeed: 8,  cannons: 2,  hp: 400, dr: 5 },
  "Galleon":          { size: "L", cargo: 35,  maxCrew: 450, topSpeed: 16, cannons: 30, hp: 600, dr: 8 },
  "Man-o-war":        { size: "L", cargo: 50,  maxCrew: 800, topSpeed: 10, cannons: 40, hp: 800, dr: 10 },
  "Submarine (Sml)":  { size: "S", cargo: 5,   maxCrew: 50,  topSpeed: 20, cannons: 2,  hp: 140, dr: 8 },
  "Submarine (Med.)": { size: "M", cargo: 15,  maxCrew: 100, topSpeed: 25, cannons: 6,  hp: 300, dr: 12 }
};
export const SHIP_PARTS = ["Masts", "Hull", "Gunports", "Basic Cabins", "Keel", "Rudder", "Sails", "Deck", "Engine Room"];
export const SHIP_FEATS = ["Ghostly Repairs", "Spiritual Aggression", "Musical Phantom", "Speedy Specter", "Grateful Goodbye", "Last Chance Repairs", "Inexplicable Rescue"];

// Feat categories are color-coded in the rulebook (p.14).
export const FEAT_CATEGORIES = ["BUFF", "CRAFTING", "DAMAGE", "DEBUFF", "MISC", "SKILL BONUS", "STANCE", "STAT BONUS"];
export const FEAT_SOURCES = ["General", "Class", "Career", "Prestige Class", "Prestige Career", "Rokushiki", "Haki", "Devil Fruit", "Racial"];

export const WEAPON_CATEGORIES = [
  "Light One-Hand Melee Weapons", "Heavy One-Hand Melee Weapons", "Two-Handed Melee Weapons",
  "Ranged Weapons", "Martial Weapons", "Natural Weapons"
];
export const ARMOR_TYPES = ["Light Armor", "Medium Armor", "Heavy Armor", "Shield"];
export const FRUIT_TYPES = ["Wonderweave", "Wildblood", "Elementwake"];
export const ALIGNMENTS_LIST = ALIGNMENTS;
export default {
  ATTRIBUTES, ATTRIBUTE_KEYS, PRIMARY_SKILLS, PRIMARY_SKILL_KEYS, SECONDARY_SKILL_CATALOG,
  RESISTANCES, DAMAGE_TYPES, RACES, CLASSES, CAREERS, PRESTIGE_CLASSES, PRESTIGE_CAREERS,
  ALIGNMENTS, SIZES, XP_TABLE, xpForLevel, levelForXp, BRAWLER_DAMAGE,
  SHIP_TYPES, SHIP_PARTS, SHIP_FEATS, FEAT_CATEGORIES, FEAT_SOURCES,
  WEAPON_CATEGORIES, ARMOR_TYPES, FRUIT_TYPES
};
