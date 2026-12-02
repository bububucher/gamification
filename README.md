# SPIELPLAN – Gamification-Welt

Ein Browser-Spiel auf der Original-Karte des Spielplans: Spieler:innen laufen mit runden Spielfiguren über die vier Inseln, lösen Posten, sammeln Coins, steigen im Ranking und fordern sich gegenseitig zu Quiz-Duellen heraus.

- **Spiel:** `index.html`
- **Admin-Bereich:** `admin.html` (Spieler:innen entfernen, Coins anpassen, Posten und Duell-Fragen bearbeiten, Export/Import)

## Spielablauf

1. Name wählen und eine (absichtlich schlichte) graue Spielfigur aussuchen.
2. Mit Pfeiltasten/WASD, dem Steuerkreuz oder durch Antippen der Karte laufen (die Figur findet den Weg über die Brücken).
3. Auf den vier Inseln sind die **Posten** beschriftet wie auf dem Original. Daneben stellen und **A** (Leertaste/Enter) drücken oder die Beschriftung antippen.
4. Posten lösen bringt Coins. Lösungsarten: Multiple Choice, Lösungswort (z. B. vom analogen Posten) oder «Erledigt».
5. Wer auf **allen vier Inseln** mindestens einen Posten gelöst hat, darf in der **Garderobe** (in der Stadt) eine neue Spielfigur wählen.
6. Steht man neben jemandem: **A** → ⚔ **Quiz-Duell** (3 Fragen, 12 Sekunden pro Frage). Wer mehr richtig hat (bei Gleichstand: wer schneller war), gewinnt Coins.

## Online stellen (GitHub Pages)

Repository → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, Ordner `/ (root)` → Save.
Nach ca. 1 Minute läuft das Spiel unter `https://bububucher.github.io/Gamification/`.

## Demo-Modus vs. echtes Multiplayer

Ohne weitere Einrichtung läuft das Spiel im **Demo-Modus**: Alle Daten liegen nur im Browser des eigenen Geräts. Zum Testen kann man zwei Tabs öffnen. Das sind dann zwei Spieler:innen, die sich auch duellieren können.

Damit alle Teilnehmenden gemeinsam spielen, braucht es eine kostenlose **Firebase Realtime Database**:

1. Auf <https://console.firebase.google.com> ein Projekt anlegen (Google Analytics nicht nötig).
2. Links **Build → Realtime Database → Create database**. Als Standort *Belgium (europe-west1)* wählen und mit *locked mode* starten.
3. Im Tab **Rules** Folgendes einfügen und **Publish** klicken:
   ```json
   {
     "rules": {
       "games": { ".read": true, ".write": true }
     }
   }
   ```
4. **Projekteinstellungen (Zahnrad) → Allgemein → Meine Apps → Web-App hinzufügen (`</>`)**. Danach den angezeigten `firebaseConfig`-Block kopieren.
5. In `js/config.js` die Zeile `export const FIREBASE_CONFIG = null;` durch den kopierten Block ersetzen. Wichtig ist, dass `databaseURL` darin vorkommt.
6. Speichern und committen. Danach ist das Spiel im Multiplayer-Modus, und das gelbe Demo-Banner verschwindet.

> **Hinweis zur Sicherheit:** Die Regeln oben erlauben allen mit dem Link, Spieldaten zu lesen und zu schreiben. Das Admin-Passwort schützt die Admin-Oberfläche, aber nicht die Datenbank selbst. Für einen Kurs ist das in der Regel ausreichend. Speichere deshalb keine sensiblen Personendaten im Spiel; Vornamen oder Spitznamen genügen.

## Neuer Kurs

Im Admin-Bereich: **Spieler:innen → «Kurs abschliessen: alle entfernen»**. Die Posten bleiben erhalten.
Alternativ kann man in `js/config.js` einen neuen `GAME_ID` setzen. Dann startet eine komplett neue Runde.

## Admin-Bereich

Beim ersten Aufruf von `admin.html` legst du ein Passwort fest. Danach kannst du:

- Spieler:innen entfernen, Coins vergeben oder abziehen
- Posten anlegen und bearbeiten (Insel, Titel, Text, Links, Lösungsart, Coins) und ihre Position per Klick auf die Karte setzen
- Duell-Fragen bearbeiten
- Titel, Inselnamen, Duell-Coins und die Duell-Pause einstellen
- Inhalte als JSON exportieren und importieren

## Dateien

| Datei | Inhalt |
|---|---|
| `js/config.js` | Firebase-Konfiguration und Spiel-ID |
| `js/content.js` | Beispiel-Posten und -Fragen (Standardwerte) |
| `js/game.js` | Spiellogik, Duelle, Ranking |
| `assets/karte.jpg` | Original-Karte des Spielplans |
| `js/map.js`, `js/mask.js` | Begehbare Bereiche, Posten-Positionen, Wegfindung |
| `js/sprites.js` | Spielfiguren, Farben, Töne |
| `js/db.js` | Datenbank-Schicht (Firebase oder lokal) |
| `js/admin.js` | Admin-Bereich |

Die Karte stammt vom Original-Spielplan (team-digitalitaet.my.canva.site/spielplan).
