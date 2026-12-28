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
class Base { _prepareContext(){return {}} }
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
