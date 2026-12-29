import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import * as catalog from "./catalog.mjs";

// --- Catalog sanity ---
assert.equal(catalog.ATTRIBUTES.str.label, "Strength");
assert.equal(catalog.PRIMARY_SKILLS.weaponAttack.label, "Weapon Attack");
assert.equal(catalog.PRIMARY_SKILLS.willpowerSave.label, "Willpower Save");
assert.equal(catalog.SECONDARY_SKILL_CATALOG.engineering.attribute, "wis");
assert.equal(catalog.SECONDARY_SKILL_CATALOG.sleightOfHand.label, "Sleight of Hand");
assert.equal(catalog.xpForLevel(1), 0);
assert.equal(catalog.xpForLevel(2), 1000);
assert.equal(catalog.xpForLevel(20), 190000);
assert.equal(catalog.levelForXp(45000), 10);
assert.equal(catalog.BRAWLER_DAMAGE[5], "1d8");
assert.equal(catalog.SHIP_TYPES["Galleon"].hp, 600);
assert.equal(catalog.SIZES.Large.space, 10);

// --- Mock Foundry environment (same technique as the old test) ---
globalThis.CONFIG = { Actor: { dataModels: {} }, Item: { dataModels: {} }, Combat: {} };
globalThis.game = {};
globalThis.Hooks = { once: (e, fn) => {} };
class Field { constructor(o = {}) { this.o = o; } }
class TypeDataModel {}
class Doc {
  constructor(data = {}) { Object.assign(this, data); this.system ??= {}; }
  prepareData() {}
  getRollData() { return structuredClone(this.system ?? {}); }
  validate() { return true; }
}
class FakeActor extends Doc {
  prepareDerivedData() {}
  getRollData() { return { ...structuredClone(this.system ?? {}), initiativeBonus: this.system.initiativeBonus ?? 0 }; }
}
class FakeItem extends Doc {}
const fieldsProxy = new Proxy({}, { get: (_t, p) => class extends Field { constructor(o) { super(o); } } });
globalThis.foundry = {
  documents: { Actor: FakeActor, Item: FakeItem, ChatMessage: { getSpeaker: ({ actor }) => actor?.name } },
  abstract: { TypeDataModel },
  data: { fields: fieldsProxy },
  applications: {
    api: { HandlebarsApplicationMixin: b => b, DialogV2: { wait: async () => "roll" } },
    sheets: { ActorSheetV2: class { constructor() { this.document = null; this.isEditable = true; } }, ItemSheetV2: class { constructor() { this.document = null; this.isEditable = true; } } },
    apps: { DocumentSheetConfig: { registerSheet: () => {} } },
    handlebars: { renderTemplate: async () => "" }
  },
  dice: { Roll: class { constructor(f, d) { this.formula = f; this.data = d; } async evaluate() { this.total = 10; } async toMessage(o) { this.message = o; } } }
};
globalThis.ui = { notifications: { info: () => {}, warn: () => {}, error: (m) => { throw new Error(m); } } };

// Stub documentClass behaviors used by main.mjs at import time.
class SheetBase {
  constructor() { this.element = null; this.tab = "main"; }
  async _prepareContext() { return {}; }
  _processFormData(e, f, d) { return d; }
  _onRender() {}
}
foundry.applications.sheets.ActorSheetV2 = SheetBase;
foundry.applications.sheets.ItemSheetV2 = SheetBase;

const { OPActor } = await import("./main.mjs");
const { PCModel, ShipModel, WeaponModel } = await import("./systems.mjs");

