import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import defaults from "./defaults.mjs";
const H=createRequire(import.meta.url)("handlebars");
H.registerHelper("numberFormat",n=>String(n));
const render=H.compile(readFileSync("body.hbs","utf8"));
const manifest=JSON.parse(readFileSync("system.json"));
const sheets={};
class Actor {prepareDerivedData(){} getRollData(){return structuredClone(this.system)}}
class Item {}
class Base { _onRender(){} _preRender(){} _processFormData(e,f,d){return d.object} _prepareContext(){return {}} }
globalThis.CONFIG={Actor:{dataModels:{}},Item:{dataModels:{}}};
globalThis.game={};
globalThis.Hooks={once:(event,fn)=>fn()};
globalThis.foundry={documents:{Actor,Item},abstract:{TypeDataModel:class{}},
 data:{fields:new Proxy({},{get:()=>class{}})},
 applications:{api:{HandlebarsApplicationMixin:b=>b},sheets:{ActorSheetV2:Base,ItemSheetV2:Base},
 apps:{DocumentSheetConfig:{registerSheet:(cls,id,s)=>sheets[cls.name]=s}}}};
const {OPActor}=await import("./main.mjs");
for(const [kind,types] of Object.entries(manifest.documentTypes)){
 for(const type of Object.keys(types)){
  const data=structuredClone(defaults[kind][type]);
  assert.deepEqual(Object.keys(CONFIG[kind].dataModels[type].defineSchema()),Object.keys(data));
  const doc=Object.assign(new OPActor(),{system:data,type,name:"<Test>",items:[]});
  if(data.attributes){
   data.attributes.dex.value=17;
   doc.prepareDerivedData();
   assert.equal(doc.getRollData().dex.mod,3);
   assert.equal(data.attributes.str.mod,-1);
  }
  Object.defineProperty(data,"toObject",{value:()=>data});
  const sheet=Object.assign(new sheets[kind](),{document:doc,isEditable:true});
  const html=render(await sheet._prepareContext({}));
  assert(html.includes("&lt;Test&gt;"));
  const names=[...html.matchAll(/name="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(names).size,names.length);
  assert(names.length>1);
  if(data.attributes) assert(html.includes('data-key="dex"'));
  console.log(type,names.length);
 }
}
const {JSDOM}=createRequire(import.meta.url)("jsdom");
const messages=[];
foundry.dice={Roll:class {
  constructor(formula,data){this.formula=formula;this.data=data}
  async evaluate(){this.evaluated=true}
  async toMessage(options){assert(this.evaluated); messages.push({...options,formula:this.formula,data:this.data})}
}};
foundry.documents.ChatMessage={getSpeaker:({actor})=>actor?.name};
const pc=Object.assign(new OPActor(),{system:structuredClone(defaults.Actor.PC),name:"Test"});
pc.system.attributes.str.value=16;
pc.system.skills.primary.watk.rank=4;
pc.system.skills.primary.watk.extra=2;
pc.system.initiativeBonus=5;
pc.prepareDerivedData();
Object.defineProperty(pc.system,"toObject",{value:()=>pc.system});
const weapon={type:"weapon",name:"Säbel",id:"w1",system:{dmg:"2d6+1",attackBonus:5}};
pc.items=[weapon];
pc.items.get=id=>pc.items.find(i=>i.id===id);
const sheet=Object.assign(new sheets.Actor(),{document:pc,isEditable:true});
const context=await sheet._prepareContext({});
const form=new JSDOM('<form>'+render(context)+'</form>').window.document.querySelector('form');
sheet.element=form;
sheet._onRender(context,{});
const click=selector=>form.querySelector(selector).onclick();
await click('[data-op=check][data-key=str]');
await click('[data-op=training][data-key=watk]');
await click('[data-op=initiative]');
await click('[data-op=attack]');
await click('[data-op=damage]');
assert.deepEqual(messages.map(m=>m.formula),["1d20 + @str.mod","1d20 + (9)",manifest.initiative,"1d20 + (5)","2d6+1"]);
assert(messages.every(m=>m.speaker==="Test"));
assert.equal(messages[0].data.str.mod,3);
assert.equal(messages[2].data.initiativeBonus,5);
const list=form.querySelector("[data-json]");
list.value="[";
list.dispatchEvent(new form.ownerDocument.defaultView.Event("input"));
assert(!list.checkValidity());
list.value="[2]";
list.dispatchEvent(new form.ownerDocument.defaultView.Event("input"));
assert(list.checkValidity());
assert.deepEqual(sheet._processFormData(null,form,{object:{[list.name]:list.value}})[list.name],[2]);
form.querySelector("details").open=false;
sheet._preRender(context,{});
form.querySelector("details").open=true;
sheet._onRender(context,{});
assert(!form.querySelector("details").open);
sheet.isEditable=false;
await click('[data-op=damage]');
assert.equal(messages.length,5);
assert.equal(manifest.compatibility.verified,"14.371");
console.log("DOM, roll dispatch, read-only mode, form data and manifest OK");
