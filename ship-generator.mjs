import {displayTerm} from "./terminology.mjs";
import {actorArtwork} from "./system-art.mjs";
import { SHIP_TYPES } from "./catalog.mjs";

// Ocean Sovereigns D20, pp.143–147. All distances in generated weapon documents are feet.
const mini = {
  Waver: { topSpeed: 20, maxCrew: 1, fuel: 0.5, page: 146 },
  "Small Boat": { topSpeed: 6, maxCrew: 4, fuel: 2, page: 146 },
  "Mini Submarine": { topSpeed: 10, maxCrew: 3, fuel: 2, page: 146 }
};
const hulls = Object.fromEntries(Object.entries(SHIP_TYPES).map(([id, s]) => [
  id, { ...s, fuel: null, page: 143, submarine: id.startsWith("Submarine") }
]));
export const shipChoices = { ...hulls, ...mini };

const names = {
  Scrap: "Scrap Cannon", Standard: "Standard Cannon", Large: "Large Cannon", Fat: "Fat Cannon",
  Sniper: "Sniper Cannon", Repeater: "Repeater Cannon", Chain: "Chain Cannon", Scatter: "Scatter Cannon",
  Grenade: "Grenade Cannon", Bar: "Bar Cannon", Flame: "Flame Cannon", Water: "Water Cannon",
  Stink: "Stink Cannon", Turret: "Turret", Beam: "Beam"
};
const hullNames = Object.fromEntries(Object.keys(shipChoices).map(id => [id, ({
  "Submarine (Sml)": "Submarine (Small)", "Submarine (Med.)": "Submarine (Medium)"
})[id] ?? id]));
const reload = { s: "Standard action", f: "Full-round action", three: "Three shots per full-round action", rounds: "Four rounds" };
export const shipWeapons = {
  Scrap:   { y: 30,   dmg: "2d6",  reload: "s", bonus: -2, ammo: "Small metal objects" },
  Standard:{ y: 200,  dmg: "4d6",  reload: "s", ammo: "Cannonball" },
  Large:   { y: 300,  dmg: "5d6",  reload: "s", min: "M", ammo: "Cannonball" },
  Fat:     { y: 100,  dmg: "10d6", reload: "f", min: "M", ammo: "Large cannonball" },
  Sniper:  { y: 1000, dmg: "3d6",  reload: "s", min: "M", ammo: "Small cannonball" },
  Repeater:{ y: 200,  dmg: "3d6",  reload: "three", min: "M", ammo: "Small cannonball" },
  Chain:   { y: 100,  dmg: "2d6",  reload: "f", ammo: "2 small cannonballs", note: "Targeting a mast takes a −5 Ranged Shot penalty; a hit destroys the mast." },
  Scatter: { y: 60,   dmg: "6d6",  reload: "f", min: "M", ammo: "5 small cannonballs", note: "Narrow cone attack." },
  Grenade: { y: 100,  dmg: "6d6",  reload: "f", min: "M", ammo: "Grenade", note: "10 ft blast radius; 1% chance of exploding while loading." },
  Bar:     { y: 200,  dmg: "2d6",  reload: "f", min: "M", ammo: "Giant metal bar", note: "Reduces the target ship’s speed by 1 knot per lodged bar." },
  Flame:   { y: 30,   dmg: "5d6",  reload: "f", min: "M", noTorpedo: true, ammo: "1 barrel of oil", note: "Narrow cone of fire. On a chance roll (1d6) the target ship catches fire and takes 2d6 burn damage until extinguished." },
  Water:   { y: 60,   dmg: "1d6",  reload: "f", min: "M", noTorpedo: true, ammo: "Pumped seawater", note: "Narrow cone of water. On a chance roll (1d6) the target falls overboard; otherwise, the target falls prone." },
  Stink:   { y: 30,   dmg: "",     reload: "f", noTorpedo: true, ammo: "Barrel of rotten biological material", note: "No damage. Targets within 15 ft are nauseated for 3 rounds or until washed away." },
  Turret:  { y: 500,  dmg: "5d6",  reload: "three", min: "L", ammo: "3 cannonballs", note: "Two people are required to reload." },
  Beam:    { y: 1760, dmg: "20d6", reload: "rounds", min: "M", engine: true, ammo: "An engine with 3 barrels of fuel installed", note: "Fires a straight beam of energy." }
};

