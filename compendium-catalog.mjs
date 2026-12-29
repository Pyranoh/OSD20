import {FRUIT_FAMILIES,LEGACY_FAMILY_KEYS} from "./fruit-families.mjs";
import {sourceLine} from "./rule-references.mjs";
import {displayTerm,displayFields} from "./terminology.mjs";
import {illustratePackRow,illustratePage,bannerFor} from "./artwork-covers.mjs";
import {fruitRelicRows,fruitRelicJournals} from "./fruit-relic.mjs";
import {encounterGuidelines} from "./encounter-guidelines.mjs";
import {factionNpcRows} from "./faction-npcs.mjs";
import {catalogArtwork} from "./compendium-art.mjs";
import {originalFruitRows,fruitDiscoveryTable} from "./fruit-content.mjs";
import {settingJournals} from "./setting-journals.mjs";
import {buildRollTables} from "./rolltables-catalog.mjs";
import {advancedEquipment} from "./advanced-equipment.mjs";
import {bookEquipment} from "./creation-equipment.mjs";
import {FEATS,DISADVANTAGES,createDisadvantageItems} from "./creation-feats.mjs";
import {ATTR,CLASSES,CAREERS,RACE,PRIMARY,SKILL_LABELS,IMPLANTS} from "./creation-rules.mjs";
import {SECONDARY_SKILL_CATALOG} from "./catalog.mjs";
import {buildShip,shipChoices,shipWeapons} from "./ship-generator.mjs";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";

const pack=(name,label,rows,type="Item")=>({name,label,type,rows});
const note=(p)=>sourceLine(p);
const item=(name,type,rulePage,system={},flags={})=>({name,type,system:{name,rulePage,description:note(rulePage),...system},flags});
const power=(name,page,description)=>item(name,"power",page,{description});
const knownPrice=(src)=>{const copy=structuredClone(src);if(copy.system.price===null)delete copy.system.price;return copy;};
const equipment=type=>bookEquipment.filter(x=>x.item.type===type).map(x=>[x.id,knownPrice(x.item)]);
const rows=(x,key)=>x.map(v=>[key(v),v]);
const weaponDraft={name:"Weapons Catalog",shipType:"Man-o-war",engineInstalled:1};
for(const id of Object.keys(shipWeapons))weaponDraft["gun_"+id]=1;
const weaponSources=buildShip(weaponDraft).items.filter(i=>i.type==="weapon");
const skillRows=[
 ...Object.entries(PRIMARY).map(([k,[name,a,b]])=>[k,item(name,"skill",152,{attribute:{primary:a,secondary:b}},{"ocean-sovereigns-d20":{catalogSkill:"primary",skillKey:k}})]),
 ...Object.entries(SKILL_LABELS).map(([k,name])=>[k,item(name,"skill",154,{attribute:{primary:k==="inventDials"?"int":k.startsWith("knowledge")?"wis":SECONDARY_SKILL_CATALOG[k]?.attribute??"wis",secondary:""}},{"ocean-sovereigns-d20":{catalogSkill:"secondary",skillKey:k}})])
];
const featRows=FEATS.map(f=>[`${f.id}.${f.source}.${f.page}`,item(f.label,"feat",f.page,{
 type:f.category,req:f.prereq?[f.prereq]:[],description:note(f.page)
},{"ocean-sovereigns-d20":{creationFeat:{id:f.id,page:f.page,source:f.source}}})]);
const careerPages={"Bounty Hunter":59,Chef:61,Doctor:63,Marine:65,Musician:67,Navigator:69,Pirate:71,Scientist:73,Shipwright:75};
const referenceRows=[
 ...Object.entries(RACE).map(([k,[name,sizes,mod,land,water,p]])=>["race."+k,power(name+" (Race)",p,
   `${note(p)} ${Object.entries(mod).map(([key,v])=>`${ATTR[key]} ${v>0?"+":""}${v}`).join(", ")}${sizes.length?` Size: ${sizes.join(", ")}. Speed: ${land} ft. land / ${water} ft. water.`:" Size and movement follow the original race."}`)]),
 ...Object.entries(CLASSES).map(([k,[name,skills,feats,,p]])=>["class."+k,power(name+" (Class)",p,`${note(p)} Starting feats: ${feats.join(", ")}. Secondary skills: ${skills.split(" ").map(k=>SKILL_LABELS[k]).join(", ")}.`)]),
 ...Object.entries(CAREERS).map(([k,[name,skills]])=>["career."+k,power(name+" (Career)",careerPages[k],`${note(careerPages[k])} Secondary skills: ${skills.split(" ").map(k=>SKILL_LABELS[k]).join(", ")}.`)])
];
const fruitRows=FRUIT_FAMILIES.map((kind,i)=>[LEGACY_FAMILY_KEYS[i],{...item(kind+" Power Vegetable (Template)","devilFruit",113+i%2,{
 type:kind,description:"A blank rulebook template. The GM determines the power. Use the corresponding fruit and feat-list rules on pages 110–114.",feats:[]
}),img:`systems/ocean-sovereigns-d20/assets/fruit-art/crop-template-${i}.svg`}]);
const journalCovers=["book-0","compass-1","scroll-2","crest-0","crest-1","crest-2","compass-0","scroll-0","book-1","scroll-1","compass-2"];
const journals=[...settingJournals,...encounterGuidelines,...fruitRelicJournals].map(([key,doc],i)=>{
 const art=`systems/ocean-sovereigns-d20/assets/compendium-art/${journalCovers[i%journalCovers.length]}.svg`;
 return [key,{...doc,pages:doc.pages.map((page,j)=>j===0?{...page,text:{...page.text,
  content:`<figure><img src="${doc.img??art}" width="112" height="112" alt="" /></figure>`+page.text.content}}:page)}];
});
const ordinaryPacks=[
 pack("weapons","Weapons",equipment("weapon")),
 pack("armor","Armor and Shields",equipment("armor")),
 pack("equipment","General Items and Career Kits",equipment("equipment")),
 pack("advanced-equipment","Advanced Equipment, Dials and Den Den Mushi",advancedEquipment),
 pack("feats","Feats",featRows),
 pack("disadvantages","Disadvantages",DISADVANTAGES.map(x=>[x.id,createDisadvantageItems([x.id])[0]])),
 pack("skills","Skills",skillRows),
 pack("implants","Cyborg Implants",IMPLANTS.map(x=>[x.id,power(x.label,x.page,note(x.page))])),
 pack("creation-reference","Races, Classes and Careers",referenceRows),
 pack("devil-fruits","Power Vegetables",[...originalFruitRows,...fruitRows]),
 pack("fruit-relics","Crop-Bound Relics",fruitRelicRows),
 pack("ship-weapons","Ship Weapons",rows(weaponSources,v=>v.flags["ocean-sovereigns-d20"].shipWeaponId)),
 pack("ships","Ships and Vehicles",Object.keys(shipChoices).map(shipType=>[shipType,buildShip({name:shipType,shipType})]),"Actor")
];
const linkedItems=ordinaryPacks.filter(p=>p.type==="Item").flatMap(p=>packDocuments(p.name,p.rows,"1.3.0").map(document=>({packId:p.name,document})));
const discover=fruitDiscoveryTable(linkedItems.filter(x=>x.packId==="devil-fruits").map(x=>x.document));
export const catalogPacks=[...ordinaryPacks,
 pack("rolltables","Random Tables",rows([...buildRollTables(linkedItems),discover],v=>v===discover?"Discover an Original Devil Fruit":(v.flags?.["ocean-sovereigns-d20"]?.rollTable==="fruit-type"?"Devil Fruit Types":v.flags?.["ocean-sovereigns-d20"]?.rollTable==="fruit-idea"?"Devil Fruit Power Ideas":v.name)),"RollTable"),
 pack("setting-journals","Setting Journals",journals,"JournalEntry"),
 pack("faction-npcs","Faction NPCs",factionNpcRows,"Actor")];
