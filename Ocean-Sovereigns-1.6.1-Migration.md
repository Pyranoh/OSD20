# Moving a campaign to Ocean Sovereigns D20 1.6.1

If your world already uses `ocean-sovereigns-d20`, skip this guide. Version 1.6.1 changed the system ID. Pack and document IDs stayed the same.

Keep the previous system installed while any worlds still use it.

1. Shut down Foundry and back up the entire world folder.
2. Make a separate working copy outside the live worlds directory. Check it against the backup.
3. Read the previous system ID from the `system` field in the copy’s `world.json`. Run the migration from this repository with a new destination folder and a unique world ID.

   ```sh
   node migrate-identity.mjs "<Foundry app>" world "<previous system id>" "<working copy>" "<new folder>" "<new world id>"
   ```

4. Place the converted folder in Foundry’s worlds directory under the new world ID. Start Foundry and launch the copy.
5. Open a saved actor, check its equipment, follow a journal link, and roll on a compendium table. If anything is missing, keep playing in the original world while you investigate.
