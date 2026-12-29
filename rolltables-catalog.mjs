import {sourceLine} from "./rule-references.mjs";
import { RACES, CLASSES, CAREERS, FRUIT_TYPES } from "./catalog.mjs";
import { DISADVANTAGES } from "./creation-feats.mjs";
import { shipChoices } from "./ship-generator.mjs";

// Foundry v14 BaseTableResult uses name/description/documentUuid, and string
// types "text"/"document". These are plain sources for a native RollTable pack.
const icons = {
  weapon: "icons/svg/sword.svg",
  armor: "icons/svg/shield.svg",
  equipment: "icons/svg/item-bag.svg",
  text: "icons/svg/d20.svg"
};
const safePart = /^[a-zA-Z0-9_-]+$/;
const uuidPattern = /^Compendium\.ocean-sovereigns-d20\.[A-Za-z0-9_-]+\.Item\.[A-Za-z0-9]{16}$/;
const id = (table, index = 0) => "GLRoll" + table.toString(36).padStart(3, "0") + index.toString(36).padStart(7, "0");
const escape = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rule = page => "<p>"+sourceLine(page)+"</p>";
const textRows = (names, page) => names.map(name => ({ name, description: rule(page) }));
const text = (value) => `<p>${escape(value)}</p>`;
const fruitTypeNotes = {
  Wonderweave: "A power that changes the user’s body, lets them produce a substance, or affects their surroundings.",
  Wildblood: "An animal transformation, with full or hybrid forms.",
  Elementwake: "A power that lets the user take the form of an element."
};
// A selected group of prompts from page 112, not a catalog of premade fruits.
const fruitIdeas = [
  "Absorb", "Ash", "Bamboo", "Bat", "Beetle", "Bind", "Blink", "Burrow", "Chill", "Cloth", "Cloud", "Crab",
  "Crane", "Cyclone", "Echo", "Eel", "Erase", "Firefly", "Flash", "Fold", "Fox", "Gas", "Gecko", "Glass",
  "Glow", "Glide", "Hail", "Honey", "Ink", "Jellyfish", "Key", "Knit", "Lock", "Mammoth", "Memory",
  "Mirror", "Mist", "Mold", "Music", "Octopus", "Oil", "Owl", "Paper", "Perfume", "Puppet", "Raven",
  "Repel", "Rose", "Salt", "Seal", "Silk", "Soot", "Static", "Steam", "Tortoise", "Triceratops", "Vacuum",
  "Whale", "Wing", "Wire", "Wood"
];
// IDs stay fixed even if the table display labels change.
const definitions = [
  [1, "race", "Random Race", "An even draw among playable races. Determine choices such as Sky Tribe and Cyborg ancestry separately.",
    textRows(RACES, "24–32")],
  [2, "class", "Random Class", "The six base classes. Check prerequisites against the completed character before creation.",
    textRows(CLASSES, "33–57")],
  [3, "career", "Random Career", "The nine starting careers. This is not a Prestige Career table.",
    textRows(CAREERS, "58–76")],
  [4, "disadvantage", "Random Disadvantage", "A prompt from the rulebook’s Disadvantages list. Choose distinct traits where required.",
    DISADVANTAGES.map(({ label, page }) => ({ name: label, description: rule(page) }))],
  [5, "fruit-type", "Power Vegetable Types", "A reference draw for the DM, not a grant of Power Vegetable powers. Equal weights here are not the rarity of fruit types in the world.",
    FRUIT_TYPES.map(name => ({ name, description: text(fruitTypeNotes[name]) + rule(110) }))],
  [6, "fruit-idea", "Power Vegetable Power Ideas", "A selection of the rulebook’s power keywords. The DM decides the fruit type and works with the player on the feats. Do not reroll a power unless it is already taken.",
    textRows(fruitIdeas, 112)],
  [7, "ship-type", "Random Ship Type", "The rulebook’s hulls and mini ships. Use the Ship and Vehicle Generator to create an actor.",
    Object.entries(shipChoices).map(([name, v]) => ({
      name, description: text(`${v.topSpeed} knots; maximum crew ${v.maxCrew}.${v.size ? ` Size ${v.size}; ${v.hp} HP, ${v.dr} DR, ${v.cargo} t cargo, ${v.cannons} cannon slots.` : " HP, DR and cargo capacity not specified."}`) + rule(v.page)
    }))]
];
const linkedKinds = [
  [8, "weapon", "Random Weapon", "Draws a weapon linked directly to its Item compendium entry."],
  [9, "armor", "Random Armor or Shield", "Draws an armor or shield linked directly to its Item compendium entry."],
  [10, "equipment", "Random Equipment", "Draws gear linked directly to its Item compendium entry."]
];

function itemRows(linked, kind) {
  const dedup = new Map();
  for (const entry of linked) {
    const item = entry?.document ?? entry?.item ?? entry;
    if (item?.type !== kind || !item.name) continue;
    const pack = entry.packId ?? entry.pack ?? entry.collection;
    const short = typeof pack === "string" ? pack.replace(/^ocean-sovereigns-d20\./, "") : "";
    const candidate = entry.uuid ?? (safePart.test(short) && item._id
      ? `Compendium.ocean-sovereigns-d20.${short}.Item.${item._id}` : "");
    if (!uuidPattern.test(candidate)) throw new Error(`Invalid compendium Item UUID for "${item.name}": ${candidate}`);
    const page = Number(item.system?.rulePage);
    dedup.set(candidate, {
      name: item.name, description: Number.isInteger(page) && page > 0 ? rule(page) : "",
      uuid: candidate, img: item.img || icons[kind]
    });
  }
  return [...dedup.values()].sort((a,b) => a.name.localeCompare(b.name, "en") || a.uuid.localeCompare(b.uuid, "en"));
}

function table([number, key, name, summary, rows], img = icons.text) {
  return {
    _id: id(number), name, img, description: text(summary),
    formula: `1d${rows.length}`, replacement: true, displayRoll: true,
    flags: { "ocean-sovereigns-d20": { rollTable: key } },
    results: rows.map((row, i) => ({
      _id: id(number, i + 1), type: row.uuid ? "document" : "text",
      name: row.name, description: row.description ?? "", img: row.img || img,
      ...(row.uuid ? { documentUuid: row.uuid } : {}),
      range: [i + 1, i + 1], weight: 1, drawn: false
    }))
  };
}

/**
 * Build importable native sources for an ocean-sovereigns-d20 RollTable compendium.
 * linkedItems takes pack assignments plus already-stable Item sources,
 * e.g. { packId: "ocean-sovereigns-d20.weapons", document: { _id, type, name, img } }.
 */
export function buildRollTables(linkedItems = []) {
  const tables = definitions.map(d => table(d));
  for (const [number, kind, name, summary] of linkedKinds) {
    const rows = itemRows(linkedItems, kind);
    if (rows.length) tables.push(table([number, kind, name, summary, rows], icons[kind]));
  }
  return tables;
}
