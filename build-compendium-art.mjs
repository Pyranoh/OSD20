import {catalogPacks} from "./compendium-catalog.mjs";
import {catalogArtwork,artworkKind,renderCatalogSvg} from "./compendium-art.mjs";
import {mkdir,writeFile} from "node:fs/promises";
// This helper only owns files mapped by catalogArtwork (not the Devil Fruit art).
const dest=new URL("./assets/compendium-art/",import.meta.url);
await mkdir(dest,{recursive:true});
const all=new Map();
for(const pack of catalogPacks) {
 const paths=new Map();
 for(const row of pack.rows){
  const href=catalogArtwork(pack.name,row);
  if(!href) continue;
  const filename=href.split("/").pop();
  const kind=artworkKind(pack.name,row);
  const palette=Number(filename.match(/-(\d)\.svg$/)[1]);
  paths.set(filename,{kind,palette});
  all.set(filename,{kind,palette});
 }
 console.log(pack.name,pack.rows.length,paths.size,new Set([...paths.values()].map(x=>x.kind)).size);
}
await Promise.all([...all].map(([name,{kind,palette}])=>writeFile(new URL(name,dest),renderCatalogSvg(kind,palette))));
console.log(all.size+" generated SVG files");