export const shipMaterials = {
  wood: { Pine: {}, Elm: { speed: 1 }, Oak: { hp: 30 }, Mahogany: { dr: 2 }, Adam: { hp: 50, dr: 3 } },
  metal: { Iron: {}, Brass: { dr: 1 }, Steel: { dr: 2, speed: -1 }, Aluminum: { speed: 2 } },
  cloth: { Wool: {}, Linen: { hp: 10 }, Reed: { dr: 1, speed: -1 }, Cotton: { speed: 1 } }
};
const fuelNames = { Oil: "Oil", Ethanol: "Ethanol (25% faster startup)", Gasoline: "Gasoline (50% faster startup)", Batteries: "Batteries (instant startup, double fuel use)", Cola: "Cola (instant startup; installation requires Engineering rank 20)" };
const hullSizeNames = { S: "Small", M: "Medium", L: "Large" };
const mods = {
  paddlewheels: { name: "Paddlewheels", engine: true, notes: "Adds 10 knots while sailing and active; does not work underwater.", page: 145 },
  chickenBooster: { name: "Chicken Voyage Booster", engine: true, paddlewheels: true, notes: "Requires Paddlewheels. Uses 1 barrel of fuel to move the ship 100 ft forward or backward; does not work underwater.", page: 145 },
  coupDeBurst: { name: "Coup De Burst", engine: true, notes: "Takes 24 seconds to charge. Small burst: ½ barrel, 2 miles. Large burst: 1 barrel, up to 5 miles, 60 knots in the air. Underwater: half speed and a quarter of the distance.", page: 145 },
  soldierDock: { name: "Soldier Dock System", engine: true, notes: "Rotating storage for advanced parts. Rotating by one slice takes 6 seconds.", page: 145 },
  seastone: { name: "Coating (Seastone)", speed: -2, notes: "Avoids detection in Sea King waters; reduces top speed by 2 knots.", page: 145 },
  gelatin: { name: "Coating (Gelatin)", notes: "An inflatable bubble for sailing on currents underwater.", page: 145 },
  luxuryRoom: { name: "Luxury Room", notes: "Agree on any effects with the DM.", page: 146 },
  waver: { name: "Waver", engine: true, notes: "One-person mini ship; 20 knots.", page: 146 },
  boat: { name: "Small Boat", engine: true, notes: "Mini ship for up to four people; 6 knots.", page: 146 },
  miniSub: { name: "Mini Submarine", engine: true, notes: "Mini ship for up to three people; 10 knots.", page: 146 }
};
function int(value, label, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const v = Number(value ?? 0);
  if (!Number.isSafeInteger(v) || v < min || v > max) throw new Error(`${label}: enter a whole number from ${min} to ${max}.`);
  return v;
}
const isAux = (s) => !Object.hasOwn(s, "size");
const ticked = (val) => val === true || val === "on" || val === 1 || val === "1";
const trimmed = (v) => String(v ?? "").trim();
function weaponAvailable(weapon, hull, engine = true) {
  return !isAux(hull) && (!weapon.min || "SML".indexOf(hull.size) >= "SML".indexOf(weapon.min))
    && (!hull.submarine || !weapon.noTorpedo) && (!weapon.engine || engine);
}
function gear(name, description, rulePage) {
  return { name, type: "equipment", system: { name, description, rulePage } };
}
function weaponItem(id, hull) {
  const weapon = shipWeapons[id];
  const name = hull.submarine ? names[id].replace(/ Cannon$/, "") + " Torpedo" : names[id];
  const help = `${weapon.y === 1760 ? "1 mile" : weapon.y + " yards"}. Reload: ${reload[weapon.reload]}. Ammo: ${weapon.ammo}.${weapon.note ? " " + weapon.note : ""}`;
  return {
    name, type: "weapon",
    system: { name, rulePage: 147, category: "Ship Weapon", type: hull.submarine ? "Torpedo" : "Cannon", description: help, dmg: weapon.dmg, range: weapon.y * 3, melee: 0, attackBonus: weapon.bonus ?? 0, attackAttribute: "dex" },
    flags: { "ocean-sovereigns-d20": { vehicleWeapon: true, shipWeaponId: id } }
  };
}
// A pack may advertise nautical equipment by document metadata or by item name.
export function shipGearChoices(items = []) {
  if (!Array.isArray(items)) return [];
  return items.flatMap((source, i) => {
    const record = source?.document ?? source?.item ?? source;
    const search = [record?.name, record?.system?.category, record?.flags?.["ocean-sovereigns-d20"]?.category, source?.pack, source?.packLabel, record?.pack]
      .filter(x => typeof x === "string").join(" ");
    const isShipGear = record?.flags?.["ocean-sovereigns-d20"]?.shipGear === true ||
      /schiff|nautic|cannon.?ball|kanonenkugel|kompass|compass|ank(er|or)|anchor|sail|segel|barrel|beli barrel|treibstoff|fuel|oil|seil|rope|fernglas|spyglass|waver|dial|dinghy|torpedo|netting|fishing|fisch|crew|besatzung/i.test(search);
    return record?.type === "equipment" && isShipGear ? [{ key: "shipGear_" + i, record }] : [];
  });
}
function selectedGear(draft, items) {
  return shipGearChoices(items).filter(({ key }) => ticked(draft[key])).map(({ record }) => {
    const payload = typeof record.toObject === "function" ? record.toObject() : record;
    const system={...payload.system};if(system.price==null)delete system.price;
    return { name: payload.name, type: "equipment", ...(payload.img ? { img: payload.img } : {}), system };
  });
}
export function buildShip(draft = {}, items = []) {
  const name = trimmed(draft.name);
  if (!name) throw new Error("Enter a vehicle name.");
  const shipType = String(draft.shipType ?? "");
  if (!Object.hasOwn(shipChoices, shipType)) throw new Error("Choose a vehicle type listed in the rulebook.");
  const hull = shipChoices[shipType];
  const auxiliary = isAux(hull);
  const engine = !auxiliary && ticked(draft.engineInstalled);
  const material = {};
  const stats = { hp: hull.hp, speed: hull.topSpeed, dr: hull.dr };
  const features = [];
  for (const [kind, available] of Object.entries(shipMaterials)) {
    if (auxiliary || (hull.submarine && kind !== "metal")) {
      material[kind] = "";
      continue;
    }
    const value = trimmed(draft[kind]) || Object.keys(available)[0];
    if (!Object.hasOwn(available, value)) throw new Error("Unknown shipbuilding material.");
    material[kind] = value;
    for (const [key, bonus] of Object.entries(available[value])) stats[key] += bonus;
  }
  const enabled = {};
  for (const [id, mod] of Object.entries(mods)) {
    enabled[id] = !auxiliary && ticked(draft["mod_" + id]);
    if (!enabled[id]) continue;
    if (mod.engine && !engine) throw new Error(`${mod.name} requires an engine.`);
    if (mod.paddlewheels && !enabled.paddlewheels) throw new Error(`${mod.name} requires Paddlewheels.`);
    if (mod.speed) stats.speed += mod.speed;
    features.push(gear(mod.name, mod.notes, mod.page));
  }
  const fuel = engine ? (trimmed(draft.fuel) || "Oil") : "";
  if (engine && !Object.hasOwn(fuelNames, fuel)) throw new Error("Unknown fuel.");
  if (engine && fuel === "Cola" && !ticked(draft.colaEngineeringConfirmed)) throw new Error("Confirm Engineering rank 20 to install a Cola engine.");
  const barrels = engine ? int(draft.barrels ?? 3, "Fuel barrels", { max: 3 }) : 0;
  if (engine) features.unshift(gear("Engine Room", `Fuel: ${fuelNames[fuel]}. Holds up to 3 barrels at a time.`, 145));

  let occupied = 0;
  for (const [id, weapon] of Object.entries(shipWeapons)) {
    if (auxiliary) continue;
    const count = int(draft["gun_" + id], names[id], { max: hull.cannons + (id === "Beam" && enabled.soldierDock ? 1 : 0) });
    if (!count) continue;
    if (!weaponAvailable(weapon, hull, engine)) throw new Error(`${names[id]} cannot be installed on this ship with its current upgrades.`);
    occupied += count;
    for (let n = 0; n < count; n++) features.push(weaponItem(id, hull));
  }
  if (!auxiliary && ticked(draft.dockedBeam)) {
    if (!enabled.soldierDock || !weaponAvailable(shipWeapons.Beam, hull, engine) || !Number(draft.gun_Beam))
      throw new Error("Installing a Beam in the dock requires an engine, a Soldier Dock System, and a medium or large ship.");
    occupied -= 1;
  }
  if (!auxiliary && occupied > hull.cannons) throw new Error(`You selected ${occupied} weapons for ${hull.cannons} regular cannon slots.`);
  const crewCount = int(draft.crewCount, "Current Crew Size", { max: hull.maxCrew });
  const cargoCapacity = hull.cargo ?? 0;
  const cargo = trimmed(draft.cargo);
  const info = !auxiliary ? "" : `Page 146: The rulebook does not specify HP, DR, or cargo capacity for this vehicle type. Fuel capacity: ${hull.fuel === 0.5 ? "½ barrel for a fuel-powered Skimrunner; resonance-shell propulsion is also possible" : "2 barrels"}.`;
  const notes = [trimmed(draft.notes), info].filter(Boolean).join("\n\n");
  const extra = selectedGear(draft, items);
  return actorArtwork({
    name, type: "ship",
    system: {
      shipType, size: hull.size ?? "", hp: stats.hp ?? 0, hpMax: stats.hp ?? 0, dr: stats.dr ?? 0,
      speed: stats.speed, maxCrew: hull.maxCrew, crewCount, crew: trimmed(draft.crew),
      cargoCapacity, cargo, cannons: hull.cannons ?? 0, notes, materials: material,
      engine: { installed: Number(engine), fuel, barrels }
    },
    items: [...features, ...extra],
    flags: { "ocean-sovereigns-d20": { shipProfile: { page: hull.page, ...(auxiliary ? { unspecified: ["hp", "dr", "cargoCapacity", "size"], fuelCapacityBarrels: hull.fuel } : {}), dockedBeam: ticked(draft.dockedBeam) && !auxiliary } } }
  });
}
export const shipSteps = ["Vehicle and Crew", "Materials and Upgrades", "Armament", "Review"];
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const input = (d, key, label, type = "text", attrs = "", fallback = "") => `<label>${h(label)} <input name="${key}" type="${type}" value="${h(d[key] ?? fallback)}" ${attrs}></label>`;
const select = (d, key, label, choices) => `<label>${h(label)} <select name="${key}">${Object.entries(choices).map(([value, name]) =>
  `<option value="${h(value)}"${d[key] === value ? " selected" : ""}>${h(displayTerm(name))}</option>`).join("")}</select></label>`;
