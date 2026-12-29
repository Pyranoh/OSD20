import { ATTRIBUTES, PRIMARY_SKILLS, RESISTANCES, SHIP_TYPES } from "./catalog.mjs";
const F = foundry.data.fields;
const { SchemaField, NumberField, StringField, BooleanField, ArrayField, ObjectField, HTMLField } = F;

const num = (initial = 0, extra = {}) => new NumberField({ initial, required: true, nullable: false, integer: true, ...extra });
const str = (initial = "", extra = {}) => new StringField({ initial, required: true, nullable: false, blank: true, ...extra });
const bool = (initial = false) => new BooleanField({ initial, required: true, nullable: false });
// hp.bonus intentionally excluded from the schema literal below via SchemaField extras.
const ArrayFieldRef = F.ArrayField;
const html = (initial = "") => new HTMLField({ initial, required: true, nullable: false });

const attributeFields = () => Object.fromEntries(Object.keys(ATTRIBUTES).map(key => [key, new SchemaField({
  base: num(8),
  bonus: num(0),
  tempMod: num(0),
  value: num(8),
  mod: num(-1)
})]));

const resistanceFields = () => Object.fromEntries(Object.keys(RESISTANCES).map(key => [key, num(0)]));

const primarySkillFields = () => Object.fromEntries(Object.entries(PRIMARY_SKILLS).map(([key, def]) => [key, new SchemaField({
  rank: num(1),
  favored: bool(false),
  misc: num(0),
  attributePrimary: str(def.attributePrimary, { choices: ["str", "dex", "con", "int", "wis", "cha"] }),
  attributeSecondary: str(def.attributeSecondary, { choices: ["", "str", "dex", "con", "int", "wis", "cha"] }),
  category: str(""),
  total: num(0)
})]));

const secondarySkillFields = () => new SchemaField({
  rank: num(0),
  favored: bool(false),
  unlocked: bool(false),
  misc: num(0),
  attribute: str(""),
  total: num(0)
});

function commonPCSchema() {
  return {
    biography: html(""),
    // Basic Information (p.18)
    age: str(""),
    gender: str(""),
    height: str(""),
    weight: str(""),
    skinColor: str(""),
    eyeColor: str(""),
    hairColor: str(""),
    alignment: str("", { choices: ["", "Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"] }),
    // Level / XP (p.17)
    level: num(1, { min: 0 }),
    xp: num(0, { min: 0 }),
    // Race / Class / Career (p.18)
    race: str("Human"),
    class: str(""),
    career: str(""),
    prestigeClass: str(""),
    prestigeCareer: str(""),
    size: str("Medium", { choices: ["Small", "Medium", "Large", "Huge", "Gargantuan", "Colossal"] }),
    // Resources
    hp: new SchemaField({ value: num(0, { min: 0 }), max: num(0, { min: 0 }), bonus: num(0), nonlethal: num(0, { min: 0 }), temp: num(0) }),
    dr: num(1),
    drMisc: num(0),
    // Movement (feet per turn) — base 30 lowered by armor speed adjustment in derived data
    speed: new SchemaField({
      base: num(30), land: num(30), swim: num(0), fly: num(0), climb: num(0),
      armorAdjustment: num(0)
    }),
    // Attributes (p.22)
    attributes: new SchemaField(attributeFields()),
    // Primary + Save Skills (p.152, p.171)
    skills: new SchemaField({
      primary: new SchemaField(primarySkillFields()),
      secondary: new ObjectField({ initial: {}, required: true, nullable: false })
    }),
    resistances: new SchemaField(resistanceFields()),
    // Beli (money) & equipment capacity (p.18: starting money 100,000 Beli)
    currency: num(100000, { min: 0 }),
    capacity: num(0, { min: 0 }),
    // Power Vegetable (p.110) & Haki (p.109) quick fields on the character
    devilFruit: new SchemaField({ name: str(""), type: str("", { choices: ["", "Wonderweave", "Wildblood", "Elementwake"] }), description: html("") }),
    notes: html("")
  };
}

