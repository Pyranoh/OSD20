import {test} from "node:test";
import assert from "node:assert/strict";
import {deckInsets} from "./deck-layout.mjs";
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
test("Crew Deck uses symmetrical margins in an unobstructed viewport",()=>{
 assert.deepEqual(deckInsets(1400,920),{left:12,right:12,top:12,bottom:12});
 const collapsed=rect(1400,0,320,920);
 assert.deepEqual(deckInsets(1400,920,{sidebar:collapsed}),{left:12,right:12,top:12,bottom:12});
});
test("Crew Deck keeps the native sidebar and controls unobstructed",()=>{
 assert.deepEqual(deckInsets(1400,920,{sidebar:rect(1080,0,320,920),controls:rect(0,120,54,480),navigation:rect(45,0,950,54),hotbar:rect(380,850,590,70)}),
  {left:66,right:332,top:66,bottom:82});
});
test("Crew Deck stays usable on compact screens even when the sidebar is expanded",()=>{
 const layout=deckInsets(420,780,{sidebar:rect(220,0,200,780),controls:rect(0,120,40,380)});
 assert.equal(layout.left,12);assert.equal(layout.right,12);
});
