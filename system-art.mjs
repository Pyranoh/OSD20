import {catalogArtwork} from "./compendium-art.mjs";
const path="systems/ocean-sovereigns-d20/assets/";
export const TIDEGLASS_PORTRAIT=path+"system-art/tideglass-compass.svg";
const defaults=/^(?:icons\/svg\/(?:mystery-man|item-bag|book|dice-target|d20|explosion|chest|blank)\.svg|icons\/containers\/bags\/sack-simple-leather-brown\.webp)$/i;
export const needsArtwork=img=>!String(img??"").trim()||defaults.test(img);
const itemPacks={weapon:"weapons",armor:"armor",equipment:"equipment",feat:"feats",disadvantage:"disadvantages",skill:"skills",power:"feats"};
export function itemArtwork(item){
 if(!needsArtwork(item.img))return item.img;
 if(item.type==="devilFruit")return path+"system-art/devil-fruits.svg";
 const pack=item.flags?.["ocean-sovereigns-d20"]?.shipWeaponId?"ship-weapons":itemPacks[item.type];
 return catalogArtwork(pack,item)??path+"compendium-art/scroll-0.svg";
}
export function actorArtwork(actor,{generated=false}={}){
 const ship=actor.type==="ship";
 const fallback=ship?catalogArtwork("ships",{name:actor.system?.shipType||actor.name}):TIDEGLASS_PORTRAIT;
 const img=(generated&&!ship)||needsArtwork(actor.img)?fallback:actor.img;
 const prototypeToken={...actor.prototypeToken,texture:{...actor.prototypeToken?.texture}};
 if(needsArtwork(prototypeToken.texture.src))prototypeToken.texture.src=img;
 return {...actor,img,prototypeToken,...(Array.isArray(actor.items)?{items:actor.items.map(item=>item&&typeof item==="object"?{...item,img:itemArtwork(item)}:item)}:{})};
}
export function tableResultArtwork(result,table,linkedArt){
 return linkedArt??(needsArtwork(result.img)?table.img:result.img);
}
export function registerSystemArtwork(){
 Hooks.on("preCreateActor",(doc,source)=>{
  if(game.system.id!=="ocean-sovereigns-d20"||!["character","npc","ship"].includes(doc.type))return;
  const {img,prototypeToken}=actorArtwork({type:doc.type,system:doc.system,name:doc.name,img:source.img,prototypeToken:source.prototypeToken});
  doc.updateSource({img,prototypeToken});
 });
 Hooks.on("preCreateItem",(doc,source)=>{
  if(game.system.id==="ocean-sovereigns-d20"&&Object.hasOwn(CONFIG.Item.dataModels,doc.type)&&needsArtwork(source.img))
   doc.updateSource({img:itemArtwork({...source,type:doc.type,name:doc.name,system:doc.system})});
 });
}
