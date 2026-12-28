// Run from the browser console inside a world. No persistent documents or chat messages.
export async function checkSystem() {
  const results=[];
  for (const kind of ["Actor","Item"]) {
    const cls=CONFIG[kind].documentClass;
    for (const type of Object.keys(CONFIG[kind].dataModels)) {
      if (!(type in (await import("./defaults.mjs")).default[kind])) continue;
      try {
        const document=new cls({name:"OP D20 Test",type},{strict:true});
        document.prepareData();
        document.validate();
        const data=document.getRollData();
        const sheet=document.sheet;
        const context=await sheet._prepareContext({});
        const html=await foundry.applications.handlebars.renderTemplate("systems/opd20/body.hbs",context);
        if (!html.includes('name="name"')) throw Error("Namensfeld fehlt");
        if (kind==="Actor") {
          if (type!=="Ship" && data.str?.mod!==-1) throw Error("Stärkemodifikator fehlt");
          await new foundry.dice.Roll("1d20 + @initiativeBonus",data).evaluate();
        }
        if (document.system.dmg) await new foundry.dice.Roll(document.system.dmg,data).evaluate();
        results.push({kind,type,status:"OK"});
      } catch(error) {
        results.push({kind,type,status:String(error)});
      }
    }
  }
  console.table(results);
  return results;
}
