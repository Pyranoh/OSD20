// Builds the current Power Vegetable illustrations at stable item image URLs.
import {mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import {fruits,fruitImage} from "./fruit-content.mjs";
import {cropProfile,cropSvg,cropBanner} from "./vegetable-art.mjs";
import {FRUIT_FAMILIES} from "./fruit-families.mjs";
export const fruitArtFilename=data=>fruitImage(data).split("/").at(-1);
export const renderFruitArt=data=>cropSvg(cropProfile(data));
export async function buildFruitArt(){
 if(fruits.length!==98||fruits.some((f,i)=>f.n!==i+1))throw Error("Expected 98 numbered vegetables");
 const dir=new URL("assets/fruit-art/",import.meta.url);
 await mkdir(dir,{recursive:true});
 const images=new Set(), species=new Set(), profiles=fruits.map(cropProfile);
 for(const [i,d] of fruits.entries()){
  const crop=profiles[i], svg=cropSvg(crop);
  const digest=createHash("sha256").update(svg.replace(/<title>.*?<\/title>/,"")).digest("hex");
  if(images.has(digest)||/<image|href\s*=|<script|<foreignObject/.test(svg))throw Error("Bad art: "+d.n);
  images.add(digest);species.add(crop.species);
  await writeFile(new URL(fruitArtFilename(d),dir),svg);
 }
 for(let i=0;i<FRUIT_FAMILIES.length;i++){
  const family=FRUIT_FAMILIES[i], sample=profiles.find((_,j)=>fruits[j].type===family);
  await writeFile(new URL("crop-template-"+i+".svg",dir),cropSvg({...sample,id:200+i,name:family+" Power Vegetable Template"}));
 }
 await writeFile(new URL("vegetable-market.svg",dir),cropBanner(profiles));
 return {count:images.size,species:species.size,templates:3,banner:true};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(await buildFruitArt());
