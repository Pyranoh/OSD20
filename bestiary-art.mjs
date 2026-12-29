const animals={
 leviathan:'M18 146q26 3 40-30 20-44 66-32l17-19 8 21 21-9 10 18q29 8 45 39l-29 12-29-12-34 25Q73 192 57 155l-25 16Z',
 eel:'M34 140q-14-48 38-57 37-6 71 33 12 13 27 9t-6-27l28-28q35 13 31 44-5 38-43 41-30 9-64-23-32-37-53-24-11 13 10 18l-12 26Z',
 turtle:'M38 138q10-21 25-28 15-48 62-49 45 1 61 39l20-13 25 17 4 22-25 14-31 1-13 18 2 22-22 8-24-24-35 5-24 19-25-10 5-22Z',
 ray:'m29 91 61 18 31-37 33 35 65-19-26 52-45 16-9 32-32 19 13-38-38-12Z',
 bird:'M31 161q25-32 52-39l-26-52 45 35 23 3 23-39 17-11 19 9 40 14-41 10-12 23q-6 52-53 53l-25 22 5-27-43 13Z',
 squid:'M72 127Q68 77 128 53q55 22 59 75l-12 13 32 41-15 14-25-40-7 32-16 13-9-44-13 44-18-3-7-40-20 35-20-10 20-42Z',
 crab:'M72 131q-36-5-42-32l15-30 31 18-14 15 13 13 20-24 63-2 22 24 15-16-16-12 33-15 12 34-28 28 24 26-9 13-42-22 19 24-19 8-26-25-40 1-28 26-17-10 19-25-35 21-10-15Z',
 snail:'M35 165q9-22 44-29-9-57 46-75 58-5 69 66l12-15 16 1 14 29-19 24-28 10H54Z',
 insect:'M91 125 55 96 53 73l27 2 34 37 7-45 20-15 10 19-4 42 39-41 27-4-7 31-42 33 18 27-23 16-25 28-23-23-24-25Z',
 lizard:'M20 171q37-15 52-43l42-17 24-26 38-8 39 15 16 24-29 18-29 1-13 20 24 15-12 15-37-16-39-6-28 20-15-9 16-21-19 13Z',
 hound:'M31 135 20 103l18 11 8 18 37-16 46 7 28-30 1-30 27 18 12 20 27 16-14 22-35 2-17 28-4 27-17 1-6-31-54 1-21 25-21-6 13-33Z'
};
const props={bells:"M55 108q-3-20 19-28 20 10 14 32l-33 0m17 0 2 9m96-8q-8-20 20-33 18 12 13 32z",horns:"M82 70Q39 61 51 24q8 20 45 23m65 1q36-4 46-26 9 34-29 47",sword:"M188 164l31-94 4-28-19 21-32 93",weights:"M160 112l30 50 19 22-25 9-11-18 17-13m-43-47-6 53-18 15-15-16 18-15 15 16",oar:"M189 177 212 68m1 13-10-13 9-29 10-1 6 11-8 29z",visor:"M78 83l103-3-12 22-84 3Z",lamp:"M184 164l17-88m-16-6 8-21h17l8 24-15 13Z",reeds:"M188 179q15-30 14-104m-28 91 9-94m17 100 19-93",mask:"M82 83l22-13 46 4 24 16-17 42-29 17-32-20Z",hook:"M194 173l17-62q16-10 13-33-4-26-32-14 26 9 14 27l-17 6-14 76",gauntlet:"M158 151l20-20 25-2 14 18-8 22-30 12Z"};
const h=(s)=>Array.from(s).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
export function bestiaryPortrait(e){
 const seed=h(e.id), hue=(seed%250)+30, a="hsl("+hue+",58%,50%)", b="hsl("+hue+",47%,25%)", light="hsl("+hue+",72%,80%)", accent="hsl("+((hue+145)%360)+",72%,67%)";
 const P=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
 const C=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const dark="#10192e", skin=["#e9b698","#a9665a","#d69d7c","#96aabb","#c1766c","#cfbab1"][e.i%6];
 let figure="";
 if(e.kind==="legend"){
  const coat=e.i%2?"M43 213 57 162 89 146 168 146 201 163 217 213Z":"M38 213 58 157 100 143 162 143 196 160 219 213Z";
  const hair=["M73 87 69 64 95 39 143 36 174 51 185 79 168 89 153 65 124 78 100 70Z","M76 90 73 55 101 40 155 32 184 54 175 89 159 64 146 69 121 58 93 86Z","M74 92 70 66 91 43 114 44 131 34 163 40 185 65 174 92 163 65 120 79 92 65Z"][e.i%3];
  figure=P(coat,a)+P("M91 146 131 167l38-19 21 19-31 18-28-10-26 14-33-23Z",accent)+P("M73 94Q75 49 127 48q46-1 55 44l-9 34-17 20-25 9-29-9-19-22Z",skin)+P(hair,b)+P("M92 101h20m35 0h19m-46 29 13 2 10-4","none")+P(props[e.art]??props.sword,light)+C(130,192,6,light);
 } else {
  const shape=animals[e.art]??animals.leviathan;
  figure=P(shape,a);
  const x=({"ray":128,"bird":160,"crab":129,"turtle":213,"squid":132,"insect":134,"eel":198,"snail":214,"lizard":191,"hound":195,"leviathan":193})[e.art]??128;
  const y=({"ray":126,"bird":75,"crab":105,"turtle":108,"squid":109,"insect":121,"eel":92,"snail":133,"lizard":104,"hound":112,"leviathan":119})[e.art]??113;
  figure+=P("M"+(x-22)+" "+(y+12)+"q16 8 29 2","none")+C(x,y,6,light)+C(x+2,y,2,dark);
  if(e.art==="snail"||e.art==="turtle")figure+=P("M87 129q9-38 39-45 41-5 49 30-7 21-28 19-21-4-15-20 7-8 17-2","none");
  else if(e.art==="crab"||e.art==="squid")figure+=P("M91 143q40-23 75-7","none")+C(125,124,3,accent)+C(141,126,3,accent);
  else if(e.i<7){const angles=(e.i%4)+3;for(let i=0;i<angles;i++)figure+=P("M"+(89+i*14)+" "+(99-(i%2)*6)+"l7-15 5 18Z",accent);}
 }
 const stars=Array.from({length:11},(_,i)=>C(20+((seed>>>i)+i*17)%216,15+(seed>>>(i+6))%156,i%3+1,light)).join("");
 return '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="t" x2="0" y2="1"><stop stop-color="'+b+'"/><stop offset="1" stop-color="#10192e"/></linearGradient><pattern id="w" width="36" height="18" patternUnits="userSpaceOnUse"><path d="M-18 18a18 18 0 0 1 36 0m0 0a18 18 0 0 1 36 0M-11 18a11 11 0 0 1 22 0m14 0a11 11 0 0 1 22 0" fill="none" stroke="'+light+'" opacity=".32"/></pattern></defs><rect x="3" y="3" width="250" height="250" rx="33" fill="url(#t)" stroke="'+accent+'" stroke-width="5"/>'+stars+ C(128,115,82,b)+'<circle cx="128" cy="115" r="92" fill="none" stroke="'+light+'" stroke-opacity=".6" stroke-dasharray="3 7"/><path d="M10 180q62-23 118 0t118-5v42q0 26-26 26H36q-26 0-26-26Z" fill="url(#w)"/><g stroke="'+dark+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+figure+'</g><path d="m122 230 6-7 6 7-6 7z" fill="'+accent+'"/></svg>\n';
}
