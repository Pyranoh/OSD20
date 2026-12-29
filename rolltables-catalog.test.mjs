import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRollTables } from "./rolltables-catalog.mjs";
import { RACES, CLASSES, CAREERS, FRUIT_TYPES } from "./catalog.mjs";
import { DISADVANTAGES } from "./creation-feats.mjs";
import { shipChoices } from "./ship-generator.mjs";

const ids = /^[a-zA-Z0-9]{16}$/;
const document = (id, type, name) => ({_id:id, type, name, system:{rulePage:121}});
const linked = [
  {packId:"ocean-sovereigns-d20.weapons", document:document("GLWeapon00000001", "weapon", "Cutlass")},
  {packId:"armor", document:document("GLArmor000000001", "armor", "Shield")},
  {uuid:"Compendium.ocean-sovereigns-d20.equipment.Item.GLGear0000000001", document:document("GLGear0000000001", "equipment", "Rope")}
];
test("Text tables use the rulebook catalogs and native v14 ranges", () => {
  const tables = buildRollTables();
  assert.equal(tables.length, 7);
  const sizes = [RACES.length, CLASSES.length, CAREERS.length, DISADVANTAGES.length, FRUIT_TYPES.length, undefined, Object.keys(shipChoices).length];
  for (const [i, t] of tables.entries()) {
    assert.match(t._id, ids);
    assert.ok(t.replacement);
    assert.equal(t.formula, `1d${t.results.length}`);
    if (sizes[i] !== undefined) assert.equal(t.results.length, sizes[i]);
    t.results.forEach((row,index) => {
      assert.match(row._id, ids);
      assert.equal(row.type, "text");
      assert.deepEqual(row.range, [index+1,index+1]);
      assert.equal(row.weight, 1);
      assert.equal(row.drawn, false);
      assert.equal(row.documentId, undefined);
      assert.equal(row.text, undefined);
    });
  }
  const sources = [...tables, ...tables.flatMap(t => t.results)];
  assert.equal(new Set(sources.map(t=>t._id)).size, sources.length);
});
test("Linked Item tables use canonical v14 document UUIDs and deduplicate", () => {
  const all = buildRollTables([...linked, linked[0]]);
  assert.equal(all.length, 10);
  assert.deepEqual(all.slice(-3).map(t => t.results.map(r => [r.name, r.documentUuid, r.type])), [
    [["Cutlass", "Compendium.ocean-sovereigns-d20.weapons.Item.GLWeapon00000001","document"]],
    [["Shield", "Compendium.ocean-sovereigns-d20.armor.Item.GLArmor000000001","document"]],
    [["Rope", "Compendium.ocean-sovereigns-d20.equipment.Item.GLGear0000000001","document"]]
  ]);
  assert.deepEqual(buildRollTables(linked), buildRollTables([...linked].reverse()));
  assert.throws(() => buildRollTables([{ packId:"other.weapons", document: linked[0].document }]), /Invalid compendium Item UUID/);
});