export class PCModel extends foundry.abstract.TypeDataModel {
  static defineSchema() { return commonPCSchema(); }
  _prepareDerivedData() {
    const s = this;
    // Attributes: value = base + bonus; mod = floor((value-10)/2) + tempMod
    for (const a of Object.values(s.attributes)) {
      a.value = a.base + a.bonus;
      a.mod = Math.floor((a.value - 10) / 2) + (a.tempMod || 0);
    }
    const defSkill = s.skills.primary?.defense;
    // Primary skills: total = 1d20 term = rank + primary attribute mod + misc (+favored handled via rank itself)
    // Defense & Initiative use the HIGHER of their two attribute modifiers (p.153).
    for (const [key, skill] of Object.entries(s.skills.primary ?? {})) {
      let amod = 0;
      if (key === "defense" || key === "initiative") {
        const p = skill.attributePrimary ? s.attributes[skill.attributePrimary]?.mod ?? 0 : 0;
        const q = skill.attributeSecondary ? s.attributes[skill.attributeSecondary]?.mod ?? 0 : 0;
        amod = Math.max(p, q);
        skill.attributeMod = amod;
      } else {
        amod = skill.attributePrimary ? s.attributes[skill.attributePrimary]?.mod ?? 0 : 0;
        skill.attributeMod = amod;
      }
      skill.total = (skill.rank || 0) + amod + (skill.misc || 0);
    }
    // Secondary skills: stored as free-form object (unlocked via Class/Career); total = rank + attribute mod + misc
    for (const skill of Object.values(s.skills.secondary ?? {})) {
      if (!skill || typeof skill !== "object") continue;
      const amod = skill.attribute ? s.attributes[skill.attribute]?.mod ?? 0 : 0;
      skill.total = (skill.rank || 0) + amod + (skill.misc || 0);
    }
    // HP (p.14): (CON mod + 5) x level, recalculated live; manual feats/bonuses go to hp.bonus
    const conMod = s.attributes.con?.mod ?? 0;
    s.hp.calculatedMax = Math.max(0, (conMod + 5) * Math.max(1, s.level || 1)) + (s.hp.bonus || 0);
    if (!s.hp.max) s.hp.max = s.hp.calculatedMax;
    // DR (p.14): natural DR = level (max 20) + misc
    s.dr = Math.min(20, Math.max(0, s.level || 0)) + (s.drMisc || 0);
    // Speed: base minus armor adjustment (equipped armor contributes in Actor.prepareDerivedData)
    s.speed.land = Math.max(0, (s.speed.base || 0) + (s.speed.armorAdjustment || 0));
    // Initiative total (mirror of Initiative primary skill) for @initiativeBonus rolls & combat tracker
    s.initiativeBonus = s.skills.primary?.initiative?.total ?? 0;
    s.defenseBonus = (defSkill?.total ?? 0);
  }
}

export class NPCModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...commonPCSchema(),
      cr: num(1),
      dmg: str("1d4"),
      attackBonus: num(0),
      xp: num(0)
    };
  }
  _prepareDerivedData() { PCModel.prototype._prepareDerivedData.call(this); }
}

export class ShipModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      shipType: str("", { choices: ["", ...Object.keys(SHIP_TYPES)] }),
      size: str("M", { choices: ["S", "M", "L"] }),
      hp: new SchemaField({ value: num(0, { min: 0 }), max: num(0, { min: 0 }) }),
      dr: num(0),
      topSpeed: num(0),
      cargo: str(""),
      maxCrew: num(0),
      crew: str(""),
      cannons: num(0),
      cannonDamage: str("2d6"),
      cannonBonus: num(0),
      captain: str(""),
      firstMate: str(""),
      faction: str(""),
      notes: html(""),
      supplies: new SchemaField({ wood: str("Pine"), metal: str("Iron"), cloth: str("Wool") }),
      parts: new ObjectField({ initial: {}, required: true, nullable: false }),
      engine: new SchemaField({
        hasEngine: bool(false), fuel: str("Oil"), barrels: num(3, { min: 0, max: 3 }),
        paddlewheels: bool(false), coupDeBurst: bool(false), soldierDock: str("")
      }),
      // Klabautermann / Ship Leveling (p.148)
      klabautermann: new SchemaField({ level: num(1, { min: 1 }), xp: num(0, { min: 0 }), mood: str("") }),
      shipFeats: new ArrayField(str(""), { initial: [], required: true, nullable: false })
    };
  }
  _prepareDerivedData() {
    const s = this;
    const base = SHIP_TYPES[s.shipType];
    if (base && !s._customized) {
      // Base stats from the Shipbuilding table (p.143) until the GM edits them.
      s.size = base.size; s.maxCrew = base.maxCrew; s.topSpeed = base.topSpeed;
      s.cannons = base.cannons; s.dr = base.dr;
      if (!s.hp.max) s.hp.max = base.hp;
    }
  }
}

