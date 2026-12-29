import {mkdir, writeFile, readdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {fruitsA} from "./fruits-a.mjs";
import {fruitsB} from "./fruits-b.mjs";
import {fruitsC} from "./fruits-c.mjs";

const source=[...fruitsA,...fruitsB,...fruitsC].sort((a,b)=>a.n-b.n);
const svgDir=resolve(dirname(fileURLToPath(import.meta.url)),"assets/fruit-art");
const encode=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[c]);
const slug=name=>name.normalize("NFKD").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const fruitArtFilename=data=>`${String(data.n).padStart(3,"0")}-${slug(data.name)}.svg`;
const round=n=>Math.round(n*10)/10;
const blend=(a,b,t)=>{
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const l=rgb(a),r=rgb(b);
  return "#"+l.map((v,i)=>Math.round(v+(r[i]-v)*t).toString(16).padStart(2,"0")).join("");
};
const rngFor=data=>{
  let s=2166136261;
  for(const c of data.name) s=Math.imul(s^c.codePointAt(0),16777619)>>>0;
  s=(s^Math.imul(data.n,0x9E3779B1))>>>0||1;
  return ()=>((s^=s<<13,s^=s>>>17,s^=s<<5)>>>0)/4294967296;
};
const shapes={
  pear:(a,b)=>`M124 66 C${161+a} 61 153 94 174 119 C${202+b} 150 194 182 166 196 C139 211 93 204 72 182 C${47-a} 157 ${68+b} 129 88 110 C105 91 91 69 124 66 Z`,
  orb:(a,b)=>`M126 69 C${161+a} 62 195 94 ${198+b} 126 C206 161 182 198 144 202 C107 207 ${58-a} 192 61 147 C51 111 ${86+b} 73 126 69 Z`,
  pod:(a,b)=>`M139 60 C${176+a} 53 198 91 182 125 C168 157 135 183 94 199 C${63-b} 214 47 183 61 162 C${79+a} 135 89 107 97 88 C107 67 120 62 139 60 Z`,
  gourd:(a,b)=>`M128 64 C${161+a} 60 167 78 160 99 C150 115 174 119 ${186+b} 141 C205 174 180 201 137 203 C91 208 57 184 69 143 C79 118 108 118 98 99 C88 81 ${103+b} 64 128 64 Z`,
  crown:(a,b)=>`M62 112 Q${56+a} 87 69 72 Q93 ${79+b} 106 103 Q109 76 129 62 Q145 75 153 99 Q${173+b} 78 193 75 Q205 93 192 118 C211 145 185 190 151 201 C126 211 86 198 71 180 C58 163 ${52+a} 142 62 112 Z`,
  lantern:(a,b)=>`M127 65 C145 58 ${167+a} 74 168 88 Q195 93 ${194+b} 126 Q205 155 180 177 Q179 191 152 197 Q143 209 128 209 Q110 208 102 197 Q70 191 70 174 Q${53-a} 154 62 123 Q60 92 87 87 Q${92+b} 70 127 65 Z`,
  cluster:(a,b)=>`M126 66 C147 60 163 73 168 91 C${195+a} 86 207 111 195 136 C211 160 194 185 171 184 C164 204 137 210 121 195 C${95-b} 211 76 194 74 177 C${43+a} 170 43 138 61 123 C52 100 72 79 95 86 C100 76 109 68 126 66 Z`,
  crescent:(a,b)=>`M169 66 C${151+a} 85 154 111 173 121 Q${189+b} 132 203 112 C207 150 180 187 154 201 C124 216 85 199 68 171 C47 140 ${64+a} 102 95 79 C117 63 ${145+b} 60 169 66 Z`
};
const formDetails={
  pear:"M126 73 C121 109 91 133 94 163 M148 91 Q154 119 172 142",
  orb:"M84 113 C95 92 115 82 140 86 M188 137 C183 163 173 177 157 186",
  pod:"M143 74 C121 90 114 142 81 177 M174 91 Q166 127 142 152",
  gourd:"M101 125 Q126 116 156 125 M94 151 Q91 169 102 179",
  crown:"M75 100 Q91 114 94 132 M127 80 Q135 102 132 117 M182 100 Q171 108 167 133",
  lantern:"M103 91 Q79 126 91 164 M151 87 Q179 124 164 173 M70 153 Q125 184 186 151",
  cluster:"M95 88 Q111 104 100 124 M168 91 Q150 104 156 122 M61 124 Q76 117 90 130 M194 136 Q180 125 165 136 M74 177 Q91 157 107 172 M121 194 Q130 181 121 166 M171 184 Q162 161 148 169",
  crescent:"M140 78 Q98 88 81 127 M128 98 Q101 124 107 150 Q115 180 145 181"
};
const motifs={
  wave:'<path d="M-21 7 Q-13 12 -5 5 Q5 -8 13 -7 Q21 -7 21 -1 Q20 6 13 3 Q12 0 15 -2 M-19 14 Q-11 17 -2 9 Q5 1 11 8"/>',
  flame:'<path d="M2 -19 Q8 -8 13 -7 Q24 4 11 16 Q4 22 -6 15 Q-20 8 -10 -3 Q-8 3 -5 4 Q-4 -9 2 -19 Z" fill="currentColor"/><path d="M4 -2 Q13 8 4 14 Q-6 10 4 -2 Z" stroke="none" fill="#ffffec" opacity=".65"/>',
  petal:'<path d="M0 -19 Q8 -11 3 -4 Q12 -13 19 -8 Q17 1 7 3 Q18 6 17 13 Q9 18 2 8 Q0 20 -8 18 Q-14 10 -5 5 Q-17 8 -20 0 Q-15 -7 -5 -4 Q-10 -14 0 -19 Z" fill="currentColor"/><circle r="4" fill="#fff3c9" stroke="none"/>',
  eye:'<path d="M-21 0 Q0 -23 21 0 Q0 23 -21 0 Z" fill="currentColor"/><ellipse rx="4" ry="7" stroke="none" fill="#172135"/><circle cx="-2" cy="-2" r="1.4" fill="#ffffff" stroke="none"/>',
  ring:'<circle r="12"/><circle r="7"/><path d="M-21 0 H-15 M15 0 H21 M0 -21 V-15 M0 15 V21"/>',
  star:'<path d="M0 -20 L6 -6 L20 0 L6 6 L0 20 L-6 6 L-20 0 L-6 -6 Z" fill="currentColor"/><circle r="2" fill="#fff8d7" stroke="none"/>',
  shell:'<path d="M-21 3 Q-20 -9 -12 -10 Q-9 -18 0 -16 Q10 -18 14 -9 Q22 -9 22 3 Q13 14 0 16 Q-13 14 -21 3 Z" fill="currentColor"/><path d="M-12 -7 L0 14 M0 -13 V14 M12 -7 L0 14" stroke="#142338" opacity=".48"/>',
  leaf:'<path d="M-18 12 Q-20 -11 17 -15 Q19 10 -4 15 Q-13 16 -18 12 Z" fill="currentColor"/><path d="M-22 19 L12 -11 M-5 5 L-6 -3 M3 0 L11 0" stroke="#172b24" opacity=".57"/>',
  fang:'<path d="M-15 -14 Q-4 -17 9 -10 Q14 1 2 17 Q-4 9 -8 8 Q-9 -6 -15 -14 Z M6 -12 Q13 -16 19 -10 Q19 2 13 9 L11 -1 Z" fill="currentColor"/>',
  gem:'<path d="M-17 0 L0 -18 L17 0 L0 18 Z" fill="currentColor"/><path d="M-17 0 H17 M0 -18 L-6 0 L0 18 L6 0 Z" stroke="#273047" opacity=".55"/>',
  stripe:'<path d="M-21 -10 Q-13 -2 -5 -10 T13 -10 M-19 -1 Q-9 7 0 -1 T20 -1 M-16 8 Q-8 17 0 9 T17 7"/>',
  spiral:'<path d="M-19 6 C-23 -7 -10 -17 0 -15 C15 -14 21 -4 16 6 C10 17 -4 16 -8 8 C-14 -2 -5 -8 2 -7 C9 -4 6 5 1 5"/>',
  wing:'<path d="M-21 4 Q-5 -14 21 -13 L15 -4 L20 -6 L14 3 L17 4 Q8 18 -6 14 Z" fill="currentColor"/><path d="M-14 8 Q4 7 15 -7 M-3 10 Q5 8 11 3" stroke="#26364a" opacity=".5"/>',
  scale:'<path d="M-20 5 Q-12 -13 -3 5 Q-12 15 -20 5 Z M-3 5 Q5 -13 13 5 Q5 15 -3 5 Z M-11 -5 Q-3 -23 5 -5 Q-3 2 -11 -5 Z" fill="currentColor"/>',
  spark:'<path d="M0 -20 L-6 -3 L-20 0 L-5 4 L1 21 L6 4 L21 -1 L6 -5 Z" fill="currentColor"/><path d="M-15 -15 L-11 -10 M11 10 L15 15" opacity=".8"/>'
};
function badge(data,ink,accent,rand){
  const n=2+data.n%3;
  const marks=Array.from({length:n},(_,i)=>`<path d="M${71+i*9} 214 l4 -5 4 5 -4 4z"/>`).join("");
  const sails=`M194 72 l15 -8 -2 18z M204 62 l2 -13 7 10z`;
  const frame=65+Math.round(rand()*18),ring=92+Math.round(rand()*13);
  return `<circle cx="128" cy="128" r="${ring}" fill="none" stroke="${accent}" stroke-width="1.7" opacity=".48" stroke-dasharray="2 6" />
  <path d="M${frame} 40 Q54 55 42 79 M214 175 Q201 203 181 216 M29 144 Q36 172 52 187" fill="none" stroke="${accent}" stroke-width="2.1" opacity=".52"/>
  <g stroke="${ink}" stroke-width="2.8" opacity=".75" fill="${accent}"><path d="${sails}"/>${marks}</g>
  <g fill="none" stroke="${accent}" opacity=".71" stroke-width="2.2"><path d="M38 197 q12 -11 24 0 t24 0 M167 222 q10 -10 20 0 t20 0 M39 92 q8 -8 16 0 t16 0 M191 190 q9 -8 18 0 t18 0"/></g>`;
}
export function renderFruitArt(data){
  const rand=rngFor(data);
  const a=Number((round((rand()-.5)*17)+data.n/1000).toFixed(3)),b=round((rand()-.5)*20);
  const body=shapes[data.shape]?.(a,b),mark=motifs[data.motif];
  if(!body||!mark||data.colors?.some(c=>!/^#[0-9A-Fa-f]{6}$/.test(c))) throw Error("Invalid art metadata for "+data.name);
  const [base,accent]=data.colors;
  const ink=blend("#080E20",base,.13),light=blend(base,"#FFF4C7",.55),shade=blend(base,"#15203F",.56),rim=blend(accent,"#FFF1C6",.28);
  const leaf=blend(base,"#4BA875",.59),leafLight=blend(leaf,"#BEEB89",.53),stem=blend(accent,"#895E3B",.74);
  const plate=blend(ink,base,.31),plateLight=blend(ink,accent,.24);
  const slant=round((rand()-.5)*17),twig=round((rand()-.5)*22),leafLift=round((rand()-.5)*17),shadowSlope=round((rand()-.5)*20);
  const rotate=(data.n+slant)%36-18;
  const amount=4+data.n%4;
  const spots=[[124,128],[93,149],[145,162],[108,103],[162,108],[121,186],[152,87]];
  const ornaments=spots.slice(0,amount).map(([x,y],i)=>{
    x=round(x+(rand()-.5)*23); y=round(y+(rand()-.5)*19);
    const scale=round(i===0? .78+rand()*.32:.36+rand()*.48);
    return `<g transform="translate(${x} ${y}) rotate(${Math.round((rand()-.5)*60)}) scale(${scale})" color="${i===0?rim:accent}" stroke="currentColor" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="${i===0?".95":".77"}">${mark}</g>`;
  }).join("");
  const stemPath=`M119 77 Q${117+twig} 37 ${139+twig} 27 L${146+twig} 36 Q${128+twig} 49 134 76 Q130 81 119 77 Z`;
  const leftLeaf=`M121 61 C${105+twig} ${40+leafLift} 80 37 63 48 C71 65 96 76 121 61 Z`;
  const rightLeaf=`M129 54 C${140+twig} 30 166 ${31+leafLift} 184 29 C176 52 151 64 129 54 Z`;
  const decorative=badge(data,ink,rim,rand);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img">
<title>${encode(data.name)}</title><desc>Original stylized fruit portrait: ${encode(data.look)}</desc>
<defs><clipPath id="fruit"><path d="${body}"/></clipPath><clipPath id="frame"><rect x="7" y="7" width="242" height="242" rx="39"/></clipPath></defs>
<rect x="4" y="4" width="248" height="248" rx="42" fill="${ink}"/>
<g clip-path="url(#frame)"><rect x="7" y="7" width="242" height="242" rx="39" fill="${plate}"/>
<path d="M3 178 C59 153 87 221 159 203 C206 193 211 138 260 121 V260 H3 Z" fill="${plateLight}"/>
<path d="M-8 226 Q26 205 49 219 T105 220 T163 223 T219 218 T273 218 M-9 239 Q25 218 49 232 T105 233 T163 235 T219 231 T273 231" fill="none" stroke="${rim}" stroke-width="2" opacity=".27"/>
${decorative}
<ellipse cx="127" cy="205" rx="${75+data.n%10}" ry="16" fill="${ink}" opacity=".7"/>
<g transform="rotate(${rotate} 128 129)">
  <g stroke="${ink}" stroke-width="5.2" stroke-linejoin="round">
    <path d="${leftLeaf}" fill="${leaf}"/><path d="${rightLeaf}" fill="${leafLight}"/><path d="${stemPath}" fill="${stem}"/>
  </g>
  <path d="M78 52 Q98 51 115 59 M144 50 Q162 42 174 36" stroke="${ink}" stroke-width="2.6" fill="none" opacity=".58"/>
  <path d="${body}" fill="${base}" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
  <g clip-path="url(#fruit)">
    <path d="M55 180 C105 ${174-shadowSlope} 135 178 156 157 Q173 ${140+shadowSlope} 181 110 L224 86 241 216 50 235 Z" fill="${shade}"/>
    <path d="M60 116 C84 ${73+shadowSlope} 142 48 170 82 Q143 83 126 89 C90 101 73 132 63 145 Z" fill="${light}" opacity=".86"/>
    <path d="${formDetails[data.shape]}" stroke="${ink}" stroke-width="3" fill="none" opacity=".31" stroke-linecap="round"/>
    ${ornaments}
    <path d="M73 122 q6 -15 20 -25 M100 87 l8 -3" fill="none" stroke="#FFF8E3" stroke-width="4" stroke-linecap="round" opacity=".82"/>
    <path d="M141 195 Q173 185 189 158" fill="none" stroke="${rim}" stroke-width="2.8" opacity=".44" stroke-linecap="round"/>
  </g>
  <path d="${body}" fill="none" stroke="${ink}" stroke-width="5.3" stroke-linejoin="round"/>
</g>
<path d="M35 113 q4 -4 6 -10 q4 8 8 10 q-6 3 -8 9 q-2 -5 -6 -9 M211 132 q4 -4 6 -10 q4 8 8 10 q-6 3 -8 9 q-2 -5 -6 -9" fill="${rim}" opacity=".9"/>
</g>
<rect x="8" y="8" width="240" height="240" rx="38" fill="none" stroke="${rim}" stroke-width="1.3" opacity=".42"/>
</svg>\n`;
}

export async function buildFruitArt(){
  if(source.length!==98 || source.some((d,i)=>d.n!==i+1)) throw Error("Expected fruit entries 1–98.");
  await mkdir(svgDir,{recursive:true});
  const files=new Set(),digests=new Set(),silhouettes=new Set();
  for(const data of source){
    const filename=fruitArtFilename(data),svg=renderFruitArt(data);
    const digest=createHash("sha256").update(svg.replace(/<title>.*?<\/title><desc>.*?<\/desc>/,"")).digest("hex");
    const silhouette=svg.match(/<clipPath id="fruit"><path d="([^"]+)"/)[1];
    if(files.has(filename)||digests.has(digest)||silhouettes.has(silhouette)) throw Error("Duplicate asset: "+filename);
    if(/<image|href\s*=|<script|<foreignObject/.test(svg)) throw Error("SVG contains an unsupported reference.");
    files.add(filename);digests.add(digest);silhouettes.add(silhouette);
    await writeFile(resolve(svgDir,filename),svg);
  }
  const disk=(await readdir(svgDir)).filter(name=>name.endsWith(".svg"));
  if(disk.some(name=>!files.has(name))) throw Error("Unexpected SVG files in fruit art directory");
  return {count:files.size,silhouettes:silhouettes.size,artHashes:digests.size};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) console.log(await buildFruitArt());
