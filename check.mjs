// Browser-console check inside a world: await game.OP.check()
// Creates temporary (non-persisted) documents, renders sheets, evaluates rolls.
export async function checkSystem() {
  const results = [];
  const sheets = { Actor: "systems/opd20/templates/main.hbs" };
  for (const [kind, types] of Object.entries(CONFIG[kind]?.dataModels ?? {})) { /* noop */ }
  for (const kind of ["Actor", "Item"]) {
    const cls = CONFIG[kind].documentClass;
    for (const type of Object.keys(CONFIG[kind].dataModels)) {
      try {
        const document = new cls({ name: "OP D20 Test", type }, { strict: true });
        document.prepareData();
        document.validate();
        const data = document.getRollData();
        const sheet = document.sheet;
        const context = await sheet._prepareContext({});
        const template = kind === "Actor" ? "systems/opd20/templates/main.hbs" : "systems/opd20/templates/header.hbs";
        const html = await foundry.applications.handlebars.renderTemplate(template, context);
        if (!html.includes('name="name"')) throw Error("Name field missing");
        if (kind === "Actor" && type !== "ship") {
          if (data.str?.mod !== -1) throw Error(`STR mod wrong: ${data.str?.mod}`);
          if (data.attr_str !== -1) throw Error("attr_str wrong");
          await new foundry.dice.Roll("1d20 + @initiativeBonus", data).evaluate();
          await new foundry.dice.Roll("1d20 + @skill_weaponAttack", data).evaluate();
        }
        if (kind === "Item" && type === "weapon" && document.system.dmg) {
          await new foundry.dice.Roll(document.system.dmg, data).evaluate();
        }
        results.push({ kind, type, status: "OK" });
      } catch (error) {
        results.push({ kind, type, status: String(error) });
      }
    }
  }
  console.table(results);
  return results;
}