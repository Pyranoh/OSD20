# One Piece D20 für Foundry VTT 14 – Testversion 0.2.0

Grundlage ist https://github.com/Venyom/old-opd20 (533fb1d), Original von Sylphir- nach BadKarmaGames. Das private Upload-Archiv war für den Vergleich nicht verfügbar. Das Paket enthält den bearbeitbaren Quellcode. Keine automatische Aktualisierung.

## Installation
1. Foundry beenden. Den gesamten Benutzerdatenordner sichern. Einen vorhandenen Ordner opd20 separat aufbewahren.
2. ZIP in Data/systems entpacken. Die Datei muss unter Data/systems/opd20/system.json liegen.
3. Foundry 14 starten und eine neue Welt mit One Piece D20 ohne Zusatzmodule anlegen. Bei Problemen die erste rote Meldung aus der Entwicklerkonsole sichern.

## Spieltest
- PC, NPC und Ship anlegen. Namen und Trefferpunkte ändern, Bogen schließen, Welt neu laden und Werte vergleichen.
- Stärke 8 und Geschick 17 eintragen. Erwartet werden −1 und +3. Die W20-Knöpfe sollen die jeweilige Probe im Chat zeigen.
- Waffe hinzufügen, Schadenswurf auf 2d6+1 setzen und würfeln. Rüstung, Gegenstand, Frucht, Fertigkeit und Talent anlegen, bearbeiten und nach erneutem Öffnen prüfen. Löschen an einem Testgegenstand prüfen.
- Initiative ist wie im Ausgangssystem 1W20. Boni, Fertigkeiten und weitere Regeln werden nicht automatisch verrechnet. Die Schiffswerte sind frei gewählte Basisfelder. Alte Listen bleiben als JSON bearbeitbar, z. B. [0]. Neue Gegenstände werden als eingebettete Foundry-Dokumente gespeichert. Die Namen der alten Fertigkeiten bleiben englisch.

## Bestehende Welten
Keine eigene Weltmigration enthalten. Alte Welten ausschließlich als Kopie mit passenden Foundry-Zwischenversionen aktualisieren. Vor Übernahme alle Daten einschließlich Inventar vergleichen. Zum Zurückwechseln die Sicherung mit der ursprünglichen Foundry-Version verwenden.

## Technische Prüfung
Mit Node.js und lokal installiertem handlebars 4 im Systemordner node test.mjs ausführen. Der Test simuliert die Foundry-Schnittstellen. Er prüft die Feldnamen, das Rendern und zwei Modifikatoren. Speicherung, Chat, Berechtigungen und Systemstart benötigen noch einen Test in Foundry.

## Privater Installationslink
Mit Python 3 und der für dieses Repository angemeldeten GitHub CLI erzeugt `python install-link.py` einen kurz gültigen Link zur Version im Zweig `install`. Das Skript aktualisiert dort das Manifest. Den ausgegebenen Link sofort in Foundry unter Spielsysteme → System installieren → Manifest-URL einfügen. Wer den Link hat, kann das Paket während der Gültigkeit abrufen. Den Link vertraulich behandeln. Für spätere Installationen erneut ausführen. Kein automatischer Updatekanal.
