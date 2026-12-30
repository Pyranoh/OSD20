import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cwd=fileURLToPath(new URL(".",import.meta.url));
const result=spawnSync(process.execPath,["--test","crew-deck.test.mjs","berth-manager.test.mjs","deck-layout.test.mjs","creation-rules.test.mjs","creation-equipment.test.mjs","creation-feats.test.mjs","ship-generator.test.mjs","sheet.test.mjs","generator-ui.test.mjs","compendium-catalog.test.mjs","character-variants.test.mjs","ship-variants.test.mjs","rolltables-catalog.test.mjs","fruit-content.test.mjs","compendium-art.test.mjs","setting-journals.test.mjs","faction-npcs.test.mjs","encounter-engine.test.mjs","encounter-party.test.mjs","encounter-sim.test.mjs","encounter-package.test.mjs","system-art.test.mjs","bestiary.test.mjs","rule-references.test.mjs","fruit-families.test.mjs"],{cwd,stdio:"inherit"});
if(result.error)throw result.error;
process.exitCode=result.status??1;