// --- Derived data: attributes, HP, DR, skills ---
const pc = new OPActor();
pc.type = "character";
pc.name = "Test Pirate";
const model = Object.create(PCModel.prototype);
model.attributes = {
  str: { base: 16, bonus: 0, tempMod: 0, value: 0, mod: 0 },
  con: { base: 14, bonus: 0, tempMod: 0, value: 0, mod: 0 },
  dex: { base: 12, bonus: 0, tempMod: 0, value: 0, mod: 0 },
  int: { base: 10, bonus: 0, tempMod: 0, value: 0, mod: 0 },
  wis: { base: 10, bonus: 0, tempMod: 0, value: 0, mod: 0 },
  cha: { base: 8, bonus: 0, tempMod: 0, value: 0, mod: 0 }
};
model.level = 3;
model.xp = 3000;
model.currency = 100000;
model.hp = { value: 0, max: 0, bonus: 0, nonlethal: 0, temp: 0 };
model.drMisc = 0;
model.speed = { base: 30, land: 30, swim: 0, fly: 0, climb: 0, armorAdjustment: 0 };
model.skills = {
  primary: {
    weaponAttack: { rank: 6, favored: true, misc: 1, attributePrimary: "str", attributeSecondary: "dex", category: "Longsword", total: 0 },
    unarmedStrike: { rank: 1, favored: false, misc: 0, attributePrimary: "str", attributeSecondary: "dex", total: 0 },
    rangedShot: { rank: 2, favored: false, misc: 0, attributePrimary: "dex", attributeSecondary: "wis", category: "", total: 0 },
    defense: { rank: 4, favored: true, misc: 0, attributePrimary: "dex", attributeSecondary: "int", total: 0 },
    initiative: { rank: 3, favored: false, misc: 0, attributePrimary: "dex", attributeSecondary: "int", total: 0 },
    fortitudeSave: { rank: 1, favored: false, misc: 0, attributePrimary: "con", attributeSecondary: "", total: 0 },
    reflexSave: { rank: 1, favored: false, misc: 0, attributePrimary: "dex", attributeSecondary: "", total: 0 },
    willpowerSave: { rank: 1, favored: false, misc: 0, attributePrimary: "wis", attributeSecondary: "", total: 0 }
  },
  secondary: { engineering: { rank: 5, favored: false, unlocked: true, misc: 0, attribute: "wis", total: 0 } }
};
model.resistances = { corrosive: 0, cold: 0, electric: 0, energy: 0, heat: 3, sonic: 0 };
PCModel.prototype._prepareDerivedData.call(model);
assert.equal(model.attributes.str.mod, 3);        // 16 -> +3
assert.equal(model.attributes.con.mod, 2);        // 14 -> +2
assert.equal(model.attributes.cha.mod, -1);       // 8 -> -1
assert.equal(model.skills.primary.weaponAttack.total, 10);  // 6 + 3 + 1
assert.equal(model.skills.primary.defense.total, 5);        // 4 + max(dex+1, int+0) = 4+1
assert.equal(model.skills.primary.initiative.total, 4);     // 3 + 1
assert.equal(model.skills.primary.fortitudeSave.total, 3);  // 1 + con+2
assert.equal(model.skills.secondary.engineering.total, 5);  // 5 + wis+0
assert.equal(model.hp.calculatedMax, 21);        // (2+5)*3
assert.equal(model.dr, 3);                        // natural DR = level
assert.equal(model.initiativeBonus, 4);
assert.equal(model.speed.land, 30);
console.log("PC derived data OK");

// Ship base stats from the rulebook table
const ship = Object.create(ShipModel.prototype);
Object.assign(ship, { shipType: "Galleon", hp: { value: 0, max: 0 }, dr: 0, topSpeed: 0, cannons: 0, maxCrew: 0, size: "M" });
ShipModel.prototype._prepareDerivedData.call(ship);
assert.equal(ship.hp.max, 600);
assert.equal(ship.dr, 8);
assert.equal(ship.cannons, 30);
console.log("Ship derived data OK");

// --- Manifest ---
const manifest = JSON.parse(readFileSync("system.json", "utf8"));
assert.equal(manifest.compatibility.verified, "14.371");
assert.ok(manifest.documentTypes.Actor.character);
assert.ok(manifest.documentTypes.Item.devilFruit);
assert.ok(manifest.documentTypes.Item.power);
assert.ok(!manifest.documentTypes.Actor.PC, "old PC type must be gone");
for (const p of ["templates/header.hbs", "templates/tabs.hbs", "templates/main.hbs", "templates/combat.hbs", "templates/skills.hbs", "templates/gear.hbs", "templates/story.hbs", "templates/wrapper.hbs", "lang/en.json", "migrate.mjs", "catalog.mjs", "systems.mjs"]) {
  assert.ok(existsSync(p), `missing ${p}`);
}
console.log("Manifest + files OK");

