/**
 * The installed revision used the flat {hp,hpMax} legacy model, not systems.mjs.
 * Ocean Sovereigns D20 keeps that model and only adds optional fields with defaults. Foundry
 * supplies those defaults at load time; document IDs, flags and existing source
 * values remain unchanged. No update, broadcast, collection rewrite or ready hook.
 * Older, uninstalled variants are reported rather than silently converted.
 */
export function classifySource(type, data) {
  if (["PC","NPC","Ship","fruit","item"].includes(type)) return "Unrecognized legacy type";
  if (data?.hp != null && typeof data.hp === "object") return "Different schema: nested health points";
  if (data?.attributes && Object.values(data.attributes).some(a=>a && typeof a.bonus === "number")) return "Different schema: numeric attribute bonus";
  if (data?.skills?.secondary && !Array.isArray(data.skills.secondary)) return "Different schema: secondary skills object";
  return "Compatible";
}

export function auditCompatibility() {
  const docs = (collection) => Array.from(collection?.values() ?? []);
  const actors=docs(game.actors);
  const items=docs(game.items);
  const results=[...actors,...items,...actors.flatMap(a=>docs(a.items))].map(d=>{
    const source=d.toObject();
    return {name:d.name,type:source.type,status:classifySource(source.type,source.system)};
  });
  console.table(results);
  return results;
}
// Keep the previous console hook usable without mutating a world.
export const migrateWorld = auditCompatibility;
