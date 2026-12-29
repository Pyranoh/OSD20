import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {actorSources,itemSources,normalizedReferenceText,pdfLocation,skillReference,sourceLine} from "./rule-references.mjs";
import {citeJournalPage,citeResult} from "./pack-citations.mjs";
const scope="ocean-sovereigns-d20";
test("Physical PDF ranges and verified English section headings",()=>{
 assert.equal(sourceLine(126),"Ocean Sovereigns D20 · PDF page 126 · Section: Armor and Shields");
 assert.equal(sourceLine("121-123"),"Ocean Sovereigns D20 · PDF pages 121–123 · Section: General Items; Career Kits");
 assert.match(skillReference("listen"),/PDF page 164 · Section: Secondary Skills \/ Listen/);
 assert.match(skillReference("def"),/PDF page 153/);
 assert.match(skillReference("inventDials"),/PDF page 137/);
 assert.match(skillReference("useRope"),/^Related rules:/);
 for(const invalid of [undefined,0,"1",196,"999","120-110","javascript:"])assert.equal(pdfLocation(invalid),null);
});
test("Original entries get related rules but no fabricated direct PDF entry",()=>{
 const fruit=itemSources({name:"New Fruit",type:"devilFruit",system:{rulePage:110},flags:{[scope]:{fruitDesign:{}}}});
 assert.match(fruit[0].line,/Original campaign content/);assert.match(fruit[1].line,/Related rules/);
 assert.doesNotMatch(itemSources({type:"equipment",system:{rulePage:1}})[0].line,/PDF page 1/);
 const notes=actorSources({type:"npc",flags:{[scope]:{encounterProfile:{}}},system:{generated:true}});
 assert.match(notes[0].line,/Original campaign content/);
});
test("Native journal and table text have adopted the English reference name",()=>{
 const j=citeJournalPage({name:"Combat",type:"text",text:{content:"<p>OP D20 2.0.1, PDF pp. 173-178.</p>"}});
 assert.match(j.text.content,/Ocean Sovereigns D20 · PDF pages 173–178 · Section: Combat/);
 assert.doesNotMatch(j.text.content,/OP D20/);
 const t=citeResult({name:"Brawler",description:"<p>OP D20 2.0.1, PDF pages 33–57.</p>"},{flags:{[scope]:{rollTable:"class"}}});
 assert.match(t.description,/PDF page 34 · Section: Classes \/ Brawler/);
 assert.match(normalizedReferenceText("PDF p.103"),/Ocean Sovereigns D20 · PDF page 103/);
});
test("The actual sheet has English citations but no PDF link or handler",async()=>{
 const body=await readFile(new URL("body.hbs",import.meta.url),"utf8"), main=await readFile(new URL("main.mjs",import.meta.url),"utf8");
 assert.match(body,/Book references/);
 assert.doesNotMatch(body,/Open PDF|data-op="rulebook"/);
 assert.doesNotMatch(main,/OP_D20_2\.0\.1\.pdf|op==="rulebook"/);
});
