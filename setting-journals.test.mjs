import { test } from "node:test";
import assert from "node:assert/strict";
import { settingJournals } from "./setting-journals.mjs";

test("English setting journals contain 11 importable entries with stable embedded page IDs",()=>{
  assert.equal(settingJournals.length,11);
  const keys=new Set(),ids=new Set();
  for(const [key,entry] of settingJournals){
    assert.ok(!keys.has(key));keys.add(key);
    assert.equal(entry.flags["ocean-sovereigns-d20"].settingJournal,key);
    assert.match(entry._id,/^[A-Za-z0-9]{16}$/);
    assert.ok(!ids.has(entry._id));ids.add(entry._id);
    assert.ok(entry.pages.length>0);
    entry.pages.forEach((page,i)=>{
      assert.match(page._id,/^[A-Za-z0-9]{16}$/);
      assert.ok(!ids.has(page._id));ids.add(page._id);
      assert.equal(page.type,"text");
      assert.deepEqual(page.title,{show:true,level:1});
      assert.equal(page.text.format,1);
      assert.match(page.text.content,/^<(p|ul)>/);
      assert.equal(page.sort,(i+1)*1000);
      assert.match(page.text.content,page.flags["ocean-sovereigns-d20"].settingPage==="original"?/Original campaign material/:/Ocean Sovereigns D20 . PDF pages?/);
    });
  }
  assert.equal(ids.size,11+27);
});
