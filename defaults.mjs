const defaults = {
  "Actor": {
    "PC": {
      "age": "",
      "gender": "",
      "island": "",
      "faction": "",
      "biography": "",
      "alignment": "",
      "skinColor": "",
      "eyeColor": "",
      "hairColor": "",
      "name": "",
      "race": "",
      "class": "",
      "career": "",
      "size": "",
      "fruit": "",
      "height": 0,
      "weight": 0,
      "space": 5,
      "reach": 5,
      "fame": 0,
      "speed": {
        "land": 0,
        "water": 0,
        "air": 0
      },
      "attributes": {
        "str": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        },
        "con": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        },
        "dex": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        },
        "int": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        },
        "wis": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        },
        "cha": {
          "value": 8,
          "bonus": {
            "race": 0,
            "other": [
              0
            ]
          },
          "mod": 0
        }
      },
      "resistances": {
        "corrosive": 0,
        "cold": 0,
        "electric": 0,
        "energy": 0,
        "heat": 0,
        "sonic": 0
      },
      "bonuses": {
        "atk": {
          "race": 0,
          "other": [
            0
          ]
        },
        "def": {
          "race": 0,
          "other": [
            0
          ]
        }
      },
      "level": 0,
      "hp": 0,
      "dr": 1,
      "skills": {
        "primary": {
          "watk": {
            "label": "Weapon Attack",
            "rank": 0,
            "category": "",
            "attribute": {
              "primary": "str",
              "secondary": "dex"
            },
            "favored": 0,
            "extra": 0
          },
          "uatk": {
            "label": "Unarmed Attack",
            "rank": 0,
            "attribute": {
              "primary": "str",
              "secondary": "dex"
            },
            "favored": 0,
            "extra": 0
          },
          "ratk": {
            "label": "Ranged Attack",
            "rank": 0,
            "category": "",
            "attribute": {
              "primary": "dex",
              "secondary": "wis"
            },
            "favored": 0,
            "extra": 0
          },
          "def": {
            "label": "Defense",
            "rank": 0,
            "attribute": {
              "primary": "dex",
              "secondary": "int"
            },
            "extra": 0
          },
          "initiative": {
            "label": "Initiative",
            "rank": 0,
            "attribute": {
              "primary": "dex",
              "secondary": "int"
            },
            "favored": 0,
            "extra": 0
          },
          "fsave": {
            "label": "Fortitude Save",
            "rank": 0,
            "attribute": {
              "primary": "con",
              "secondary": ""
            },
            "favored": 0,
            "extra": 0
          },
          "rsave": {
            "label": "Reflex Save",
            "rank": 0,
            "attribute": {
              "primary": "dex",
              "secondary": ""
            },
            "favored": 0,
            "extra": 0
          },
          "wsave": {
            "label": "Will Save",
            "rank": 0,
            "attribute": {
              "primary": "wis",
              "secondary": ""
            },
            "favored": 0,
            "extra": 0
          }
        },
        "secondary": []
      },
      "feats": [],
      "disadvantages": [],
      "items": [],
      "capacity": 1,
      "currency": 0,
      "initiativeBonus": 0,
      "hpMax": 0
    },
    "NPC": {
      "name": "",
      "level": 1,
      "hp": 0,
      "dr": 1,
      "attributes": {
        "str": {
          "value": 8,
          "mod": 0
        },
        "dex": {
          "value": 8,
          "mod": 0
        },
        "con": {
          "value": 8,
          "mod": 0
        },
        "int": {
          "value": 8,
          "mod": 0
        },
        "wis": {
          "value": 8,
          "mod": 0
        },
        "cha": {
          "value": 8,
          "mod": 0
        }
      },
      "dmg": "1d4",
      "abilities": [],
      "skills": [],
      "xp": 0,
      "currency": 0,
      "items": [],
      "capacity": 1,
      "initiativeBonus": 0,
      "hpMax": 0
    },
    "Ship": {
      "hp": 0,
      "dr": 0,
      "speed": 0,
      "crew": "",
      "cargo": "",
      "notes": "",
      "initiativeBonus": 0,
      "hpMax": 0
    }
  },
  "Item": {
    "weapon": {
      "name": "",
      "rulePage": 1,
      "category": "",
      "type": "",
      "description": "",
      "dmg": "1d4",
      "critDmg": "x2",
      "critRng": "20",
      "melee": 5,
      "range": 0,
      "reqStr": 0,
      "price": 0,
      "damage": 5,
      "reload": 0,
      "dial": {},
      "attackAttribute": "str",
      "attackBonus": 0
    },
    "armor": {
      "name": "",
      "rulePage": 1,
      "type": "",
      "defBonus": 0,
      "dexBonus": 0,
      "armPenalty": 0,
      "speedPenalty": 0,
      "resistances": {
        "corrosive": 0,
        "cold": 0,
        "electric": 0,
        "energy": 0,
        "heat": 0,
        "sonic": 0
      }
    },
    "item": {
      "name": "",
      "rulePage": 1,
      "description": ""
    },
    "fruit": {
      "name": "",
      "rulePage": 1,
      "type": "",
      "description": "",
      "feats": []
    },
    "skill": {
      "name": "",
      "rulePage": 1,
      "rank": 0,
      "favored": 0,
      "attribute": {
        "primary": "",
        "secondary": ""
      },
      "extra": 0
    },
    "feat": {
      "name": "",
      "rulePage": 1,
      "type": "",
      "req": [],
      "description": ""
    }
  }
};
// Additive compatibility: keep the deployed flat vitals, skill arrays and item data.
const pc = defaults.Actor.PC;
Object.assign(pc, {
  generated: false, subrace: "", originRace: "", xp: 0,
  hpNonlethal: 0, defenseMode: "", defenseBonus: 0, proficiencies: []
});
for (const attribute of Object.values(pc.attributes)) {
  attribute.base = 8;
  attribute.bonus.size = 0;
}
pc.skills.primary.def.favored = 0;
const npc = defaults.Actor.NPC;
for (const [k,v] of Object.entries(pc)) if (!Object.hasOwn(npc,k)) npc[k] = structuredClone(v);
for (const [k,v] of Object.entries(pc.attributes)) npc.attributes[k] = { ...structuredClone(v), ...npc.attributes[k] };
npc.primarySkills = structuredClone(pc.skills.primary);

Object.assign(defaults.Actor.Ship, {
  shipType:"",size:"",maxCrew:0,crewCount:0,cargoCapacity:0,cannons:0,speedUnit:"",cargoUnit:"",
  materials:{wood:"",metal:"",cloth:""},engine:{installed:0,fuel:"",barrels:0}
});
Object.assign(defaults.Item.weapon, { quantity: 1, weight: 0, equipped: false, damageType: "physical", mountCount: 1 });
Object.assign(defaults.Item.armor, { price: 0, quantity: 1, weight: 0, equipped: false, category: "" });
Object.assign(defaults.Item.item, { price: 0, quantity: 1, weight: 0, equipped: false, category: "" });
Object.assign(defaults.Item.feat, { prerequisites: "", benefit: "", source: "", category: "" });
Object.assign(defaults.Item.skill, { label: "", key: "" });

export default defaults;
