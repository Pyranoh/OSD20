import defaults from "./defaults.mjs";
const F = foundry.data.fields;
const {ActorSheetV2, ItemSheetV2} = foundry.applications.sheets;
const {HandlebarsApplicationMixin} = foundry.applications.api;

function schema(source) {
  return Object.fromEntries(Object.entries(source).map(([key, initial]) => {
    const options = {initial, required:true, nullable:false};
    let field;
    if (Array.isArray(initial)) field = new F.ArrayField(new F.AnyField(), options);
    else if (typeof initial === "number") field = new F.NumberField(options);
    else if (typeof initial === "string") field = new F.StringField({...options, blank:true});
    else field = Object.keys(initial).length ? new F.SchemaField(schema(initial)) : new F.ObjectField(options);
    return [key,field];
  }));
}

export class OPActor extends foundry.documents.Actor {
  prepareDerivedData() {
    super.prepareDerivedData();
    for (const stat of Object.values(this.system.attributes ?? {}))
      stat.mod = Math.floor((stat.value - 10) / 2);
  }
  getRollData() {
    const data = super.getRollData();
    for (const [key,stat] of Object.entries(this.system.attributes ?? {}))
      data[key] = {...stat};
    return data;
  }
}

const names = {
  skinColor:"Hautfarbe",eyeColor:"Augenfarbe",hairColor:"Haarfarbe",size:"Größenklasse",height:"Größe",weight:"Gewicht",
  space:"Platzbedarf",reach:"Reichweite",fame:"Ruhm",land:"Land",water:"Wasser",air:"Luft",items:"Altes Inventar",
  abilities:"Fähigkeiten",feats:"Talente",disadvantages:"Nachteile",capacity:"Kapazität",xp:"Erfahrung",
  primary:"Primär",secondary:"Sekundär",attribute:"Attribut",favored:"Bevorzugt",other:"Sonstige",bonus:"Bonus",
  atk:"Angriff",def:"Verteidigung",corrosive:"Säure",cold:"Kälte",electric:"Elektrizität",energy:"Energie",heat:"Hitze",sonic:"Schall",
  critDmg:"Kritischer Schaden",critRng:"Kritischer Bereich",melee:"Nahkampf",range:"Fernkampf",reqStr:"Benötigte Stärke",
  damage:"Schaden",reload:"Nachladen",dial:"Dial",defBonus:"Verteidigungsbonus",dexBonus:"Geschickbonus",
  armPenalty:"Rüstungsmalus",speedPenalty:"Bewegungsmalus",req:"Voraussetzungen",label:"Bezeichnung",
  str:"Stärke",dex:"Geschick",con:"Konstitution",int:"Intelligenz",wis:"Weisheit",cha:"Charisma",
  level:"Stufe",hp:"Trefferpunkte",dr:"Schadensreduktion",race:"Volk",class:"Klasse",career:"Beruf",
  description:"Beschreibung",biography:"Biografie",fruit:"Teufelsfrucht",age:"Alter",gender:"Geschlecht",
  island:"Insel",faction:"Fraktion",alignment:"Gesinnung",currency:"Geld",speed:"Bewegung",dmg:"Schadenswurf",
  skills:"Fertigkeiten",resistances:"Resistenzen",bonuses:"Boni",attributes:"Attribute",name:"Bisheriger Systemname",
  crew:"Besatzung",cargo:"Ladung",notes:"Notizen",rank:"Rang",category:"Kategorie",type:"Typ",price:"Preis",
  weapon:"Waffe",armor:"Rüstung",item:"Gegenstand",skill:"Fertigkeit",feat:"Talent"
};
const title = key => names[key] ?? key.replace(/([A-Z])/g," $1");
function fields(source, path="system") {
  const first = ["level","hp","dr","dmg","race","class","career","currency"];
  const priority = key => first.includes(key) ? first.indexOf(key) : 99;
  return Object.entries(source).sort(([a],[b])=>priority(a)-priority(b)).flatMap(([key,value]) => {
    const name = path+"."+key;
    if (/^system\.attributes\.\w+\.(mod|value)$/.test(name)) return [];
    const json = Array.isArray(value) || key==="dial";
    if (!json && value && typeof value==="object")
      return [{group:true,label:value.label || title(key),children:fields(value,name)}];
    return [{name,label:title(key),json,value:json ? JSON.stringify(value) : value,
      long:json || ["biography","description","notes","cargo","crew"].includes(key),
      number:typeof value==="number"}];
  });
}
function sheet(Base, actor) {
  return class extends HandlebarsApplicationMixin(Base) {
    static DEFAULT_OPTIONS = {
      classes:["opd20"],position:{width:670,height:720},
      form:{submitOnChange:true,closeOnSubmit:false}
    };
    static PARTS = {body:{template:"systems/opd20/body.hbs",scrollable:[""]}};
    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      const doc = this.document;
      const data = doc.system.toObject(false);
      return {...context,actorSheet:actor,doc,editable:this.isEditable,
        stats:Object.entries(data.attributes ?? {}).map(([key,s])=>({key,label:title(key),...s})),
        fields:fields(data),damage:!!data.dmg,
        inventory:actor ? doc.items.map(i=>({id:i.id,name:i.name,type:title(i.type)})) : [],
        types:Object.keys(defaults.Item).map(key=>({key,label:title(key)}))};
    }
    _processFormData(event, form, formData) {
      for (const el of form.querySelectorAll("[data-json]")) {
        if (Object.hasOwn(formData.object,el.name)) formData.object[el.name]=JSON.parse(el.value);
      }
      return super._processFormData(event,form,formData);
    }
    _onRender(context, options) {
      super._onRender(context,options);
      const doc = this.document;
      for (const el of this.element.querySelectorAll("[data-json]")) {
        el.addEventListener("input",()=>{
          try {
            const v=JSON.parse(el.value);
            if (el.name==="system.dial" ? !v || typeof v!=="object" || Array.isArray(v) : !Array.isArray(v))
              throw Error("Falscher Datentyp");
            el.setCustomValidity("");
          } catch { el.setCustomValidity("Bitte gültiges JSON eingeben."); }
        });
      }
      for (const button of this.element.querySelectorAll("[data-op]")) {
        button.onclick = async () => {
          const {op,key} = button.dataset;
          if (op==="open") return doc.items.get(key)?.sheet.render({force:true});
          if (!this.isEditable) return;
          if (op==="create") {
            const type=this.element.querySelector(".op-type").value;
            const [item]=await doc.createEmbeddedDocuments("Item",[{type,name:title(type)}]);
            return item?.sheet.render({force:true});
          }
          if (op==="delete") return doc.items.get(key)?.deleteDialog();
          const source=actor ? doc : doc.actor;
          const formula=op==="damage" ? doc.system.dmg : "1d20 + @"+key+".mod";
          try {
            const roll=new Roll(formula,source?.getRollData() ?? {});
            await roll.evaluate();
            await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:source ?? undefined}),
              flavor:op==="damage" ? "Schaden" : title(key)});
          } catch (error) { ui.notifications.error(error.message); }
        };
      }
    }
  };
}
Hooks.once("init",()=>{
  CONFIG.Actor.documentClass=OPActor;
  game.OP={OPActor,OPItem:foundry.documents.Item};
  for (const [kind,types] of Object.entries(defaults)) {
    for (const [type,source] of Object.entries(types)) {
      CONFIG[kind].dataModels[type]=class extends foundry.abstract.TypeDataModel {
        static defineSchema() { return schema(source); }
      };
    }
  }
  const registry=foundry.applications.apps.DocumentSheetConfig;
  class OPActorSheet extends sheet(ActorSheetV2,true) {}
  class OPItemSheet extends sheet(ItemSheetV2,false) {}
  registry.registerSheet(foundry.documents.Actor,"opd20",OPActorSheet,{makeDefault:true,label:"OP D20"});
  registry.registerSheet(foundry.documents.Item,"opd20",OPItemSheet,{makeDefault:true,label:"OP D20"});
});
