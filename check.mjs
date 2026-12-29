/**
 * Native smoke check in Foundry: await game.OP.check().
 * Checks generated source data when supplied: await game.OP.check({sources:[...]})
 * The default uses transient documents and does not write to the world.
 */
export async function checkSystem({sources=[]} = {}) {
  const results=[];
  const smoke = async (label, fn) => {
    try {
      await fn();
      results.push({Check:label,Result:"OK"});
    } catch (error) {
      results.push({Check:label,Result:String(error)});
    }
  };
  const expected = {
    Actor:["character","npc","ship"],
    Item:["weapon","armor","equipment","devilFruit","feat","disadvantage","skill","power"]
  };
  const renderTemplate=foundry.applications.handlebars.renderTemplate;
  for (const [kind,types] of Object.entries(expected)) {
    for (const type of types) await smoke(kind+" · "+type, async ()=>{
      const cls=CONFIG[kind].documentClass;
      if (!CONFIG[kind].dataModels[type]) throw Error("Registered data model missing");
      const document=new cls({name:"Ocean Sovereigns D20 Test",type},{strict:true});
      document.prepareData();
      document.validate({strict:true});
      const context=await document.sheet._prepareContext({});
      const html=await renderTemplate("systems/ocean-sovereigns-d20/body.hbs",context);
      if (!html.includes('name="name"')) throw Error("Name field missing");
      if (html.includes("data-json")) throw Error("JSON input is visible");
      if (kind==="Actor"){
        const data=document.getRollData();
        await new foundry.dice.Roll("1d20 + @initiativeBonus",data).evaluate();
        if(type!=="ship"){
          if(data.str?.mod!==-1) throw Error("Unexpected default STR modifier");
          await new foundry.dice.Roll("1d20 + @skill_watk",data).evaluate();
        }
      }
      if(kind==="Item" && type==="weapon") await new foundry.dice.Roll(document.system.dmg).evaluate();
    });
  }
  for(const [index,source] of sources.entries()) await smoke("Generated Data "+(index+1),async ()=>{
    const draft=new CONFIG.Actor.documentClass(source,{strict:true});
    draft.prepareData();
    draft.validate({strict:true});
    for(const item of draft.items) item.validate({strict:true});
    const reloaded=new CONFIG.Actor.documentClass(draft.toObject(),{strict:true});
    reloaded.prepareData();
    reloaded.validate({strict:true});
    if(reloaded.type!==draft.type || reloaded.system.hp!==draft.system.hp || reloaded.items.size!==draft.items.size) throw Error("Document round-trip failed");
    const html=await renderTemplate("systems/ocean-sovereigns-d20/body.hbs",await reloaded.sheet._prepareContext({}));
    if(!html.includes("Ocean Sovereigns D20") || html.includes("data-json")) throw Error("Unexpected sheet output");
  });
  console.table(results);
  return results;
}