// --- Handlebars rendering of the main template ---
const H = createRequire(import.meta.url)("handlebars");
H.registerHelper("hpPercent", (v, m) => (m > 0 ? Math.round(((v || 0) / m) * 100) : 0));
H.registerHelper("eq", (a, b) => a === b);
H.registerHelper("ne", (a, b) => a !== b);
H.registerHelper("skillTotal", (system, key) => system?.skills?.primary?.[key]?.total ?? 0);
// editor helper stub (Foundry provides the real one)
H.registerHelper("editor", (content) => `<div class="editor">${content ?? ""}</div>`);
H.registerHelper("effectsList", () => `<div class="effects"></div>`);
const header = H.compile(readFileSync("templates/header.hbs", "utf8"));
const main = H.compile(readFileSync("templates/main.hbs", "utf8"));
const combat = H.compile(readFileSync("templates/combat.hbs", "utf8"));
const skills = H.compile(readFileSync("templates/skills.hbs", "utf8"));
const gear = H.compile(readFileSync("templates/gear.hbs", "utf8"));
const ctx = {
  doc: pc, system: model, isActor: true, isCharacter: true, isShip: false, editable: true,
  attributes: Object.entries(model.attributes).map(([key, a]) => ({ key, abbr: key.toUpperCase(), label: key, ...a })),
  races: catalog.RACES, classes: catalog.CLASSES, careers: catalog.CAREERS,
  prestigeClasses: catalog.PRESTIGE_CLASSES, prestigeCareers: catalog.PRESTIGE_CAREERS,
  alignments: catalog.ALIGNMENTS, sizes: Object.keys(catalog.SIZES),
  resistances: Object.entries(model.resistances).map(([key, value]) => ({ key, label: key, value, derived: value })),
  primarySkills: Object.entries(catalog.PRIMARY_SKILLS).map(([key, d]) => ({ key, label: d.label, ...model.skills.primary[key], isSave: key.endsWith("Save"), hasCategory: !!d.category, isDefenseInitiative: key === "defense" || key === "initiative", attrOptions: catalog.ATTRIBUTE_KEYS.map(a => ({ key: a, label: a, primarySelected: model.skills.primary[key].attributePrimary === a, secondarySelected: model.skills.primary[key].attributeSecondary === a })) })),
  secondarySkills: [{ key: "engineering", label: "Engineering", rank: 5, favored: false, misc: 0, attribute: "wis", total: 5, attributeOptions: [] }],
  catalogRemaining: [], weapons: [], armors: [], equipment: [], feats: [], disadvantages: [], skillItems: [], powers: [], fruits: [],
  itemTypes: [{ type: "weapon", label: "Weapon" }], unarmedFormula: "1d3 + 3", xpPercent: 50,
  fruitTypes: ["Paramecia", "Zoan", "Logia"], damageTypes: ["physical", "heat"]
};
for (const [name, tpl] of [["header", header], ["main", main], ["combat", combat], ["skills", skills], ["gear", gear]]) {
  const html = tpl(ctx);
  assert.ok(!html.includes("undefined"), `${name} rendered "undefined"`);
  assert.ok(html.length > 100, `${name} too short`);
  const names = [...html.matchAll(/name="([^"]+)"/g)].map(m => m[1]);
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  assert.deepEqual(dupes, [], `${name} has duplicate field names: ${dupes.join(", ")}`);
  console.log(`template ${name}: OK (${names.length} fields)`);
}
assert.ok(main(ctx).includes("WANTED") || header(ctx).includes("WANTED"));
assert.ok(skills(ctx).includes("Fortitude Save"));
assert.ok(skills(ctx).includes("Engineering"));
console.log("All tests passed.");