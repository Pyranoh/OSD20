import { test } from "node:test";
import assert from "node:assert/strict";
import { shipChoices, shipWeapons, buildShip, renderShipStep, shipGearChoices, shipSteps } from "./ship-generator.mjs";

const book = [
  ["Sloop", "S", 0.5, 3, 15, 0, 60, 1], ["Caravel", "S", 1, 5, 15, 1, 70, 1],
  ["Lugger", "S", 1, 8, 16, 1, 80, 2], ["Schooner", "M", 2, 10, 15, 5, 100, 2],
  ["Corsair", "M", 9, 40, 17, 10, 200, 3], ["Galley", "M", 3, 50, 9, 2, 100, 2],
  ["Brig Sloop", "M", 10, 80, 15, 5, 180, 3], ["Frigate", "M", 20, 150, 12, 10, 400, 6],
  ["Brigantine", "L", 8, 100, 13, 6, 260, 4], ["Clipper", "L", 3, 120, 19, 4, 140, 2],
  ["Carrack", "L", 10, 160, 8, 2, 400, 5], ["Galleon", "L", 35, 450, 16, 30, 600, 8],
  ["Man-o-war", "L", 50, 800, 10, 40, 800, 10], ["Submarine (Sml)", "S", 5, 50, 20, 2, 140, 8],
  ["Submarine (Med.)", "M", 15, 100, 25, 6, 300, 12]
];
const draft = { name: "Meereswind", shipType: "Frigate" };
const ship = (p) => buildShip({ ...draft, ...p });
test("All 15 ship types match the table on page 143", () => {
  for (const [k, size, cargo, crew, speed, cannons, hp, dr] of book) {
    const { type, system: s, items } = ship({ shipType: k });
    assert.equal(type, "ship");
    assert.deepEqual([s.size, s.cargoCapacity, s.maxCrew, s.speed, s.cannons, s.hp, s.hpMax, s.dr], [size, cargo, crew, speed, cannons, hp, hp, dr]);
    assert.deepEqual(items, []);
  }
  assert.equal(Object.keys(shipChoices).length, 18);
});
test("Mini ship profiles distinguish missing stats from published values", () => {
  for (const [k, speed, maxCrew, fuel] of [["Waver", 20, 1, 0.5], ["Small Boat", 6, 4, 2], ["Mini Submarine", 10, 3, 2]]) {
    const { system, flags } = ship({ shipType: k });
    assert.equal(system.speed, speed);
    assert.equal(system.maxCrew, maxCrew);
    assert.equal(flags["ocean-sovereigns-d20"].shipProfile.fuelCapacityBarrels, fuel);
    assert.deepEqual(flags["ocean-sovereigns-d20"].shipProfile.unspecified, ["hp", "dr", "cargoCapacity", "size"]);
  }
});
test("Material and coating modifiers stack as specified on pages 144–145", () => {
  const { system: s, items } = ship({ wood: "Adam", metal: "Steel", cloth: "Linen", mod_seastone: "1" });
  assert.deepEqual([s.hp, s.hpMax, s.dr, s.speed], [460, 460, 11, 9]);
  assert.equal(items[0].name, "Coating (Seastone)");
  const sub = ship({ shipType: "Submarine (Sml)", wood: "Adam", metal: "Aluminum", cloth: "Linen" }).system;
  assert.deepEqual([sub.hp, sub.dr, sub.speed, sub.materials.wood, sub.materials.cloth], [140, 8, 22, "", ""]);
});
test("Validates hull size, capacity, engine, dock, and crew", () => {
  assert.throws(() => ship({ crewCount: 151 }), /Current Crew Size/);
  assert.throws(() => ship({ engineInstalled: "1", barrels: 4 }), /Fuel barrels/);
  assert.throws(() => ship({ engineInstalled: "1", fuel: "Cola" }), /Engineering rank 20/);
  assert.throws(() => ship({ mod_paddlewheels: "1" }), /requires an engine/);
  assert.throws(() => ship({ engineInstalled: "1", mod_chickenBooster: "1" }), /requires Paddlewheels/);
  assert.throws(() => ship({ shipType: "Lugger", gun_Large: 1 }), /cannot be installed/);
  assert.throws(() => ship({ shipType: "Submarine (Med.)", gun_Water: 1 }), /cannot be installed/);
  assert.throws(() => ship({ gun_Standard: 8, gun_Scrap: 5 }), /cannon slots/);
  assert.throws(() => ship({ gun_Beam: 1 }), /cannot be installed/);
  assert.throws(() => ship({ engineInstalled: "1", gun_Beam: 1, dockedBeam: "1" }), /Soldier Dock/);
  assert.equal(ship({ engineInstalled: "1", mod_soldierDock: 1, gun_Beam: 1, gun_Standard: 10, dockedBeam: "1" }).items.filter(x => x.type === "weapon").length, 11);
});
test("All 15 ship weapons become compatible Items with rulebook stats", () => {
  const expected = [
    ["Scrap", 90, "2d6"], ["Standard", 600, "4d6"], ["Large", 900, "5d6"],
    ["Fat", 300, "10d6"], ["Sniper", 3000, "3d6"], ["Repeater", 600, "3d6"],
    ["Chain", 300, "2d6"], ["Scatter", 180, "6d6"], ["Grenade", 300, "6d6"],
    ["Bar", 600, "2d6"], ["Flame", 90, "5d6"], ["Water", 180, "1d6"],
    ["Stink", 90, ""], ["Turret", 1500, "5d6"], ["Beam", 5280, "20d6"]
  ];
  assert.equal(Object.keys(shipWeapons).length, expected.length);
  for (const [id, range, dmg] of expected) {
    const { items } = ship({ shipType: "Galleon", engineInstalled: 1, ["gun_" + id]: 1 });
    const [item] = items.filter(x => x.type === "weapon");
    assert.deepEqual([item.system.range, item.system.dmg, item.system.rulePage], [range, dmg, 147]);
    assert.deepEqual(item.flags["ocean-sovereigns-d20"], { vehicleWeapon: true, shipWeaponId: id });
  }
  assert.equal(ship({ gun_Scrap: 1 }).items[0].system.attackBonus, -2);
  assert.equal(ship({ shipType: "Submarine (Sml)", gun_Standard: 1 }).items[0].system.type, "Torpedo");
});
test("Only selected gear is embedded and preview HTML is escaped", () => {
  const items = [
    { type: "equipment", name: "Spyglass", _id: "123", system: { description: "Test" } },
    { type: "equipment", name: "Pot" }
  ];
  assert.equal(shipGearChoices(items).length, 1);
  assert.equal(buildShip(draft, items).items.length, 0);
  assert.deepEqual(buildShip({ ...draft, shipGear_0: "1" }, items).items, [{ type: "equipment", name: "Spyglass", system: { description: "Test" }, img:"systems/ocean-sovereigns-d20/assets/compendium-art/spyglass-0.svg" }]);
  assert.equal(shipSteps.length, 4);
  const html = renderShipStep(3, { ...draft, name: "<script>", gun_Standard: "1", shipGear_0: "1" }, items);
  assert.ok(html.includes("&lt;script&gt;") && html.includes("Standard Cannon") && html.includes("Spyglass") && !html.includes("<script>"));
});
