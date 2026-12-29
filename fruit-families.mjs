// English names for the existing three mechanics. Old aliases remain input-compatible.
export const FRUIT_FAMILIES=Object.freeze(["Wonderweave","Wildblood","Elementwake"]);
export const LEGACY_FAMILY_KEYS=Object.freeze(["Paramecia","Zoan","Logia"]);
const names=new Map([
 ["paramecia",FRUIT_FAMILIES[0]],["alteration",FRUIT_FAMILIES[0]],["wonderweave",FRUIT_FAMILIES[0]],
 ["zoan",FRUIT_FAMILIES[1]],["beastform",FRUIT_FAMILIES[1]],["wildblood",FRUIT_FAMILIES[1]],
 ["logia",FRUIT_FAMILIES[2]],["elementform",FRUIT_FAMILIES[2]],["elementwake",FRUIT_FAMILIES[2]]
]);
export const canonicalFruitFamily=value=>typeof value==="string"?names.get(value.trim().toLowerCase())??null:null;
export function fruitFamilyText(value){
 if(typeof value!=="string")return value;
 return value.replace(/\b(?:Logia|Elementform)\s+Body\b/gi,"Elementwake Body")
 .replace(/(?<![a-z\d-])(?:Paramecia|Zoan|Logia|Beastform|Elementform)(?![a-z\d-])/gi,m=>canonicalFruitFamily(m))
 .replace(/\bAlteration\b(?=\s*(?:[·,)/]|$|\b(?:Body|Fruit|Family|Types?)))/g,FRUIT_FAMILIES[0]);
}
export function normalizeFamilyField(value){return canonicalFruitFamily(value)??value;}
export function normalizeFruitDocument(value){
 if(Array.isArray(value))return value.map(normalizeFruitDocument);
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalizeFruitDocument(v)]));
 if(typeof value!=="string")return value;
 // Internal feat IDs and links are never renamed. Preserve lower-case id slugs.
 if(/^(?:[a-z]+-)+(?:[a-z]+|\d+)$/.test(value)||/^(?:systems\/|Compendium\.)/.test(value))return value;
 return canonicalFruitFamily(value)??powerVegetableText(value);
}

export function powerVegetableText(value){
 if(typeof value!=="string")return value;
 return fruitFamilyText(value)
  .replace(/\b(?:Devil|Power) Fruits?\b/gi,m=>/s$/i.test(m)?"Power Vegetables":"Power Vegetable")
  .replace(/\bFruit[- ]Bound\b/gi,"Crop-Bound")
  .replace(/(?<![a-z\d-])fruits?(?![a-z\d-])/gi,m=>{
   const plural=/s$/i.test(m);return /^[A-Z]/.test(m)?plural?"Vegetables":"Vegetable":plural?"vegetables":"vegetable";
  });
}
