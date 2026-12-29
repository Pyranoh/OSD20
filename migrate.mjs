// One-shot migration from the legacy 0.3.x flat schema (PC/NPC/Ship, fruit)
// to the 1.0 data model (character/npc/ship, devilFruit). Run inside a world via:
//   await game.OP.migrate()
// Idempotent: documents already on the new model are skipped.
const TYPE_MAP = { PC: "character", NPC: "npc", Ship: "ship" };
const ITEM_MAP = { fruit: "devilFruit" };

async function migrateActor(actor) {
  const s = actor.system ?? {};
  const update = { type: TYPE_MAP[actor.type] ?? actor.type };
  // HP: old flat hp/hpMax -> hp.value/hp.max
  if (typeof s.hp === "number") {
    update["system.hp.value"] = s.hp;
    update["system.hp.max"] = s.hpMax ?? s.hp;
  }
  if (s.level != null) update["system.level"] = s.level;
  if (s.xp != null) update["system.xp"] = s.xp;
  if (s.currency != null) update["system.currency"] = s.currency;
  if (s.alignment) update["system.alignment"] = s.alignment;
  if (s.race) update["system.race"] = s.race;
  if (s.class) update["system.class"] = s.class;
  if (s.career) update["system.career"] = s.career;
  if (s.age) update["system.age"] = s.age;
  if (s.gender) update["system.gender"] = s.gender;
  if (s.biography) update["system.biography"] = s.biography;
  if (s.fruit) update["system.devilFruit.name"] = s.fruit;
  if (s.dmg) update["system.dmg"] = s.dmg;
  if (s.attackBonus != null) update["system.attackBonus"] = s.attackBonus;
  // Attributes: old {value, bonus:{race,other[]}, mod} -> {base, bonus, mod}
  for (const key of ["str", "con", "dex", "int", "wis", "cha"]) {
    const a = s.attributes?.[key];
    if (!a) continue;
    update[`system.attributes.${key}.base`] = a.value ?? 8;
    const raceBonus = a.bonus && typeof a.bonus === "object" ? (a.bonus.race || 0) : 0;
    update[`system.attributes.${key}.bonus`] = raceBonus;
    update[`system.attributes.${key}.mod`] = a.mod ?? -1;
  }
  // Primary skills keys differ in the old schema.
  const keyMap = { watk: "weaponAttack", uatk: "unarmedStrike", ratk: "rangedShot", def: "defense", initiative: "initiative", fsave: "fortitudeSave", rsave: "reflexSave", wsave: "willpowerSave" };
  for (const [oldKey, newKey] of Object.entries(keyMap)) {
    const row = s.skills?.primary?.[oldKey];
    if (!row) continue;
    update[`system.skills.primary.${newKey}.rank`] = row.rank ?? 1;
    update[`system.skills.primary.${newKey}.misc`] = row.extra ?? 0;
    update[`system.skills.primary.${newKey}.attributePrimary`] = row.attribute?.primary ?? "";
    update[`system.skills.primary.${newKey}.attributeSecondary`] = row.attribute?.secondary ?? "";
    if (row.category) update[`system.skills.primary.${newKey}.category`] = row.category;
  }
  // Resistances carry over as-is.
  for (const k of ["corrosive", "cold", "electric", "energy", "heat", "sonic"]) {
    if (s.resistances?.[k] != null) update[`system.resistances.${k}`] = s.resistances[k];
  }
  // Speed land/water/air -> base/swim
  if (s.speed && typeof s.speed === "object") {
    if (s.speed.land) update["system.speed.base"] = s.speed.land;
    if (s.speed.water) update["system.speed.swim"] = s.speed.water;
    if (s.speed.air) update["system.speed.fly"] = s.speed.air;
  }
  if (s.dr != null) update["system.drMisc"] = Math.max(0, s.dr - (s.level || 1));
  await actor.update(update, { diff: false });
}

async function migrateItem(item) {
  const s = item.system ?? {};
  const update = { type: ITEM_MAP[item.type] ?? item.type };
  if (s.dmg) update["system.dmg"] = s.dmg;
  if (s.description) update["system.description"] = s.description;
  if (s.attackBonus != null) update["system.attackBonus"] = s.attackBonus;
  if (s.critDmg) update["system.critMult"] = s.critDmg;
  if (s.critRng) update["system.critRange"] = s.critRng;
  if (s.melee != null) update["system.melee"] = s.melee;
  if (s.range != null) update["system.range"] = s.range;
  if (s.reqStr != null) update["system.reqStr"] = s.reqStr;
  if (s.price != null) update["system.price"] = s.price;
  if (s.type && item.type === "fruit") update["system.fruitType"] = s.type;
  if (s.req) update["system.prerequisites"] = Array.isArray(s.req) ? s.req.join(", ") : s.req;
  if (s.defBonus != null) update["system.defBonus"] = s.defBonus;
  if (s.dexBonus != null) update["system.maxDexBonus"] = s.dexBonus;
  if (s.armPenalty != null) update["system.armPenalty"] = s.armPenalty;
  if (s.speedPenalty != null) update["system.speedPenalty"] = s.speedPenalty;
  if (s.rank != null) update["system.rank"] = s.rank;
  if (s.favored != null) update["system.favored"] = s.favored;
  if (s.attribute?.primary) update["system.attribute"] = s.attribute.primary;
  if (s.extra != null) update["system.misc"] = s.extra;
  await item.update(update, { diff: false });
}

export async function migrateWorld() {
  const results = [];
  for (const actor of game.actors ?? []) {
    try { await migrateActor(actor); results.push({ doc: actor.name, status: "migrated" }); }
    catch (e) { results.push({ doc: actor.name, status: String(e) }); }
  }
  for (const item of game.items ?? []) {
    try { await migrateItem(item); results.push({ doc: item.name, status: "migrated" }); }
    catch (e) { results.push({ doc: item.name, status: String(e) }); }
  }
  console.table(results);
  ui.notifications.info(`OP D20 migration finished (${results.filter(r => r.status === "migrated").length} documents). Reload the world to refresh the sheets.`);
  return results;
}