import {actorSources,itemSources,normalizedReferenceText,pdfLocation,skillReference,sourceLine,SOURCE_ID} from "./rule-references.mjs";
import {RACE,CLASSES,CAREERS} from "./creation-rules.mjs";
import {shipChoices} from "./ship-generator.mjs";
const opts={races:RACE,classes:CLASSES,shipChoices};
const flag=d=>d.flags?.[SOURCE_ID]??{};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalize=s=>normalizedReferenceText(s??"");
const strip=s=>normalizedReferenceText(s??"",{strip:true});
const original="Original campaign content — no direct PDF entry.";
const unverified="No verified PDF page is recorded for this entry.";
const pLine=(pages,section)=>sourceLine(pages,section);
function appendHtml(body,refs){
 const base=String(body??"").replace(/<p class="osd20-book-source">[\s\S]*?<\/p>/g,"").trim();
 const rows=refs.filter(Boolean).filter(line=>!base.includes(line));
 return base+rows.map(line=>'<p class="osd20-book-source">'+esc(line)+'</p>').join("");
}
const store=(d,lines)=>({...d,flags:{...d.flags,[SOURCE_ID]:{...flag(d),bookReferences:lines}}});
const htmlRefs=s=>[...String(s??"").matchAll(/Ocean Sovereigns D20 · PDF pages? [\d–, ]+ · Section: [^.<]+/g)].map(x=>x[0].trim());
function normalizeDetails(val){
 if(Array.isArray(val))return val.map(normalizeDetails);
 if(!val||typeof val!=="object")return val;
 return Object.fromEntries(Object.entries(val).map(([k,v])=>[k,typeof v==="string"&&/^(description|text|source|rules|common|form|limits|progressionRules|starterRules)$/i.test(k)?normalize(v):normalizeDetails(v)]));
}
export function citeItem(input,pack=""){
 const d=normalizeDetails(input);
 const lines=itemSources(d,pack).map(x=>x.line);
 const skill= d.type==="skill"?skillReference(flag(d).skillKey,d.name):"";
 const skillPage=!skill.startsWith("Related")?skill.match(/PDF page (\d+)/)?.[1]:null;
 const visible=strip(d.system?.description);
 const description=visible||"";
 return store({...d,system:{...d.system,description,...(skillPage?{rulePage:Number(skillPage)}:{})}},lines);
}
export function citeActor(input){
 const d=normalizeDetails(input);
 return store(d,actorSources(d,opts).map(x=>x.line));
}
const tableRefs={
 race:[24,"Races"],class:[33,"Classes"],career:[58,"Careers"],disadvantage:[21,"Disadvantages"],
 "fruit-type":[110,"Power Vegetables / Fruit Families"],"fruit-idea":[112,"Power Vegetable Powers"],"ship-type":["143, 146","Ship Types and Mini Ships"],
 weapon:["124–125","Weapons"],armor:[126,"Armor and Shields"],equipment:["121–123, 127–142","General Items, Career Kits and Advanced Equipment"]
};
const careerSource={"Bounty Hunter":59,Chef:61,Doctor:63,Marine:65,Musician:67,Navigator:69,Pirate:71,Scientist:73,Shipwright:75};
const referenceKey=s=>String(s??"").toLowerCase().replace(/[^a-z0-9]/g,"");
export function citeTable(input,pack){
 const type=flag(input).rollTable;
 const lines=pack==="bestiary-tables"?[original,"Related rules: "+pLine("173–178","Combat and Actions")]:type==="original-devil-fruits"?[original,"Related rules: "+pLine("110–114","Power Vegetables")]:tableRefs[type]?[pLine(...tableRefs[type])]:[unverified];
 return store({...input,description:appendHtml(normalize(input.description),lines)},lines);
}
export function citeResult(input,table,linked){
 if(linked?.length)return {...input,description:appendHtml(strip(input.description),linked)};
 const type=flag(table).rollTable, name=input.name;
 const fromMap=type==="race"?Object.values(RACE).find(r=>referenceKey(r[0])===referenceKey(name)||({fishman:"tidekin",kuja:"serpentisles"}[referenceKey(r[0])]===referenceKey(name)))?.[5]:type==="class"?CLASSES[name]?.[4]:type==="career"?careerSource[name]:null;
 if(fromMap)return {...input,description:appendHtml(strip(input.description),[pLine(fromMap,(type==="race"?"Races":type==="class"?"Classes":"Careers")+" / "+name)])};
 const existing=normalize(input.description);
 if(htmlRefs(existing).length)return {...input,description:existing};
 return {...input,description:appendHtml(existing,flag(table).bookReferences??[unverified])};
}
export function citeJournalPage(input){
 if(input.type!=="text"||typeof input.text?.content!=="string")return input;
 let text=normalize(input.text.content);
 const existing=htmlRefs(text);
 if(existing.length)return {...input,text:{...input.text,content:text}};
 const notes=String(input.name??"");
 if(/consumed power fruits/.test(notes.toLowerCase()))return {...input,text:{...input.text,content:appendHtml(text,[pLine("110–114","Power Vegetables / Acquisition, Families and Advancement")])}};
 return {...input,text:{...input.text,content:appendHtml(text,[original])}};
}
