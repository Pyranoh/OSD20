// Original vector art for Ocean Sovereigns D20. Deterministic, no external artwork.
const species=[
 ["Radish","root"],["Beetroot","root"],["Turnip","root"],["Carrot","taper"],["Parsnip","taper"],["Onion","bulb"],["Garlic","bulb"],
 ["Scallion","stalk"],["Leek","stalk"],["Celery","stalk"],["Pea Pod","pod"],["Okra","pod"],["Broccoli","crown"],["Cauliflower","crown"],
 ["Artichoke","scale"],["Kohlrabi","scale"],["Cabbage","crown"],["Romanesco","crown"],["Asparagus","stalk"],["Sea Greens","stalk"]
];
const hash=s=>Array.from(String(s)).reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261);
const blend=(a,b,t)=>{
 const v=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));
 return "#"+v.map(i=>i.toString(16).padStart(2,"0")).join("");
};
const rgb=(s,fallback)=>/^#[0-9a-f]{6}$/i.test(s??"")?s:fallback;
const artGroups={pear:[0,1,2,3,4],orb:[1,2,5,6,15],gourd:[3,4,5,15,16],pod:[10,11,18,19],lantern:[7,8,12,13,17],crown:[12,13,14,16,17],cluster:[6,10,12,13,17],crescent:[9,10,11,18,19]};
export function cropProfile(f){
 const seed=hash(f.name+":"+f.n), candidates=artGroups[f.shape]??species.map((_,i)=>i);
 const [speciesName,kind]=species[candidates[seed%candidates.length]];
 const root=String(f.name).replace(/(?:\s+Fruit|\s+Vegetable)$/i,"");
 const main=rgb(f.colors?.[0]??f.color??f.base,"#70a880"), accent=rgb(f.colors?.[1]??f.accent,"#f1bd76");
 return {id:f.n,seed,kind,species:speciesName,name:root+" "+speciesName,
  main,accent,look:"A "+speciesName.toLowerCase()+" with "+(["sharp branching veins","contrasting bands on its stalk","small flecks along its edges","an angular leaf crown","a chalky surface and bright seams","fine ridges and broad pale veins"][seed%6])+"."};
}
const shapes={
 root:"M69 94Q89 71 125 74T185 96Q199 117 178 148 157 177 140 181l-11 38-15-33Q82 179 66 150 49 116 69 94Z",
 taper:"M72 98Q83 77 131 80 170 81 181 105l-37 60-27 56-23-23-17-52Z",
 bulb:"M126 67q12 18 42 39t29 61q-8 39-66 39-54 0-67-36-11-34 25-66t37-37Z",
 stalk:"M86 204Q82 177 83 126l-6-44 19-12 21 32 4-49 14-7 12 55 21-45 18 12-10 78-14 55q-41 16-76 3Z",
 pod:"M57 149q31-13 57-42 38-45 77-37 21 11 15 37-30 72-114 91-25 2-35-16-7-13 0-33Z",
 crown:"M96 159q-41-5-49-33-4-27 16-35 3-32 31-31 13-30 38-22 26-9 40 19 29-8 42 22 17 10 14 29-7 39-54 47l-15 51h-41Z",
 scale:"M126 60q11 6 22 32 18-21 31-13l18 37q12 18 9 44-6 34-40 54h-62q-50-21-46-68l7-31 22-36 26 13Z"
};
const cuts={
 root:"M72 124l26 7m-17 17 22 5m36-50 24 7m-13 28 24-3",
 taper:"M85 109l36 10m-29 12 31 7m-23 14 16 6m5 17 14-4",
 bulb:"M125 86q-27 25-26 82 0 15 8 22m24-97q19 29 18 80m13-63q24 25 15 66",
 stalk:"M101 183l1-65m24 73 4-121m22 112 20-91m-78 93 66-13",
 pod:"M67 168q52-6 118-76m-93 83 63-28",
 crown:"M82 85q11-10 25-4m6-17q11-8 23-3m18 13q13-9 23 0m-96 48q18-17 34-5m41-8q18-15 37-14m-70 55 9 37",
 scale:"M79 118l36 29 11-68 14 65 35-46m-94 40 28 43 21-30 23 24 29-44m-58 45 12 28"
};
function plant(c){
 const {kind,seed}=c,ink="#13253d",body=c.main,shade=blend(body,"#161a35",.48),glow=blend(body,"#fff4cf",.47),leaf=blend(c.accent,"#38644f",.62);
 const skew=(seed%23)-11, path=shapes[kind], vein=cuts[kind];
 const sprigs=kind==="stalk"||kind==="crown"?"":'<path d="M127 85Q103 59 64 58q17 28 62 34-8-35 18-59 13 32-14 53 24-35 53-30-13 26-53 34Z" fill="'+leaf+'"/><path d="M127 83 83 63m48 17 11-32m1 32 27-16" fill="none" stroke="'+glow+'" stroke-width="2"/>';
 const marks=Array.from({length:6+(seed%4)},(_,i)=>{const a=(seed>>>i);return '<circle cx="'+(81+a%101)+'" cy="'+(93+(a>>>5)%100)+'" r="'+(1+(a%4))+'" fill="'+c.accent+'" opacity=".65"/>';}).join("");
 const peas=kind==="pod"?[0,1,2,3].map(i=>'<circle cx="'+(82+i*26)+'" cy="'+(160-i*17)+'" r="'+(13+i%2)+'" fill="'+glow+'"/>').join(""):"";
 return '<g transform="rotate('+skew+' 128 128)" stroke="'+ink+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+sprigs+'<path d="'+path+'" fill="'+body+'"/><g clip-path="url(#cut'+c.id+')"><path d="M200 45q-40 20-48 59t-20 84q-14 16-75 15l166 48Z" fill="'+shade+'" stroke="none"/><path d="M64 117q40-38 78-29-53 14-67 42Z" fill="'+glow+'" stroke="none"/>'+marks+'</g><path d="'+vein+'" fill="none" stroke="'+shade+'" stroke-width="3"/>'+peas+'<clipPath id="cut'+c.id+'"><path d="'+path+'"/></clipPath></g>';
}
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export function cropSvg(c){
 const familyHue=(c.seed%3===0?"#8eea9b":c.seed%3===1?"#82d9e8":"#ffd08d"), bg=blend(c.main,"#101b33",.80);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img"><title>'+esc(c.name)+'</title><rect x="3" y="3" width="250" height="250" rx="26" fill="'+bg+'" stroke="'+familyHue+'" stroke-width="3"/><circle cx="128" cy="127" r="95" fill="#192943" stroke="'+familyHue+'" stroke-opacity=".55" stroke-dasharray="3 7"/><path d="M22 179 9 191m15 19 13-13m196-19 13 12m-13 21-14-13" stroke="'+familyHue+'" opacity=".6"/><path d="m23 38 4-10 4 10 10 4-10 4-4 10-4-10-10-4zm205 11 3-10 4 10 9 4-9 4-4 9-3-9-10-4Z" fill="'+c.accent+'"/>'+plant(c)+'<path d="m122 230 6-7 6 7-6 7z" fill="'+familyHue+'"/></svg>\n';
}
export function cropBanner(profiles){
 const shown=[profiles[0],profiles[15],profiles[31],profiles[49],profiles[77]];
 return '<svg xmlns="http://www.w3.org/2000/svg" width="768" height="256" viewBox="0 0 768 256"><title>Power Vegetables</title><rect x="3" y="3" width="762" height="250" rx="20" fill="#14273f" stroke="#adf1bc" stroke-width="4"/><path d="M0 213q90-27 190 2t190 0 190 0 198 0v41H0Z" fill="#205366"/><circle cx="384" cy="115" r="104" fill="#31475e" stroke="#bce6a3" stroke-opacity=".5" stroke-dasharray="4 7"/>'+shown.map((c,i)=>'<g transform="translate('+(22+i*142)+' 14) scale(.8)">'+plant(c)+'</g>').join("")+'</svg>\n';
}
