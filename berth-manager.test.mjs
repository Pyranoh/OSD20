import {test} from "node:test";
import assert from "node:assert/strict";
import {berthConfigurationChanges} from "./crew-deck.mjs";

const empty=Array(5).fill(null), actor="Actor.AAAAAAAAAAAAAAAA", token="Scene.SSSSSSSSSSSSSSSS.Token.TTTTTTTTTTTTTTTT";
const flag="flags.ocean-sovereigns-d20.";
test("GM can make a scene placement with no player accounts",()=>{
 const tokenInSecond=[null,token,null,null,null];
 assert.deepEqual(berthConfigurationChanges({players:empty,placements:tokenInSecond},
  {players:null,placements:[actor,token,null,null,null]}, [], ref=>ref===actor),
  {[flag+"crewDeckPlacement0"]:actor});
});
test("clearing a GM placement does not write any player-owned selection",()=>{
 assert.deepEqual(berthConfigurationChanges({players:empty,placements:[actor,null,null,null,null]},
  {players:null,placements:empty},[],()=>false),{[flag+"crewDeckPlacement0"]:null});
});
test("optional player and actor changes are independent and validate both",()=>{
 const players=[{id:"player-a"},{id:"player-b"}], before={players:empty,placements:empty};
 assert.deepEqual(berthConfigurationChanges(before,
  {players:["player-a","","","",""],placements:[actor,null,null,null,null]},players,ref=>ref===actor),
  {[flag+"crewDeck.roster"]:["player-a",null,null,null,null],[flag+"crewDeckPlacement0"]:actor});
 assert.throws(()=>berthConfigurationChanges(before,{players:["player-a","player-a"],placements:empty},players,()=>true),/only one berth/);
 assert.throws(()=>berthConfigurationChanges(before,{players:["player-c"],placements:empty},players,()=>true),/no longer available/);
 assert.throws(()=>berthConfigurationChanges(before,{players:null,placements:[actor]},players,()=>false),/Berth 1/);
});