const weaponSchema = () => ({
  description: html(""),
  category: str("Light One-Hand Melee Weapons"),
  weaponType: str("Martial"),
  dmg: str("1d6"),
  damageType: str("physical", { choices: ["physical", "corrosive", "cold", "electric", "energy", "heat", "sonic"] }),
  critRange: str("20"),
  critMult: str("x2"),
  melee: num(5),
  range: num(0),
  reqStr: num(0),
  price: num(0),
  reload: num(0),
  dial: str(""),
  attackBonus: num(0),
  proficient: bool(true),
  quantity: num(1, { min: 0 }),
  weight: num(0, { min: 0 }),
  equipped: bool(true)
});
const armorSchema = () => ({
  description: html(""),
  armorType: str("Light Armor", { choices: ["Light Armor", "Medium Armor", "Heavy Armor", "Shield"] }),
  defBonus: num(0),
  maxDexBonus: num(99),
  armPenalty: num(0),
  speedPenalty: num(0),
  price: num(0),
  resistances: new SchemaField(resistanceFields()),
  equipped: bool(false),
  quantity: num(1, { min: 0 })
});
export class WeaponModel extends foundry.abstract.TypeDataModel { static defineSchema() { return weaponSchema(); } }
export class ArmorModel extends foundry.abstract.TypeDataModel { static defineSchema() { return armorSchema(); } }
export class GearModel extends foundry.abstract.TypeDataModel {
  static defineSchema() { return { description: html(""), category: str(""), price: num(0), quantity: num(1, { min: 0 }), weight: num(0, { min: 0 }), equipped: bool(true) }; }
}
export class FruitModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: html(""),
      fruitType: str("Wonderweave", { choices: ["Wonderweave", "Wildblood", "Elementwake"] }),
      devilFruitUser: bool(true),
      awakening: bool(false),
      weakness: str(""),
      price: num(0)
    };
  }
}
export class FeatModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: html(""),
      category: str("BUFF", { choices: ["BUFF", "CRAFTING", "DAMAGE", "DEBUFF", "MISC", "SKILL BONUS", "STANCE", "STAT BONUS"] }),
      source: str("General"),
      prerequisites: str(""),
      benefit: html(""),
      uses: new SchemaField({ value: num(0, { min: 0 }), max: num(0, { min: 0 }) })
    };
  }
}
export class DisadvantageModel extends foundry.abstract.TypeDataModel {
  static defineSchema() { return { description: html(""), severity: str("") }; }
}
export class SkillModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: html(""),
      rank: num(0),
      favored: bool(false),
      attribute: str("", { choices: ["", "str", "dex", "con", "int", "wis", "cha"] }),
      misc: num(0),
      total: num(0)
    };
  }
  _prepareDerivedData() {
    const actor = this.parent?.parent;
    const amod = actor?.system?.attributes?.[this.attribute]?.mod ?? 0;
    this.total = (this.rank || 0) + amod + (this.misc || 0);
  }
}
export class PowerModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: html(""),
      powerType: str("", { choices: ["", "Power Vegetable", "Haki", "Rokushiki", "Race", "Class", "Career", "Special"] }),
      source: str(""),
      dc: num(0),
      damage: str(""),
      damageType: str("physical"),
      uses: new SchemaField({ value: num(0, { min: 0 }), max: num(0, { min: 0 }) })
    };
  }
}

// Model registry consumed by main.mjs
export const DATA_MODELS = {
  Actor: { character: PCModel, npc: NPCModel, ship: ShipModel },
  Item: { weapon: WeaponModel, armor: ArmorModel, equipment: GearModel, devilFruit: FruitModel, feat: FeatModel, disadvantage: DisadvantageModel, skill: SkillModel, power: PowerModel }
};
export { secondarySkillFields };
