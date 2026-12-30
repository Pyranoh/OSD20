/** Original cel-shaded nautical artwork. No model or core Foundry dependencies. */
const keyText=s=>String(s??"").normalize("NFKD").toLowerCase().replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const pick=(s,tests,otherwise)=>tests.find(([p])=>p.test(s))?.[1]??otherwise;
const weapons=[
 [/unarmed|gauntlet|knuckle/,"gauntlet"],[/shield/,"shield"],[/crossbow/,"crossbow"],[/longbow|shortbow/,"bow"],
 [/bazooka|cannon gun|gatling/,"launcher"],[/musket|rifle|shotgun/,"rifle"],[/pistol|flintlock|revolver/,"pistol"],
 [/javelin|spear|glaive|halberd|guisarme|ranseur|lance|trident/,"spear"],[/axe|scythe|sickle|kama/,"axe"],
 [/hammer|mace|flail|maul|warhammer|pick/,"hammer"],[/dagger|kukri|starknife|sai|shuriken|dart/,"dagger"],
 [/club|quarterstaff|quaterstaff|sap|sling staff/,"staff"],[/net|bolas|sling|boomerang|blowgun|whip|chain/,"net"]
];
const armor=[
 [/head/,"helmet"],[/gloves|bracers/,"gauntlet"],[/pants/,"greaves"],[/boots/,"boots"],[/tower/,"tower-shield"],
 [/round|buckler|shield/,"shield"],[/scale|chainmail/,"mail"],[/leather/,"leather"]
];
const gear=[
 [/career kit|tool kit|toolkit/,"kit"],[/lantern|lamp|candle|flint/,"lantern"],
 [/lock|manacles/,"lock"],[/rope|chain|grappling/,"rope"],[/spyglass/,"spyglass"],
 [/hammer|pick|shovel|ram portable/,"tools"],[/caltrop|spike/,"spikes"],[/coral/,"coral"]
];
const advanced=[
 [/poisons/,"poison"],[/medicines/,"medicine"],[/ammo/,"ammo"],[/pop greens/,"sprout"],[/trap triggers/,"trap"],
 [/trap payloads/,"spikes"],[/navigation tools/,"compass"],[/dials/,"dial"],[/den den mushi/,"snail"]
];
const feat=[
 [/stance/,"stance"],[/stat bonus/,"crest"],[/skill bonus/,"book"],[/debuff/,"curse"],
 [/buff/,"spark"],[/damage/,"impact"],[/crafting/,"tools"]
];
const bad=[
 [/debt|greed|covet|gamb|vain/,"coins"],[/enemy|rival|revenge|aggress|persecut|wanted|stalk/,"warning"],
 [/nightmare|phobia|fear|panic|anxiety|haunt|curse/,"curse"],[/injur|pain|ill|deaf|blind|asthma|weak immune|maim/,"mend"],
 [/lie|black sheep|secret|reputation|mistaken|brash|rebell|compuls/,"mask"],
 [/amnesia|flashback|delusion|forget|loss|negligent|lack of orientation|absent/,"broken-compass"]
];
const skills=[
 [/weapon attack/,"sword"],[/unarmed strike/,"gauntlet"],[/ranged shot/,"target"],[/defense|fortitude save/,"shield"],
 [/initiative|reflex save|balance|tumble|jump/,"wind"],[/willpower|concentration/,"mind"],
 [/appraise/,"coins"],[/listen|spot|search/,"spyglass"],[/bluff|hide|move silently|disguise|sleight|escape/,"mask"],
 [/cooking/,"pan"],[/climb|use rope/,"rope"],[/diplomacy|gather information|sense motive/,"signal"],[/engin|invent|trap/,"tools"],
 [/heal/,"mend"],[/navigation|sailing/,"compass"],[/perform/,"music"],[/ride/,"horseshoe"],[/intimidat/,"warning"]
];
const implants=[
 [/vision/,"visor"],[/beam|cannon|flamethrower/,"launcher"],[/skin|body slam/,"plate"],[/air|bottle|coup/,"tank"],
 [/legs/,"greaves"],[/propeller/,"propeller"],[/woofer/,"signal"],[/flail/,"gauntlet"]
];
const reference=[
 [/human race/,"human"],[/(?:merfolk|ribbonfin) race/,"merfolk"],[/(?:fishman|tidekin) race/,"fishman"],[/giant race/,"giant"],
 [/(?:sky tribesman|cloudwing) race/,"sky"],[/(?:kuja|serpent isles) race/,"ranger"],[/cyborg race/,"visor"],[/(?:longarm tribesman|spanhand) race/,"longarm"],[/(?:longleg tribesman|causeway strider) race/,"longleg"],
 [/brawler class/,"gauntlet"],[/marksman class/,"target"],[/rogue class/,"mask"],[/specialist class/,"tools"],
 [/swordsman class/,"sword"],[/warrior class/,"shield"],[/bounty hunter career/,"warning"],[/chef career/,"pan"],[/doctor career/,"mend"],
 [/marine career/,"anchor"],[/musician career/,"music"],[/navigator career/,"compass"],[/pirate career/,"sails"],
 [/scientist career/,"medicine"],[/shipwright career/,"shipwright"]
];
const hulls=[
 [/mini submarine/,"mini-sub"],[/submarine/,"submarine"],[/waver/,"waver"],[/small boat/,"boat"],
 [/man o war|galleon|galleone|frigate|carrack/,"galleon"],[/galley/,"galley"],
 [/clipper|brigantine|schooner/,"clipper"],[/sloop|lugger|corsair|caravel/,"sails"]
];
const guns=[[/beam/,"beam"],[/turret/,"turret"],[/flame/,"fire-cannon"],[/water|stink/,"wave-cannon"],[/chain|bar/,"chain-cannon"],[/sniper|repeater/,"long-cannon"]];
const tables=[[/ship/,"table-ship"],[/weapon/,"table-weapon"],[/armor/,"table-armor"],[/equipment/,"table-treasure"],[/fruit|vegetable/,"table-fruit"]];
const colors=[
 ["#103044","#0a192d","#83f3db","#288eaa","#d0fff2","#ffd380"],
 ["#352041","#141528","#ffaf91","#9b436e","#ffe3ca","#ffdb74"],
 ["#192d55","#0b152d","#9bcaef","#5554aa","#ecf4ff","#f6b858"]
];
function digest(s){let x=2166136261;for(const c of s){x^=c.charCodeAt();x=Math.imul(x,16777619);}return x>>>0;}
export function artworkKind(packName,value) {
  const row=Array.isArray(value)?value[1]:value;
  if(!row||typeof row!=="object")return;
  const name=keyText(row.name), group=keyText(row.system?.category??row.system?.type);
  switch(packName){
    case "weapons": return pick(name,weapons,"sword");
    case "armor": return pick(name,armor,"plate");
    case "equipment": return pick(name+" "+group,gear,"pack");
    case "advanced-equipment": return group==="equipment examples"?pick(name,[[/plate|tunic|bracers/,"plate"],[/crossbow/,"crossbow"],[/hammer/,"hammer"],[/barricade/,"tower-shield"]],"kit"):
      group==="navigation tools"&&name.includes("bird")?"bird":pick(group,advanced,"pack");
    case "feats": return pick(group,feat,"scroll");
    case "disadvantages": return pick(name,bad,"fracture");
    case "skills": return pick(name,skills,"book");
    case "implants": return pick(name,implants,"gear");
    case "creation-reference": return pick(name,reference,"human");
    case "ship-weapons": return pick(name,guns,"cannon");
    case "ships": return pick(name,hulls,"sails");
    case "rolltables": return pick(name,tables,"dice");
    default: return undefined;
  }
}
export function catalogArtwork(packName,value) {
  const row=Array.isArray(value)?value[1]:value;
  const kind=artworkKind(packName,row);
  return kind? "systems/ocean-sovereigns-d20/assets/compendium-art/"+kind+"-"+(digest(packName+":"+keyText(row.name))%colors.length)+".svg" : undefined;
}

