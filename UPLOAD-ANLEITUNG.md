# GitHub-Upload — Anleitung (einmalig, ca. 2 Minuten)

Dieses Projekt ist im Freecode-Workspace **kein Git-Repository** und hat keinen
GitHub-Zugang. Bitte lade die Dateien selbst in dein bestehendes Repo
**Pyranoh/opd20-v14** hoch (dort läuft die bisherige Version 0.3.x samt
`install`-Zweig mit `opd20.zip`). So geht’s:

## Weg A — über die GitHub-Webseite (ohne Installation)

1. Im Workspace oben rechts auf **Download / ZIP** klicken und das Projekt als ZIP herunterladen.
2. Auf https://github.com/Pyranoh/opd20-v14 wechseln, Zweig **`main`** auswählen.
3. Oben rechts auf **Add file → Upload files** klicken und den entzippten Inhalt
   (alle Dateien aus dem ZIP, **ohne** den äußeren Ordner) per Drag & Drop hineinziehen.
   GitHub fragt bei vorhandenen Dateien: **„Replace …“** bestätigen.
   *Wichtig:* `install-link.py` und die neue Datei `UPLOAD-ANLEITUNG.md` mit hochladen,
   die alte `index.html` (nur Vorschau-Hilfsseite) muss **nicht** ins Repo.
4. Commit-Nachricht: `v1.0.0 — complete rewrite for Foundry V14 (OP_D20 2.0.1)` → **Commit changes**.
5. Hinterher: den `install`-Zweig wie bisher mit `python install-link.py` aktualisieren,
   damit Foundry den frischen Installationslink bekommt.

## Weg B — lokal mit Git (falls du das Repo schon geklont hast)

```bash
# ins geklonte Repo wechseln, alten Stand sichern (z. B. Branch backup-0.3)
git checkout main
# Dateien aus dem Freecode-ZIP hierher kopieren (Inhalt, nicht der Ordner)
git add -A
git commit -m "v1.0.0 — complete rewrite for Foundry V14 (OP_D20 2.0.1)"
git push
```

## Was sich geändert hat (1.0.0)

- Actor-Typen: `PC/NPC/Ship` → `character/npc/ship`; Item-Typen neu sortiert
  (`devilFruit`, `power` statt `fruit`). Alte Welten brauchen einmal
  `await game.OP.migrate()` in der Foundry-Konsole (vorher sichern!).
- ApplicationV2-Sheets mit Tabs, automatische HP/DR/Defense/Resistances,
  30 Secondary Skills, Schiffe mit Klabautermann.
- Alle Begriffe auf den englischen Originalwortlaut des Regelwerks umgestellt.

*Hinweis:* Der Workspace hier hat keine GitHub-Anmeldung und keinen `gh`-Zugang —
deshalb kann Freecode den Upload nicht direkt ausführen. Nach dem Hochladen
kannst du hier im Chat gern Bescheid geben, dann prüfe ich die Dateien erneut.