function stableId(key){return createHash("sha256").update("strawhat-d20:"+key.replaceAll("ocean-sovereigns-d20-buch-","op"+"d20-buch-")).digest("base64url").replace(/[^a-zA-Z0-9]/g,"").slice(0,16);}
const PACK_PATHS={"weapons":"packs/references-163/weapons","armor":"packs/references-163/armor","equipment":"packs/references-163/equipment","advanced-equipment":"packs/references-163/advanced-equipment","feats":"packs/power-vegetables-164/feats","disadvantages":"packs/references-163/disadvantages","skills":"packs/references-163/skills","implants":"packs/references-163/implants","creation-reference":"packs/references-163/creation-reference","devil-fruits":"packs/power-vegetables-164/devil-fruits","fruit-relics":"packs/power-vegetables-164/fruit-relics","ship-weapons":"packs/references-163/ship-weapons","ships":"packs/references-163/ships","rolltables":"packs/power-vegetables-164/rolltables","setting-journals":"packs/power-vegetables-164/setting-journals","faction-npcs":"packs/power-vegetables-164/faction-npcs","tide-bestiary":"packs/power-vegetables-164/tide-bestiary","sea-legends":"packs/power-vegetables-164/sea-legends","bestiary-tables":"packs/references-163/bestiary-tables"};
export const packManifest=()=>catalogPacks.map(({name,label,type})=>({name,label:displayTerm(label),type,path:PACK_PATHS[name],system:"ocean-sovereigns-d20",banner:name==="devil-fruits"?"systems/ocean-sovereigns-d20/assets/fruit-art/vegetable-market.svg":bannerFor(name),ownership:{PLAYER:"OBSERVER",TRUSTED:"OBSERVER",ASSISTANT:"OWNER"}}));
export function packDocuments(name,rows,version){
 const stats={coreVersion:"14.371",systemId:"ocean-sovereigns-d20",systemVersion:version,createdTime:null,modifiedTime:null,lastModifiedBy:null,compendiumSource:null,duplicateSource:null,exportSource:null};
 return rows.map(([key,row])=>{
  const id=stableId(name+":"+key);
  const art= ["devil-fruits","faction-npcs","fruit-relics"].includes(name) ? row.img : catalogArtwork(name,[key,row]) ?? row.img;
  const pict="pages" in row?{}:{img:art??"systems/ocean-sovereigns-d20/assets/compendium-art/book-0.svg"};
  const table="results" in row?{results:row.results.map(r=>r.type==="text"?{...r,img:pict.img}:r)}:{};
  const actorItems=Array.isArray(row.items)?{items:row.items.map((item,i)=>({...item,_id:stableId(id+":item:"+i),effects:[],flags:item.flags??{},folder:null,sort:i*1000,ownership:{default:0},_stats:stats}))}:{};
  const doc={...row,...actorItems,_id:id,...pict,...table,...(("results" in row||"pages" in row)?{}:{effects:[]}),folder:null,sort:0,ownership:{default:0},flags:row.flags??{},_stats:stats};
  const type="pages" in row?"JournalEntry":"results" in row?"RollTable":Array.isArray(row.items)?"Actor":"Item";
  return displayFields(illustratePackRow({type},doc));
 });
}
export async function assertManifest(path=new URL("./system.json",import.meta.url)){
 const manifest=JSON.parse(await readFile(path,"utf8"));
 for(const p of packManifest())if(!manifest.packs?.some(v=>v.name===p.name&&v.type===p.type&&v.path===p.path))
   throw Error("Missing compendium in system.json: "+p.name);
 return manifest;
}
