import {powerVegetableText} from "./fruit-families.mjs";
// Presentation aliases. Never use these to derive IDs, enum values, or rules keys.
const aliases=[
 ["Monkey D. Dragon","Arlen Stormwake"],["Gol D. Roger","Caspian the Unmoored"],
 ["Monkey D. Luffy","the young free captain"],["Whitebeard","the Ivory Admiral"],
 ["Blackbeard","the Cinder Captain"],["Shanks","the Scarlet Navigator"],["Kaido","the Iron Tempest"],["Big Mom","the Honey Empress"],
 ["One Piece","the Horizon Hoard"],["Grand Line","Stormglass Passage"],["Red Line","Crimson Divide"],["Reverse Mountain","Summit Gate"],["Calm Belt","Stillwater Belt"],["Four Blues","Four Outer Seas"],["New World","Outer Reaches"],["East Blue","Eastern Sea"],["West Blue","Western Sea"],["North Blue","Northern Sea"],["South Blue","Southern Sea"],
 ["World Government","Maritime Concord"],["Cipher Pol","Veiled Bureau"],["CP9","Ninth Office"],["CP0","First Directorate"],["Impel Down","Deepgate Prison"],["Gorosei","High Synod"],["Celestial Dragons","Crown Peers"],["World Nobles","Concord Nobles"],["Revolutionary Army","Free Ports League"],["Seven Warlords of the Sea","Seven Charter Captains"],["Shichibukai","Charter Captains"],["Warlord Retinues","Charter Captain Retinues"],["Warlords","Charter Captains"],["Yonko","Four Sea Lords"],["Emperor Crews","Sea Lord Crews"],["Sea Kings","Leviathan Kings"],["Sea King","Leviathan King"],
 ["Den Den Mushi","Shellcaster"],["New World Log Pose","Outer Reaches Compass"],["Eternal Log Pose","Fixedstar Compass"],["Log Pose","Tidepath Compass"],["Kame Pose","Wayfarer Compass"],["South-bird","Heading Bird"],["Pop Greens","Burst Seeds"],["Rumble Ball","Shift Pellet"],["Elbaf","Highcrag"],["Kuja","Serpent Isles"],
 ["Devil Fruits","Power Vegetables"],["Devil Fruit","Power Vegetable"],
 ["Haoshoku Haki","Sovereign Will"],["Busoshoku Haki","Ward Will"],["Kenbunshoku Haki","Sense Will"],
 ["Haoshoku","Sovereign Will"],["Busoshoku","Ward Will"],["Kenbunshoku","Sense Will"],["Haki","Spirit Will"],["Rokushiki","Six Forms"],
 ["Geppo","Sky Step"],["Soru","Flash Step"],["Tekkai","Iron Guard"],["Rankyaku","Gale Kick"],["Shigan","Piercing Finger"],["Kami-e","Reed Body"],
 ["Fish-Man Karate","Tide Palm"],["Fishman Karate","Tide Palm"],["Fish-Man Island","Tidehome"],["Fish-Man","Tidekin"],["Fishman","Tidekin"],["Skypiea","Cloudhaven"],["Shandian","Cloudward"],["Birkan","Highward"],["Seastone","Tidelock Stone"],["Sea Stone","Tidelock Stone"],["Sea-stone","Tidelock Stone"]
];
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const dict=new Map(aliases.map(([k,v])=>[k.toLowerCase(),v]));
const matcher=new RegExp("\\b(?:"+aliases.map(([a])=>a).sort((a,b)=>b.length-a.length).map(escape).join("|")+")\\b","gi");
export function displayTerm(value){
 return typeof value==="string"?powerVegetableText(value).replace(matcher,(match)=>{
  const label=dict.get(match.toLowerCase());
  return match===match.toLowerCase()?label.toLowerCase():label;
 }):value;
}
const fields=new Set(["name","label","description","biography","benefit","category","faction","text","title","limits","counterplay","obtain","prerequisite","prerequisites","req","content","summary","use","uses","requirement","sourceLabel","acquisitionNotes","family","form","starter","starterRules","progressionRules","common"]);
export function displayFields(value,visible=false){
 if(typeof value==="string")return visible?displayTerm(value):value;
 if(Array.isArray(value))return value.map(v=>displayFields(v,visible));
 if(!value||typeof value!=="object")return value;
 return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,displayFields(v,visible||fields.has(k))]));
}
