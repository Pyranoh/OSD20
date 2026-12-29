import { buildShip, shipChoices, shipMaterials, shipWeapons } from "./ship-generator.mjs";

const adjectives = ["Silver", "Crimson", "Mistbound", "Azure", "Golden", "Silent", "Jade", "Distant", "Pale", "Restless"];
const emblems = ["Moon", "Kite", "Reef", "Pearl", "Tern", "Lantern", "Comet", "Tide", "Wave", "Star"];
const endings = ["Watch", "Promise", "Welcome", "Call", "Crossing", "Drift", "Haven", "Song", "Echo", "Wake"];
const roles = ["Sounding new routes", "Carrying dispatches", "Charting the coastline", "Following the trade winds", "Visiting remote harbors", "Scouting safe anchorages", "Surveying shoals", "Running between islands", "Looking for shelter", "Supporting an expedition"];
const cargoUse = ["Charting supplies", "Dispatch space", "Crew provisions", "Sailing supplies", "Harbor trade", "Rescue supplies", "Survey equipment", "Replenishment", "Repair materials", "Expedition stores"];
const engineMods = ["paddlewheels", "chickenBooster", "coupDeBurst", "soldierDock", "waver", "boat", "miniSub"];
const present = (v) => v != null && (typeof v !== "string" || v.trim() !== "");
const on = (v) => v === true || v === 1 || v === "1" || v === "on";
const put = (out, key, value) => { if (!present(out[key])) out[key] = value; };
const permute = (xs, offset) => xs.slice(offset).concat(xs.slice(0, offset));

function identity(i) {
  // 613 is coprime to 1000, so no profile tag repeats within a batch.
  const n = (613 * i + 971) % 1000;
  return [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100)];
}
const unsigned = (v) => Math.max(0, Number(v) || 0);
function fill(original, shipType, index, minimal) {
  const d = { ...original, shipType };
  const hull = shipChoices[shipType];
  const auxiliary = !Object.hasOwn(hull, "size");
  const [a, b, c] = identity(index);
  const title = adjectives[a] + " " + emblems[b] + " " + endings[c];

  put(d, "name", title);
  put(d, "crewCount", minimal ? 0 : hull.maxCrew <= 5 ? (index % hull.maxCrew) + 1 : 1 + ((index * 7) % hull.maxCrew));
  const crew = unsigned(d.crewCount);
  put(d, "crew", (crew ? (crew === 1 ? "Solo operator" : "Crew roster pending") : "No crew embarked") + " · call sign: " + title);
  put(d, "cargo", (auxiliary ? "Manifest pending" : cargoUse[b] + " (manifest pending)") + " · voyage: " + title);
  put(d, "notes", roles[c] + " on the " + title + " voyage.");

  if (!auxiliary) {
    for (const [k, materials] of Object.entries(shipMaterials)) {
      if (hull.submarine && k !== "metal") continue;
      const keys = Object.keys(materials);
      put(d, k, keys[minimal ? 0 : (index + (k === "wood" ? a : k === "metal" ? b : c)) % keys.length]);
    }
    const forcedDock = on(d.dockedBeam);
    const forcedBeam = forcedDock || unsigned(d.gun_Beam) > 0;
    const forcedBooster = on(d.mod_chickenBooster);
    const forcedEngine = forcedBeam || engineMods.some(mod => on(d["mod_" + mod])) || present(d.fuel) || unsigned(d.barrels) > 0;
    put(d, "engineInstalled", forcedEngine || (!minimal && (a + c) % 4 === 0) ? "1" : "0");
    if (forcedBooster) put(d, "mod_paddlewheels", "1");
    if (forcedDock) {
      put(d, "mod_soldierDock", "1");
      put(d, "gun_Beam", 1);
    }
    if (on(d.engineInstalled)) {
      put(d, "fuel", minimal ? "Oil" : ["Oil", "Ethanol", "Gasoline", "Batteries"][c % 4]);
      put(d, "barrels", minimal ? 0 : a % 4);
    }
    if (!minimal && !Object.keys(shipWeapons).some(id => present(d["gun_" + id])) && hull.cannons > 0 && b % 3 !== 0)
      put(d, "gun_Standard", Math.min(hull.cannons, 1 + (a % 3)));
  }
  return d;
}
function hasMainHullConstraints(draft) {
  return on(draft.engineInstalled) || (!present(draft.engineInstalled) && (present(draft.fuel) || unsigned(draft.barrels) > 0)) ||
    on(draft.dockedBeam) ||
    Object.keys(draft).some(k => k.startsWith("mod_") && on(draft[k])) ||
    Object.keys(shipWeapons).some(id => unsigned(draft["gun_" + id]) > 0) ||
    Object.keys(shipMaterials).some(k => present(draft[k]));
}

export function shipVariant(draft = {}, index = 0, items = []) {
  if (!Number.isInteger(index) || index < 0 || index >= 1000) throw new RangeError("Ship variant index must be between 0 and 999.");
  const fixed = present(draft.shipType);
  const keys = Object.keys(shipChoices);
  if (fixed && !Object.hasOwn(shipChoices, draft.shipType)) throw new Error("Choose a vehicle type listed in the rulebook.");
  const options = fixed ? [draft.shipType] : permute(keys, (index * 7 + 4) % keys.length);
  let error;
  for (const shipType of options) {
    const hull = shipChoices[shipType];
    if (!Object.hasOwn(hull, "size") && hasMainHullConstraints(draft)) {
      error = new Error("The selected mini ship cannot use the chosen ship materials, engine, upgrades, or weapons.");
      continue;
    }
    if (hull.submarine && (present(draft.wood) || present(draft.cloth))) {
      error = new Error("Submarines use metal rather than wood or cloth.");
      continue;
    }
    // Try varied generated values, then the simplest compatible choices. Explicit fields stay locked in both cases.
    for (const minimal of [false, true]) {
      const candidate = fill(draft, shipType, index, minimal);
      try { buildShip(candidate, items); return candidate; }
      catch (e) { error = e; }
    }
  }
  throw error ?? new Error("No vessel fits the current selections.");
}