const check = (d, key, label) => `<label><input type="hidden" name="${key}" value="0"><input type="checkbox" name="${key}" value="1"${ticked(d[key]) ? " checked" : ""}> ${h(label)}</label>`;
export function renderShipStep(step, draft = {}, items = []) {
  const hull = Object.hasOwn(shipChoices, draft.shipType ?? "") ? shipChoices[draft.shipType] : null;
  if (step === 0) {
    return `<p>Vehicle profiles from Ocean Sovereigns D20, pp. 143 and 146.</p><div class="entries">${[
      input(draft, "name", "Vehicle Name", "text", "required"),
      select(draft, "shipType", "Vehicle Type", { "": "Choose a type", ...hullNames }),
      input(draft, "crewCount", "Current Crew Size", "number", 'min="0"', 0),
      input(draft, "crew", "Crew Names"),
      input(draft, "cargo", "Cargo Manifest"),
      input(draft, "notes", "Notes")
    ].join("")}</div>`;
  }
  if (!hull) return "<p>Choose a vehicle type first.</p>";
  if (step === 1) {
    const gearOptions = shipGearChoices(items);
    const gearList = gearOptions.length
      ? '<fieldset><legend>Ship Equipment from the Catalog</legend><div class="entries">' + gearOptions.map(({ key, record }) => check(draft, key, record.name)).join("") + "</div></fieldset>"
      : "";
    if (isAux(hull)) return "<p>The rulebook does not give this mini ship a materials or upgrades profile.</p>" + gearList;
    const kinds = hull.submarine ? ["metal"] : ["wood", "metal", "cloth"];
    const fields = kinds.map(k => select(draft, k, ({ wood: "Wood", metal: "Metal", cloth: "Cloth" })[k],
      Object.fromEntries(Object.keys(shipMaterials[k]).map(v => [v, v]))));
    return `<div class="entries">${fields.join("")}
      ${check(draft, "engineInstalled", "Engine Room")}
      ${select(draft, "fuel", "Engine Fuel", fuelNames)}
      ${input(draft, "barrels", "Installed Fuel Barrels", "number", 'min="0" max="3"', 3)}
      ${check(draft, "colaEngineeringConfirmed", "Confirm Engineering rank 20 for Cola")}
      ${Object.entries(mods).map(([id, v]) => check(draft, "mod_" + id, v.name)).join("")}
    </div>${gearList}`;
  }
  if (step === 2) {
    if (isAux(hull)) return "<p>The rulebook does not give this mini ship cannon slots.</p>";
    const engine = ticked(draft.engineInstalled);
    const dock = ticked(draft.mod_soldierDock) && weaponAvailable(shipWeapons.Beam, hull, engine);
    return `<p>${h(hullNames[draft.shipType])}: ${hull.cannons} regular cannon slots. Attacks use the gunner’s Ranged Shot skill.</p>
    <div class="entries">${Object.entries(shipWeapons).filter(([id, v]) => weaponAvailable(v, hull, engine) && (hull.cannons > 0 || (id === "Beam" && dock))).map(([id, v]) =>
      input(draft, "gun_" + id, `${names[id]}${hull.submarine ? " (Torpedo)" : ""} · ${v.dmg || "No damage"} · ${v.y} yd`, "number", `min="0" max="${hull.cannons + (id === "Beam" && dock ? 1 : 0)}"`, 0)).join("")}
      ${dock ? check(draft, "dockedBeam", "Install one Beam in the Soldier Dock instead of using a cannon slot") : ""}
    </div>`;
  }
  try {
    const preview = buildShip(draft, items);
    const s = preview.system;
    const recorded = (s) => isAux(hull) ? "Not specified" : h(s);
    return `<dl><dt>Vehicle</dt><dd>${h(preview.name)} · ${h(hullNames[s.shipType])}</dd>
      <dt>Size</dt><dd>${hullSizeNames[s.size] ?? "Not specified"}</dd>
      <dt>HP / DR</dt><dd>${recorded(s.hp)} / ${recorded(s.dr)}</dd>
      <dt>Top Speed</dt><dd>${h(s.speed)} knots</dd>
      <dt>Crew</dt><dd>${h(s.crewCount)} / ${h(s.maxCrew)}${s.crew?` · ${h(s.crew)}`:""}</dd>
      <dt>Cargo Capacity</dt><dd>${isAux(hull) ? "Not specified" : h(s.cargoCapacity) + " t"}</dd>
      ${draft.notes?`<dt>Notes</dt><dd>${h(draft.notes)}</dd>`:""}<dt>Equipment and Weapons</dt><dd>${preview.items.map(i => h(i.name)).join(", ") || "None"}</dd></dl>`;
  } catch (e) {
    return `<p role="alert">${h(e.message)}</p>`;
  }
}
