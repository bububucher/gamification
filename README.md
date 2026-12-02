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
6. Steht man neben jemandem: **A** → ⚔ **Duell**. Per Zufall entweder ein **Quiz** (3 Fragen, 12 Sekunden pro Frage, danach Fun Facts) oder ein **Mini-Game** (30–40 Sekunden: Schläger-Duell, Weltraum-Abwehr, Schlange, Block-Stapler). Beide spielen gleichzeitig mit denselben Startbedingungen und sehen den Punktestand der anderen Person live. Der Anteil Mini-Games ist im Admin-Bereich einstellbar.

## Online stellen (GitHub Pages)

Repository → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, Ordner `/ (root)` → Save.
Nach ca. 1 Minute läuft das Spiel unter `https://bububucher.github.io/Gamification/`.

## Demo-Modus vs. echtes Multiplayer

Ohne weitere Einrichtung läuft das Spiel im **Demo-Modus**: Alle Daten liegen nur im Browser des eigenen Geräts. Zum Testen kann man zwei Tabs öffnen. Das sind dann zwei Spieler:innen, die sich auch duellieren können.

Damit alle Teilnehmenden gemeinsam spielen, braucht es eine Datenbank. Empfohlen ist **Supabase** (kostenlos, Anmeldung mit GitHub, Server in Frankfurt):

1. Auf <https://supabase.com> mit GitHub anmelden, eine Organisation (Plan *Free*) und ein Projekt anlegen (Region *Central EU (Frankfurt)*).
2. Im Projekt **SQL Editor → New query** öffnen, den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen und **Run** klicken.
3. Unter **Project Settings → API Keys** die *Project URL* und den *Publishable key* (bzw. *anon key*) kopieren.
4. In `js/config.js` eintragen:
   ```js
   export const SUPABASE_CONFIG = { url: "https://xxxx.supabase.co", anonKey: "eyJ..." };
   ```
5. Speichern und committen. Danach läuft das Spiel im Multiplayer-Modus, und das gelbe Demo-Banner verschwindet.

> **Hinweis:** Gratis-Projekte werden von Supabase nach rund einer Woche ohne Nutzung pausiert. Die GitHub Action [`supabase-keepalive.yml`](.github/workflows/supabase-keepalive.yml) fragt die Datenbank deshalb alle 3 Tage kurz ab. Schlägt sie fehl, schickt GitHub eine E-Mail. Dann im Supabase-Dashboard auf «Restore project» klicken.
>
> **Sicherheit:** Der *anon key* ist öffentlich (er steht im Code der Webseite). Alle mit dem Link können Spieldaten lesen und schreiben. Das Admin-Passwort schützt die Admin-Oberfläche, aber nicht die Datenbank selbst. Für einen Kurs reicht das in der Regel. Verwende im Spiel Vornamen oder Spitznamen, keine sensiblen Personendaten.

Alternativ funktioniert auch Firebase (`FIREBASE_CONFIG` in `js/config.js`, benötigt ein Google-Konto).

## Neuer Kurs

Im Admin-Bereich: **Spieler:innen → «Kurs abschliessen: alle entfernen»**. Die Posten bleiben erhalten.
Alternativ kann man in `js/config.js` einen neuen `GAME_ID` setzen. Dann startet eine komplett neue Runde.

## Zugangscode & Rechtliches

- Beim Start muss ein **Zugangscode** eingegeben werden (Standard: `Lets7play!`). Ändern oder abschalten (leer lassen) im Admin-Bereich unter **Einstellungen**. Der Code hält Unbefugte fern, ist aber kein echter Schutz der Datenbank.
- [`datenschutz.html`](datenschutz.html) und [`impressum.html`](impressum.html) sind auf der Startseite und im Spiel verlinkt. Bei Änderungen (z. B. neue Dienste) bitte anpassen.
- Die Schrift liegt lokal (`assets/fonts`), das YouTube-Video wird erst nach Klick geladen.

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
| `js/minigames.js` | Die vier Mini-Games für Duelle |
| `js/db.js` | Datenbank-Schicht (Firebase oder lokal) |
| `js/admin.js` | Admin-Bereich |

Die Karte stammt vom Original-Spielplan (team-digitalitaet.my.canva.site/spielplan).
