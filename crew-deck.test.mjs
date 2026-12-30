import {test} from "node:test";
import assert from "node:assert/strict";
import {normalizeRoster,parseCrewDrop,localPortrait,crewPortrait,vesselPortrait} from "./crew-deck.mjs";

const id=n=>String(n).padStart(16,"0");
const pcId=id(1),mapId=id(2),tokenId=id(3);
const pcUUID="Actor."+pcId,tokenUUID="Scene."+mapId+".Token."+tokenId;
const owner={id:id(11)},other={id:id(12)},observer={id:id(13)};
const pc={type:"character",name:"Rin",img:"uploads/portraits/rin.webp",prototypeToken:{texture:{src:"uploads/tokens/rin-proto.webp"}},
 testUserPermission(user,role){return user===owner||(user===observer&&role==="OBSERVER")}};
const token={actor:pc,texture:{src:"uploads/tokens/rin-scene.webp"},parent:{testUserPermission:()=>true}};
const world={actors:new Map([[pcId,pc]]),scenes:new Map([[mapId,{tokens:new Map([[tokenId,token]])}]])};

test("roster has exactly five stable berths and never duplicates or trusts unknown accounts",()=>{
 assert.deepEqual(normalizeRoster([owner.id,owner.id,other.id,"nonsense"],[owner,other]),[owner.id,null,other.id,null,null]);
 assert.deepEqual(normalizeRoster(null,[]),[null,null,null,null,null]);
});
test("parser accepts world actors and tokens, rejects unrestricted UUIDs and ignores fake image paths",()=>{
 assert.equal(parseCrewDrop({type:"Actor",uuid:pcUUID,img:"https://.example.invalid/track.gif"}),pcUUID);
 assert.equal(parseCrewDrop({type:"Token",uuid:tokenUUID}),tokenUUID);
 assert.equal(parseCrewDrop({type:"Actor",uuid:tokenUUID+".Actor."+pcId}),tokenUUID);
 assert.equal(parseCrewDrop({type:"Actor",uuid:"Compendium.module.foo"}),null);
 assert.equal(parseCrewDrop({type:"Macro",uuid:"Macro."+pcId}),null);
 assert.equal(parseCrewDrop({type:"Actor",uuid:pcUUID+"?exfiltrate"}),null);
 for(const src of ["https://example.invalid/a.webp","//example.invalid/a.webp","data:image/png;base64,abc","../private","x\\y"])assert.equal(localPortrait(src),"icons/svg/mystery-man.svg");
});
test("private actors and unauthorised ownership never expose portrait data",()=>{
 assert.equal(crewPortrait(pcUUID,owner,other,world),null);
 assert.equal(crewPortrait(pcUUID,other,observer,world),null);
 assert.equal(crewPortrait(pcUUID,owner,observer,world).src,"uploads/tokens/rin-proto.webp");
 assert.equal(crewPortrait(tokenUUID,owner,observer,world).src,"uploads/tokens/rin-scene.webp");
 token.hidden=true;
 assert.equal(crewPortrait(tokenUUID,owner,observer,world).src,"uploads/tokens/rin-proto.webp");
 assert.equal(crewPortrait(tokenUUID,owner,owner,world).src,"uploads/tokens/rin-scene.webp");
 token.hidden=false;
});


test("GM placements accept NPCs under native visibility and vessel slots require an Ocean Sovereigns ship",()=>{
 const gm={id:id(17),isGM:true};
 const vehicleId=id(5), worldVehicle="Actor."+vehicleId;
 const vessel={type:"ship",name:"Cutter",getFlag:()=>({domain:"sea"}),img:"ships/cutter.webp",
  testUserPermission:u=>u===gm||u===observer};
 const world={actors:new Map([[vehicleId,vessel],[pcId,pc]]),scenes:new Map()};
 assert.equal(crewPortrait(worldVehicle,{isGM:true},observer,world),null);
 assert.equal(crewPortrait(worldVehicle,owner,observer,world),null);
 assert.equal(vesselPortrait(worldVehicle,other,world),null);
 assert.equal(vesselPortrait(worldVehicle,observer,world).src,"ships/cutter.webp");
 assert.equal(vesselPortrait(pcUUID,observer,world),null);
 vessel.type="npc";
 assert.equal(crewPortrait(worldVehicle,{isGM:true},observer,world).name,"Cutter");
 assert.equal(vesselPortrait(worldVehicle,observer,world),null);
});

test("Tideglass Crew Deck retains five berths, vessel, and functional tools",async()=>{
 const {readFile}=await import("node:fs/promises");
 const s=await readFile(new URL("crew-deck.mjs",import.meta.url),"utf8");
 const css=await readFile(new URL("crew-deck.css",import.meta.url),"utf8");
 assert.match(s,/tideglass-deck/);
 assert.match(s,/setAttribute\("aria-label","Five crew berths"\)/);
 assert.match(s,/top\.append\(vesselSlot\(scene\)\)/);
 assert.match(s,/slots\.append\(berth\(scene,i,userId\)\)/);
 assert.match(s,/Character Generator",api\.openGenerator/);
 assert.match(css,/assets\/tideglass-horizon\.webp/);
});
