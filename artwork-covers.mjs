import {createHash} from "node:crypto";
import {catalogArtwork} from "./compendium-art.mjs";
import {actorArtwork,itemArtwork,needsArtwork,tableResultArtwork} from "./system-art.mjs";
const prefix="systems/ocean-sovereigns-d20/assets/system-art/";
export const bannerFor=name=>prefix+name+"-banner.svg";
const artKey=(...keys)=>createHash("sha256").update(keys.join(":")).digest("hex").slice(0,20);
const coverKey=(page,doc)=>artKey(doc._id,page._id??page.name);
export const coverFor=(page,doc)=>prefix+"journal-"+coverKey(page,doc)+".svg";
export function illustratePage(page,doc){
 if(page.type!=="text"||typeof page.text?.content!=="string")return page;
 const src=coverFor(page,doc);
 if(page.text.content.includes(src))return page;
 return {...page,text:{...page.text,content:'<figure class="strawhat-journal-art"><img alt="" width="720" height="240" src="'+src+'"></figure>'+page.text.content}};
}
export function illustratePackRow(pack,row){
 if(pack.type==="Actor")return actorArtwork(row);
 if(pack.type==="RollTable")return {...row,img:needsArtwork(row.img)?catalogArtwork("rolltables",row):row.img};
 if(pack.type==="Item")return {...row,img:itemArtwork(row)};
 return row;
}
export {tableResultArtwork};
const motifs={
 compass:`<circle cx="130" cy="104" r="52" fill="#146075"/><circle cx="130" cy="104" r="39" fill="#f3cf86"/><path d="m148 70-12 42-26 26 12-42z" fill="#ee7d67"/><circle cx="130" cy="104" r="5" fill="#ffefb9"/>`,
 ships:`<path d="M75 132h119l-19 25H99z" fill="#ce8765"/><path d="M134 56v78m37-56v56" fill="none"/><path d="M130 58q-20 36-39 61h39zm8 7 31 44-31 6zm36 15 22 37-22 4z" fill="#f7dc9e"/>`,
 fruit:`<path d="M130 87q13-34 45-30-13 30-42 33" fill="#99df96"/><path d="M130 90q-15-40-28-35" fill="none"/><path d="M126 93q-31-23-50 13-21 49 34 52 21 24 42 2 50-1 35-45-14-38-50-23Z" fill="#ef8ab4"/><path d="M104 117q-16-5-14 8t16 5m48-16q15-9 20 2t-8 16m-35 3q-18-8-16 7t15 5" fill="none"/>`,
 book:`<path d="M75 74q35-9 55 14 29-20 57-12v67q-27-6-57 14-29-21-55-15Z" fill="#f3cf86"/><path d="M130 88v69m-44-67 31 10m-29 4 25 9m29-11 34-12m-32 26 31-10m-30 24 27-9" fill="none"/>`,
 crest:`<path d="M130 51l44 17v50q0 26-44 48-44-22-44-48V68Z" fill="#e69f73"/><path d="m130 73 10 23 25 4-20 16 6 24-21-14-21 14 6-24-20-16 25-4z" fill="#fff0b8"/>`,
 weapon:`<path d="m181 53-11 30-55 54-13-13 54-56z" fill="#c6f4ea"/><path d="m96 115 28 28-7 8-11-11-20 20-9-9 20-20-9-9z" fill="#e3ae70"/>`,
 gear:`<rect x="83" y="83" width="94" height="70" rx="12" fill="#cc9470"/><path d="M82 106h95M108 82V66h44v16" fill="none"/><rect x="121" y="98" width="18" height="21" rx="3" fill="#ffdf91"/>`,
 dice:`<path d="m130 52 49 31 3 48-52 36-52-36 3-48z" fill="#9adbd0"/><path d="m130 52 28 75-28 40-28-40 28-75m-49 31 77 44 24 4m-104 0 24-4 77-44" fill="none"/>`,
 medicine:`<path d="M112 66h36v22l20 18v41q-2 14-15 14h-46q-13 0-15-14v-41l20-18z" fill="#98dacc"/><path d="M110 65h40V53h-40z" fill="#e3b46e"/><path d="M130 108v33m-16-17h32" stroke="#fcf1c8" stroke-width="9"/>`
};
function theme(name){
 const n=name.toLowerCase();
 return /devil|fruit|vegetable|wildblood|elementwake/.test(n)?"fruit":/compass|navigat|island|grand line|seas|weather|region/.test(n)?"compass":/ship|vessel|vehicle|trade/.test(n)?"ships":/weapon/.test(n)?"weapon":/class|skill|histor|journal|rule|guide/.test(n)?"book":/faction|emperor|government|marine|cipher|warlord|revolution|armor|encounter/.test(n)?"crest":/table/.test(n)?"dice":/medical|implant/.test(n)?"medicine":"gear";
}
export function renderCover(label,key,{square=false}={}){
 const hash=parseInt(artKey(key).slice(0,8),16), h=([178,199,217,243,156,330,16,40][hash%8]);
 const land=190+(hash%113), sun=386+(hash%154), radius=28+(hash%33);
 const decorations=Array.from({length:14},(_,i)=>{const x=242+((hash>>>i)+i*31)%458,y=22+((hash>>>(i%12))+i*17)%147;return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%3+1)+'" fill="#ffdfa1" opacity=".8"/>';}).join("");
 const motif=motifs[theme(label)];
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(square?240:720)+'" height="240" viewBox="'+(square?'14 0 240 240':'0 0 720 240')+'"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="hsl('+h+',49%,32%)"/><stop offset="1" stop-color="#131a32"/></linearGradient><pattern id="surf" width="54" height="21" patternUnits="userSpaceOnUse"><path d="M-27 21a27 21 0 0 1 54 0m0 0a27 21 0 0 1 54 0M-16 21a16 13 0 0 1 32 0m22 0a16 13 0 0 1 32 0" fill="none" stroke="#a8eee0" opacity=".55"/></pattern></defs><rect width="720" height="240" fill="url(#sky)"/><circle cx="'+sun+'" cy="106" r="'+radius+'" fill="#ffcc8f"/>'+decorations+'<path d="M0 165 195 136 '+land+' 146 315 110 348 137 415 144 463 131 530 154 619 113 720 146V240H0Z" fill="#17344d"/><path d="M0 177Q81 151 158 177t153 0q68-28 135-3t139 0q84-25 135-8v74H0Z" fill="#206477"/><path d="M0 177Q81 151 158 177t153 0q68-28 135-3t139 0q84-25 135-8v74H0Z" fill="url(#surf)"/><path d="M0 210q110-26 199 1t192-2q83-25 149 0t180-4v35H0Z" fill="#102d43" opacity=".65"/><circle cx="132" cy="113" r="76" fill="#14253b" stroke="#eec881" stroke-width="3"/><circle cx="132" cy="113" r="68" fill="none" stroke="#76caca" stroke-dasharray="3 5"/><g stroke="#0c172a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+motif+'</g><rect x="'+(square?'20':'7')+'" y="7" width="'+(square?'228':'706')+'" height="226" rx="14" fill="none" stroke="#f9d29b" stroke-opacity=".65" stroke-width="2"/></svg>\n';
}
