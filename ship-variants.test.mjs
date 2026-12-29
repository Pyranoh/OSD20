import { test } from "node:test";
import assert from "node:assert/strict";
import { shipVariant } from "./ship-variants.mjs";
import { buildShip, shipChoices } from "./ship-generator.mjs";

test("1,000 deterministic, distinct ship variants validate against the builder", () => {
  const names = new Set(), hulls = new Set();
  for (let i = 0; i < 1000; i++) {
    const draft = shipVariant({}, i);
    const actor = buildShip(draft);
    names.add(actor.name);
    hulls.add(actor.system.shipType);
    assert.deepEqual(shipVariant({}, i), draft);
  }
  assert.equal(names.size, 1000);
  assert.equal(hulls.size, Object.keys(shipChoices).length);
});
test("Variants respect explicit choices, including numeric zero and existing names", () => {
  const original = {
    shipType: "Frigate", name: "Anne’s Luck", crewCount: "0", wood: "Oak", cloth: "Wool", gun_Standard: "0",
    mod_seastone: "1", engineInstalled: "1", fuel: "Ethanol", barrels: 0, shipGear_0: "1"
  };
  const items = [{ name: "Spyglass", type: "equipment" }];
  const outputs = new Set();
  for (let i = 0; i < 1000; i++) {
    const candidate = shipVariant(original, i, items);
    for (const [k,v] of Object.entries(original)) assert.equal(candidate[k],v);
    const actor = buildShip(candidate, items);
    assert.equal(actor.system.hp, 430);
    assert.equal(actor.system.crewCount, 0);
    assert.ok(actor.items.some(i=>i.name === "Spyglass"));
    assert.ok(!actor.items.some(i=>i.type === "weapon"));
    outputs.add(candidate.cargo);
  }
  assert.equal(outputs.size, 1000);
});
test("Partially specified upgrades or weapons select a legal hull and required systems", () => {
  const candidate = shipVariant({ name: "Blue Alarm", gun_Turret: 2, dockedBeam: "1", gun_Beam: "" }, 2);
  assert.equal(candidate.name, "Blue Alarm");
  assert.equal(candidate.gun_Turret, 2);
  assert.equal(candidate.gun_Beam, 1);
  assert.equal(candidate.mod_soldierDock, "1");
  const actor = buildShip(candidate);
  assert.equal(actor.system.size, "L");
  assert.equal(actor.system.engine.installed, 1);
  assert.equal(actor.items.filter(x=>x.type==="weapon").length, 3);
});
test("Invalid fixed combinations fail rather than silently dropping selections", () => {
  assert.throws(() => shipVariant({ shipType: "Caravel", gun_Turret: 1 }), /cannot be installed/);
  assert.throws(() => shipVariant({ shipType: "Waver", mod_seastone: "1" }), /mini ship/);
  assert.throws(() => shipVariant({ shipType: "Submarine (Sml)", cloth: "Linen" }), /Submarines use metal/);
  assert.throws(() => shipVariant({ engineInstalled: "0", mod_paddlewheels: "1" }), /requires an engine|mini ship/);
  const noEngine = shipVariant({ engineInstalled: "0", fuel: "Gasoline" });
  assert.equal(noEngine.fuel, "Gasoline");
  assert.equal(buildShip(noEngine).system.engine.installed, 0);
  assert.throws(() => shipVariant({}, 1000), RangeError);
});