const P=(d,f="a")=>`<path fill="var(--${f})" d="${d}"/>`;
const L=d=>P(d,"none");
const C=(x,y,r,f="h")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${f})"/>`;
const R=(x,y,w,h,r=2,f="a")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="var(--${f})"/>`;
const rotate=(d,n)=>`<g transform="rotate(${n} 64 64)">${d}</g>`;
const shapes={};
const put=(key,...layers)=>{shapes[key]=layers.join("");};
put("sword",P("M27 89 33 96 53 76 48 71Z","b"),P("M45 68 55 79 94 37 103 21 86 27Z"),P("M49 73 95 28 62 70 55 79Z","h"),P("m39 60 25 25-7 7-25-25z","g"),C(27,96,7,"g"));
put("dagger",P("m27 92 14 12 17-17-12-10z","b"),P("M48 75 58 86 92 51 98 28 77 35Z"),P("M50 77 90 38 62 82 58 86Z","h"),P("m37 69 29 25 6-7-28-25z","g"),C(30,99,5,"g"));
put("axe",P("M33 105 27 99 71 42 79 48Z","b"),P("M54 33Q78 32 91 17L111 39 100 58Q81 55 70 47L48 60 39 49Z"),P("M91 17 111 39 100 58 95 50 103 39Z","h"),C(70,43,5,"g"));
put("hammer",P("m31 103-8-7 47-53 10 8z","b"),P("m51 29 11-13 48 35-12 15z"),P("m62 16 48 35-7 5-48-34z","h"),R(62,41,20,10,3,"g"));
put("staff",rotate(R(57,17,14,94,7,"b")+R(57,26,14,18,3,"g")+R(57,81,14,18,3,"g"),37));
put("spear",rotate(R(60,40,8,68,3,"b")+P("M64 15 79 40 64 57 49 40Z")+P("M64 15V52L49 40Z","h")+R(55,51,18,9,2,"g"),39));
put("gauntlet",P("M38 102 37 79 23 62 29 46 39 49 42 29 54 28 63 35 71 26 82 31 85 43 94 41 103 50 98 64 85 77 84 103Z"),P("M38 102 37 79 51 69 68 73 85 77 84 103Z","b"),P("M30 53 45 63 59 64 61 54 44 45 39 49Z","h"),L("M64 37 65 55M78 40l4 14M47 86h26m-26 8h26"));
put("bow",P("M39 21Q84 22 96 65Q86 97 39 107L52 95Q79 80 82 65Q76 40 51 31Z","b"),L("M39 21 26 65l13 42"),P("M24 64 104 61 104 68 24 68Z","h"),P("m99 54 16 11-16 12z","g"),P("m34 58-17-8 7 15-6 13 16-8z"));
put("crossbow",P("M35 21Q91 32 93 66Q85 95 33 100L43 87Q71 77 75 66Q72 45 42 37Z","b"),L("M35 21 26 65l7 35"),P("m21 56 81 6 1 11-48 5-19 18-10-12 8-11-16-2z"),P("m95 55 15 9-16 13z","h"),R(51,60,18,12,2,"g"));
const gun=(long=0)=>P(`M23 51 42 46 45 37 ${83+long} 36 ${87+long} 44 ${87+long} 57 58 58 47 68 40 88 25 85 29 63 21 61Z`)+P(`M33 47 44 43 ${87+long} 43 ${87+long} 50 34 52Z`,"h")+P("M32 63 48 65 40 88 25 85Z","b")+L("M55 60v9h-10");
put("pistol",gun(0));
put("rifle",gun(15),P("M25 51 15 45 9 59 18 68 32 62Z","g"),P("M67 58 86 58 82 69 63 68Z","b"));
put("launcher",P("M21 57 97 36 109 40 114 54 104 64 34 83 21 77Z","b"),P("M28 52 99 36 107 48 32 67Z"),P("m39 72 9 22-12 5-7-21z","h"),C(23,66,8,"g"),C(105,50,8,"h"));
put("net",P("M21 36 82 21 106 64 62 109 25 83Z"),L("M27 47 83 92M37 32 99 77M55 28 105 64M29 70 84 26M38 88 94 42M51 99 100 57"),C(21,36,4,"g"),C(106,64,5,"g"),C(62,109,4,"g"));
const shield=P("M24 39 64 22 104 39 95 75Q87 98 64 109Q40 96 33 75Z","b")+P("M32 44 64 30 95 44 87 76Q81 92 64 100Q46 91 39 76Z")+P("M64 31 94 44 87 75Q80 91 64 100Z","h")+P("m64 40 16 27-16 24-16-24z","g");
put("shield",shield);
put("tower-shield",P("M33 23 97 26 101 73Q87 100 64 110Q45 101 29 76Z","b"),P("M42 33 88 35 91 72Q79 91 64 100Q51 91 39 73Z"),P("m64 38 19 29-19 24-17-24z","g"));
const bodyplate=P("M41 25 55 33 73 33 88 25 106 42 93 61 86 60 84 101 42 101 40 60 35 64 22 43Z","b")+P("M43 32 64 46 85 32 96 44 84 56 80 94 46 94 44 55 31 44Z")+P("M44 38 64 51 80 40 76 62 65 68 48 59Z","h");
put("plate",bodyplate,L("M47 76h35m-35 9h33"));
put("mail",bodyplate,L("M46 69h36M46 75h36M46 81h36M46 87h36M51 68v24m7-24v24m7-24v24m7-24v24m7-24v24"));
put("leather",bodyplate,P("M45 64 80 65 80 76 45 75Z","b"),R(58,62,15,16,2,"g"));
put("helmet",P("M34 79 32 51Q36 24 65 23Q94 25 95 55L94 78 82 97H47Z","b"),P("M39 51Q49 22 76 30Q96 39 92 58H38Z"),P("M38 60 95 56 89 76 76 90 57 94 54 76Z","h"),L("M40 60 83 59m-31 16 34-4"));
put("greaves",P("M34 24 57 27 63 54 57 97 33 105 26 88 35 55Z","b"),P("M72 24 94 28 96 55 102 92 88 104 68 99 64 55Z"),P("M34 43 58 42 60 53 33 56Zm36 2 25-2 2 13-27-1z","h"));
put("boots",P("M34 30 56 31 58 72 64 91 49 100 25 99 19 91 37 80Z","b"),P("M71 30 92 31 91 76 108 88 103 98 71 101 65 91 72 76Z"),P("M33 50 57 48 57 57 35 59ZM70 49 92 48 91 59 70 60Z","g"));
put("kit",R(25,41,78,59,11,"b"),P("M44 41v-9q0-9 10-9h20q10 0 10 9v9H73v-7H55v7Z","h"),P("M25 56 103 56 103 70 25 70Z"),R(56,58,18,17,3,"g"),L("M36 83h19m18 0h19"));
put("pack",P("M33 90 24 71 31 49 51 39 43 26 82 26 74 40 98 53 106 78 96 96 75 105 52 104Z","b"),P("M31 57 49 47H78L96 59 98 79 83 94 51 96 38 84Z"),P("M45 37 82 35 81 45 47 48Z","g"),L("M52 56 47 72 53 88M78 54 85 64"));
put("lantern",P("M44 40V24q0-10 20-10t20 10v16H73V27H55v13Z","b"),P("m35 42 15-7 32 0 12 9-5 44-12 15H48L37 91Z"),P("m46 50 33 0-5 35H52Z","g"),P("M64 82Q48 73 64 57Q59 70 72 68Q78 79 64 82Z","h"),R(37,87,51,11,3,"b"));
put("lock",P("M41 57V40q0-20 23-20t23 20v17H75V40q0-8-11-8t-11 8v17Z","h"),R(32,51,63,48,9,"b"),P("M35 56 91 55 87 76 36 82Z"),C(64,71,7,"g"),P("m61 70 6 0 3 19H58Z","g"));
put("rope",P("M30 44Q31 26 61 26Q93 26 98 43L97 73Q94 97 56 98Q24 96 23 81Q24 73 35 68Q24 63 30 44Z","b"),L("M31 40Q56 24 89 38M29 49q32-17 63-4M29 58q37-13 65-4M35 68q26-13 59-4M29 79q33-11 64-5M31 87q36-8 57-5"),P("M81 91 112 89 115 98 85 103Z","g"));
put("spyglass",rotate(R(29,49,71,28,8,"b")+R(45,52,48,18,5)+R(28,48,15,30,4,"g")+R(90,45,17,36,5,"g")+P("M46 55h40v5H46Z","h"),-35));
put("tools",rotate(R(58,48,11,57,3,"b")+P("M43 19 58 32 56 40 67 45 75 38 73 26 86 35 83 50 69 59 54 53 44 43Z"),-36),rotate(R(58,42,12,64,4,"g")+R(45,24,37,22,4),40));
put("spikes",P("M20 86 47 51 61 83 85 47 108 91 97 101H30Z","b"),P("m39 79 10-50 13 53-11 12z"),P("m76 82 10-54 15 54-13 14z","h"),L("M30 92 98 92"));
put("coral",P("M55 102V69L41 58 35 35 45 33 51 47 58 51 62 26 71 24 77 33 74 53 85 49 94 33 103 38 95 60 79 73 77 102Z"),P("M59 101 65 62 77 59 73 101Z","b"),C(34,66,7,"h"),C(100,70,6,"h"));
put("poison",P("M54 33H75V45L91 61 96 85 86 101H40L31 84 37 62 54 45Z","b"),P("M37 72 89 64 92 86 84 97H44L37 85Z"),R(50,22,29,14,3,"g"),P("M50 68 66 62 82 70 84 81 74 84 73 91H59L58 84 49 81Z","h"),C(59,76,3,"b"),C(72,76,3,"b"));
put("medicine",P("M52 33H78V50L92 62 94 96 86 104H42L34 96 35 63 52 49Z","b"),P("M42 65 86 69 88 92 82 98H47L41 91Z"),R(48,22,34,13,4,"g"),P("M60 69H70V77H80V86H70V95H60V86H50V77H60Z","h"));
put("ammo",rotate(R(30,43,27,40,4,"b")+P("M56 43q22 0 40 20-20 20-40 20Z","g")+P("M59 47q17 0 29 13H59Z","h")+L("M39 46v34"),-34));
put("sprout",P("M31 88 43 79H84L97 87 90 101H37Z","b"),P("M63 81Q55 61 31 57L25 39Q54 31 65 56L66 59Q71 29 96 24Q104 55 76 70L70 85Z"),L("M42 45 58 59m22-7 12-17"),C(63,91,5,"g"));
put("trap",P("M26 51 65 37 101 56 99 79 66 99 25 80Z","b"),P("M26 51 65 37 101 56 64 72Z"),L("M36 56 66 45l25 13-26 8Z"),P("m60 48 12 4-5 10-13-5z","g"),L("M64 72v27"));
put("compass",C(64,65,41,"b"),C(64,65,33),C(64,65,25,"h"),P("M78 46 71 72 48 85 56 58Z","b"),P("m78 46-7 26-15-14z","g"),C(64,65,4,"h"),C(64,20,6,"g"));
put("broken-compass",shapes.compass,P("m66 36-8 27 13 10-10 19 12-14-6-12 10-21z","g"),L("M78 96 87 107m7-8 9 4"));
put("dial",P("M32 79Q27 59 43 42Q53 24 75 25Q99 28 103 53Q110 72 85 93Q58 109 39 91Z","b"),P("M39 75Q40 47 66 40Q89 32 96 51Q96 75 77 84Q60 93 48 84Z"),P("M60 72q-12-15 6-20 19-4 18 10-2 12-14 10l2-7q6-2 3-5-7-4-10 7z","h"),L("M44 72 34 67m16-13-12-8m26-3-7-12m27 13 2-17m9 26 8-5"));
put("snail",P("M29 91Q45 84 65 84L84 71 90 53 101 48 106 63 102 89Q93 104 58 102H27Z","b"),C(58,60,30),P("M41 58Q42 36 62 40Q82 42 78 61Q76 75 61 75Q53 75 49 67L55 61Q59 70 65 67Q73 61 64 54Q55 50 48 60Z","h"),L("M93 57 88 40M102 57l7-21"),C(88,40,5,"g"),C(109,36,5,"g"));
put("bird",P("M25 78 43 57 45 33 57 23 64 45 78 48 101 72 109 88 83 83 68 102 48 100Z"),P("M60 46 72 49 69 64 57 61Z","g"),P("M29 78 57 72 73 79 82 93 68 102 48 100Z","b"),C(55,44,4,"h"));
const star=P("M65 19 75 45 102 37 88 61 107 81 80 82 66 108 56 85 26 90 40 66 24 44 53 46Z","b")+P("m65 30 7 24 22-4-16 13 13 17-22-5-7 22-5-23-21 7 15-17-12-14 20 4z","a");
put("spark",star,P("M64 45 68 61 83 65 68 70 64 87 60 70 46 65 60 61Z","h"));
put("impact",star,P("M45 77 48 59 58 51 71 50 86 65 80 79 66 88 49 84Z","g"),L("m51 69 14-9 13 9"));
put("stance",P("M58 42 46 49 32 73 43 79 56 61 57 74 40 94 48 102 66 85 82 98 102 88 95 78 83 85 76 72 77 56 95 65 102 54 80 43Z"),C(64,29,11,"h"),P("M22 96 39 90 45 101 36 109Z","b"),L("M19 54q1-19 23-25m56 55 11-13"));
put("crest",shield,P("M64 48 80 64 64 85 48 64Z","g"),P("m64 53 9 10-9 11-9-11z","h"));
put("curse",P("M67 20 53 43 38 39 40 57 25 65 31 90 44 100H84L101 87 97 64 81 58 83 39 73 43Z","b"),P("M42 67 53 61 63 76 73 61 88 67 90 82 78 92H51L40 82Z"),P("M43 69 59 73 53 80 44 77ZM86 69 71 73 77 80 86 77Z","h"),L("m57 87 7-5 7 5"));
put("scroll",P("M37 24H92Q100 29 99 42L88 49V98L75 103H32Q20 95 26 85L37 78Z","b"),P("M42 30H90Q95 37 87 42H79V95H34Q30 91 37 87H44Z","h"),L("M51 47h20m-20 11h20M50 69h20m-20 10h13"),C(79,83,9,"g"));
put("book",P("M27 27 60 34L66 42Q82 28 103 29V93Q84 89 65 102Q50 91 22 91V36Z","b"),P("M29 33Q50 33 63 43V94Q46 85 28 86Z"),P("M66 44Q82 33 97 35V86Q78 86 66 95Z","h"),L("M36 48 53 53M36 58l17 5m-17 5 17 5m21-20 15-5m-15 15 15-5m-15 15 15-5"));
put("coins",C(52,69,28,"b"),C(52,69,20),C(76,53,28,"g"),C(76,53,20,"h"),L("M77 40v26m-7-21h13l1 7-13 3 1 7h12"));
put("warning",P("M56 25Q64 16 73 26L107 86Q114 100 100 103H29Q14 100 22 85Z","b"),P("M62 28 101 94H26Z","g"),P("M62 45 70 45 69 69 61 69Z","b"),C(65,81,6,"b"));
put("mend",rotate(R(17,50,94,28,8)+R(49,52,30,24,7,"h")+L("M29 57v13M36 57v13m53-13v13m7-13v13"),-36),P("M69 51h9v12h12v10H78v12h-9V73H57V63h12Z","g"));
put("mask",P("M27 50 43 38 64 46 83 37 103 48 104 70 88 86 76 83 64 67 52 83 40 86 24 70Z","b"),P("M28 52 40 47 64 48 84 47 100 51 94 62 77 63 65 56 51 63 34 62Z"),P("m33 60 21 3-8 9-9-4zm64 0-22 3 8 9 9-4z","h"));
put("fracture",P("M37 32 63 25 91 37 98 63 82 94 62 101 32 84 26 56Z","b"),P("m35 42 21-8-7 23 14 10-18 17-12-11z"),P("m64 33 22 11 6 18-11 24-19 8 7-24-11-12z","h"),L("m54 60 10 5-12 17m37-41 10-10m-9 65 17 8m-71-9-8 12"));
put("target",C(64,65,41,"b"),C(64,65,33),C(64,65,23,"h"),C(64,65,12,"g"),L("M64 18v22m0 50v20M17 65h22m50 0h22"));
put("wind",P("M23 70Q48 62 69 49Q88 37 85 25Q96 33 93 47Q91 62 65 70Q44 77 23 76Z"),P("M34 88Q60 82 85 67Q105 57 104 43Q114 61 101 73Q83 91 34 94Z","h"),P("M70 101Q101 86 107 78Q114 94 94 104Z","b"));
put("mind",P("M44 97 47 81Q20 70 33 39Q46 20 69 23Q95 25 100 53L107 65 94 70 90 88 74 90 71 104Z","b"),P("M41 49Q47 27 69 30Q84 31 91 50L85 66 64 71 47 66Z"),P("m62 33 7 14 14 2-11 8 3 12-13-7-12 6 3-11-10-9 14-1z","g"));
put("pan",P("M25 47Q26 80 58 91Q78 90 92 69L111 52 103 44 85 53Q77 40 59 40Z","b"),P("M23 48Q24 35 58 35Q83 34 91 50Q89 66 59 68Q30 68 23 48Z"),P("M35 48Q35 40 61 41Q81 42 81 50Q78 59 57 59Q36 58 35 48Z","h"),P("m48 48 11-6 10 4 2 7-19 4z","g"));
put("signal",P("M25 55 57 48 86 32 95 38 97 71 88 77 59 61 26 65Z","b"),P("M56 49 86 35 87 75 60 62Z"),P("M36 64 48 62 59 95 43 97Z","g"),L("M100 48l10-9m-10 23 14 1m-15 8 10 11"));
put("music",P("M45 92V36L88 26V80L78 83V43L54 50V96Z","b"),C(43,92,15),C(78,81,14,"h"),P("M47 36 88 26v14L47 50Z","g"));
put("horseshoe",P("M31 33 45 39Q33 74 47 85Q64 100 82 84Q95 69 83 39L98 32Q117 66 102 89Q88 107 63 108Q42 107 27 87Q13 66 31 33Z","b"),L("m33 53-4 9m2 12 4 7m13 13 9 4m15 0 9-4m14-12 4-7m1-12-4-9"));
put("visor",P("M27 40 43 25H84L103 38 103 79 88 101H40L24 79Z","b"),P("M34 46 45 36H81L95 45 94 69 79 79H46L34 68Z"),P("m38 52 48-5-6 18H48Z","h"),L("M53 88h24m-20 7h15"));
put("tank",rotate(R(42,33,45,65,12,"b")+R(48,39,33,52,9)+R(54,24,22,15,4,"g")+P("M55 58 74 54 73 77 55 80Z","h")+L("M59 66h11"),-30));
put("propeller",P("M64 62Q65 22 87 24Q104 28 91 48L78 63Q107 78 96 94Q84 109 71 88L64 78Q44 107 29 96Q13 86 38 69L52 64Q25 51 31 35Q42 21 57 48Z"),C(65,67,13,"b"),C(65,67,6,"g"));
put("gear",P("M54 23H71L75 36 83 39 96 35 103 48 95 58 96 68 106 75 100 90 86 88 78 94 77 104H58L53 94 45 91 33 95 24 83 32 72 32 61 22 53 29 38 43 41 50 36Z","b"),C(64,64,26),C(64,64,11,"h"));
const face=P("M38 81 42 70Q30 58 37 40Q44 23 63 24Q82 24 90 42Q98 59 85 70L89 81 105 93 103 106H23L22 95Z","b")+P("M41 49Q43 30 64 30Q84 29 86 49L81 65 65 77 47 65Z")+P("M47 53 51 61 65 65 80 60 81 51 69 54 60 54Z","h")+L("M52 48l6 1m11 0 7-1m-16 13h8");
put("human",face,P("M22 95 49 81 65 89 80 81 105 94 103 106H23Z"),L("m50 88 14 8 14-8"));
put("merfolk",P("M62 76Q82 83 106 73Q92 91 76 93Q73 105 53 109L47 92Z"),face,P("M29 60 26 47 46 56 39 68Z","h"),P("M99 62 103 48 83 55 87 68Z","h"));
put("fishman",face,P("M37 48 57 20 81 26 94 48 80 42 67 34 54 42Z","h"),L("M38 59 47 64m-8 0 7 4m42-10-7 5m9 0-7 5"));
put("giant",P("M16 91 37 80 41 44H89L94 78 111 92 112 107H15Z"),face,P("M37 29 50 21 65 27 81 21 96 35 91 48 39 48 31 39Z","g"));
put("sky",P("M44 68Q17 64 15 34Q40 48 52 48L61 70ZM85 69Q110 63 113 34Q92 47 76 49L67 72Z","h"),face,P("m35 51 7-12 16-9 22-1 12 13-27-4z","g"));
put("ranger",face,P("M41 44 52 24 81 30 90 47 79 38 70 45 57 38 47 53Z","g"),rotate(R(97,42,5,50,2,"h"),-14));
put("longarm",face,P("M43 78 30 80 15 103 23 111 43 95 49 85Zm43 0 12 1 16 24-8 8-20-15-6-10Z"),R(55,81,18,26,4,"h"));
put("longleg",P("M54 57 44 105 55 110 64 76 71 110 83 105 75 56Z"),P("M43 51 54 40 76 40 87 51 81 65H48Z","b"),C(64,29,12,"h"),L("M47 95h12m12 0h11"));
put("anchor",C(64,28,11,"h"),C(64,28,5,"b"),P("M59 36H69V85Q91 83 95 66L88 68l11-16 12 14-8 2Q98 99 64 104Q30 98 25 68L16 65l13-14 11 17-8-2Q37 83 59 85Z"),R(43,50,42,9,3,"g"));
const hull=P("M21 74 108 74 99 92 82 100H47L30 91Z","b")+P("M26 78 104 77 97 87H33Z");
const sea=L("M15 102q7-6 14 0t14 0 14 0 14 0 14 0 14 0 14 0");
const masts=L("M63 26v53m-15-8h32");
const mainsail=P("M60 28 46 42 38 70 60 68Z","h")+P("M66 32 84 48 95 67 66 69Z","a");
put("sails",masts,mainsail,hull,sea);
put("clipper",L("M44 39v38m24-58v61m23-42v38"),P("M65 23 42 59 65 58Z","h"),P("M70 25 90 45 71 45Zm-1 24 27 19-28 1Z"),P("M40 43 24 72 43 68Z","g"),hull,sea);
put("galleon",L("M40 31v53m23-61v62m26-48v47"),P("M28 44H52L47 67H32ZM51 34H76L74 57H53ZM51 60H78L73 76H54ZM78 45H102L97 69H80Z","h"),hull,R(44,81,8,7,1,"g"),R(58,81,8,7,1,"g"),R(73,81,8,7,1,"g"),R(88,81,8,7,1,"g"),sea);
put("galley",L("M60 26v53"),P("M55 34 88 64 56 69Z","h"),hull,L("m42 78-14 24m29-23-11 25m27-25-6 24m19-23-4 24"),sea);
put("boat",P("M24 64 101 64 91 89 76 98H50L33 89Z","b"),P("M29 70 96 70 88 83H37Z"),P("m45 77 28-29 8 5-26 31z","h"),sea);
put("waver",P("M22 82 37 64 55 62 66 47 89 47 96 62 104 63 112 76 100 94H46Z","b"),P("M31 79 63 66 102 68 107 76 93 86 49 87Z"),P("m60 63 7-20 23 1 6 19z","h"),L("m66 44-1-12 15 2"),sea);
const sub=R(25,57,79,35,16,"b")+P("M33 62 96 62 101 69 97 75 29 76Z")+P("M51 58V44L61 37H74L83 48 83 58Z","h")+L("M65 38V28h10")+C(56,73,6,"h")+C(72,73,6,"h")+C(89,73,6,"h")+P("m27 70-12-10v29l12-10z","g");
put("submarine",sub,sea);
put("mini-sub",R(32,55,64,36,17,"b"),P("M38 63 52 48 72 49 83 62 78 76H40Z"),C(63,61,13,"h"),P("m30 70-12-12V90l13-11z","g"),sea);
put("shipwright",hull,rotate(R(62,37,8,41,3,"h")+R(49,31,34,11,3,"g"),26),sea);
const cannonBase=P("M30 74 70 65 88 80 82 91H39Z","b")+C(51,87,12)+C(51,87,5,"g");
const cannonTube=P("M30 56 90 38 102 44 104 55 97 63 36 77 25 72 23 65Z","b")+P("M28 58 95 42 100 47 32 66Z","h")+P("m90 39 10-1 8 12-6 11-9 0z","g");
put("cannon",cannonBase,cannonTube);
put("long-cannon",cannonBase,P("m18 59 87-22 7 8v9L25 76l-8-6z","b"),P("m24 59 84-20 2 7-84 20z","h"),R(56,47,10,15,2,"g"));
put("turret",P("M24 81H100L106 93 89 103H40L24 94Z","b"),P("M38 64 46 50H74L88 62 91 81H38Z"),P("m64 58 39-12 5 10-41 14z","h"),P("m63 71 46-8 3 11-46 9z","g"));
put("fire-cannon",cannonBase,cannonTube,P("M95 35 103 20 108 29 118 26 112 39 119 43 109 49 101 45Z","g"));
put("wave-cannon",cannonBase,cannonTube,P("M92 37q14-19 23-16l-6 12 9 9-13 8z","h"));
put("chain-cannon",cannonBase,cannonTube,C(108,28,9,"b"),C(108,28,4,"h"),L("m99 38 9-10"));
put("beam",cannonBase,P("M28 55 90 41 105 46 107 57 93 68 40 77 28 68Z"),P("m57 54 19 8 30-7 16-19-24 5z","h"),P("m92 42 23-9-10 12 13 2-20 10z","g"));
const dice=P("M25 56 47 28H81L105 56 92 91 65 106 38 92Z","b")+P("M47 28 63 51 25 56Z")+P("M81 28 63 51 105 56Z","h")+P("M25 56 63 51 65 106 38 92Z","h")+P("M63 51 105 56 92 91 65 106Z")+L("M25 56 77 78 81 28m-34 0 5 51 40 12");
put("dice",dice,C(59,64,4,"g"));
put("table-ship",dice,`<g transform="translate(52 48) scale(.47)">${shapes.anchor}</g>`);
put("table-weapon",dice,`<g transform="translate(54 47) scale(.49)">${shapes.sword}</g>`);
put("table-armor",dice,`<g transform="translate(54 47) scale(.49)">${shield}</g>`);
put("table-treasure",dice,`<g transform="translate(54 47) scale(.49)">${shapes.coins}</g>`);
put("table-fruit",dice,`<g transform="translate(52 51) scale(.50)">${shapes.sprout}</g>`);

/** Package build helper: each document points to one existing original SVG asset. */
export function renderCatalogSvg(kind,palette) {
  if(!Object.hasOwn(shapes,kind)||!colors[palette]) throw Error("Unknown catalog art: "+kind+"-"+palette);
  const [field,edge,a,b,h,g]=colors[palette];
  const ink={none:"none",a,b,h,g};
  const body=shapes[kind].replace(/var\(--([a-z]+)\)/g,(_,k)=>ink[k]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
<defs><linearGradient id="back" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="${field}"/><stop offset="1" stop-color="${edge}"/></linearGradient></defs>
<rect x="2" y="2" width="124" height="124" rx="19" fill="url(#back)" stroke="${g}" stroke-width="2"/>
<path d="M12 73Q18 20 62 14m40 26q18 48-26 68M12 105l14 11m78-92 14 13" fill="none" stroke="${a}" stroke-opacity=".33" stroke-width="1.5"/>
<path d="m18 32 3-6 3 6-3 6zm89 63 3-6 3 6-3 6zM16 93l4 4-4 4-4-4zm97-56 4 4-4 4-4-4z" fill="${g}" opacity=".72"/>
<g stroke="#0a1120" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>
<path d="M8 21Q8 8 23 8M105 8q15 0 15 13M8 106q0 12 15 13m82 0q15-1 15-13" fill="none" stroke="${h}" stroke-opacity=".52"/>
</svg>\n`;
}
