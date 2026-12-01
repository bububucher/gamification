# SPIELPLAN – Gamification-Welt

Ein Browser-Spiel im Retro-Stil der NES-Zeit: Spieler:innen laufen über eine Inselwelt, lösen Posten, sammeln Coins, steigen im Ranking und fordern sich gegenseitig zu Quiz-Duellen heraus.

- **Spiel:** `index.html`
- **Admin-Bereich:** `admin.html` (Spieler:innen entfernen, Coins anpassen, Posten und Duell-Fragen bearbeiten, Export/Import)

## Spielablauf

1. Name wählen und einen (absichtlich langweiligen) Klecks-Avatar aussuchen.
2. Mit Pfeiltasten/WASD oder dem Steuerkreuz über die Welt laufen.
3. Auf den vier Inseln (rot, blau, grün, gelb) liegen orange **Posten-Felder**. Draufstellen und **A** (Leertaste/Enter) drücken.
4. Posten lösen bringt Coins. Lösungsarten: Lösungswort (z. B. vom analogen Posten), Multiple Choice oder «Erledigt».
5. Wer auf **allen vier Inseln** mindestens einen Posten gelöst hat, darf in der **Garderobe** (lila Haus im Hafen) einen neuen Avatar wählen.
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
- Posten anlegen und bearbeiten (Insel, Titel, Text, Lösungsart, Coins); maximal 8 pro Insel
- Duell-Fragen bearbeiten
- Titel, Inselnamen, Duell-Coins und die Duell-Pause einstellen
- Inhalte als JSON exportieren und importieren

## Dateien

| Datei | Inhalt |
|---|---|
| `js/config.js` | Firebase-Konfiguration und Spiel-ID |
| `js/content.js` | Beispiel-Posten und -Fragen (Standardwerte) |
| `js/game.js` | Spiellogik, Duelle, Ranking |
| `js/world.js` | Weltkarte und Kachel-Grafik |
| `js/sprites.js` | Avatare, Farben, Soundeffekte |
| `js/db.js` | Datenbank-Schicht (Firebase oder lokal) |
| `js/admin.js` | Admin-Bereich |

Alle Grafiken sind eigene Pixel-Grafiken im NES-Stil.
