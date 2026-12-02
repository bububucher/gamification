// Standard-Inhalte. Werden verwendet, solange im Admin-Bereich
// noch nichts gespeichert wurde. Alles hier ist im Admin-Bereich
// bearbeitbar (Posten, Inseln, Duell-Fragen, Einstellungen).
//
// Posten-Typen:
//   "code"  – Spieler:in gibt ein Lösungswort ein (z. B. analog am Posten erhalten)
//   "quiz"  – Multiple Choice, answer = Index der richtigen Option (0 = erste)
//   "done"  – Einfach "Erledigt" klicken (Vertrauensbasis)

export const CONTENT_VERSION = 7;

const L = (label, url) => ({ label, url });

export const DEFAULT_CONTENT = {
  version: CONTENT_VERSION,
  settings: {
    title: "SPIELPLAN",
    subtitle: "Gamen, Games & Gamification",
    duelCoins: 5,
    duelCooldownMin: 3,
    accessCode: "Lets7play!", // Zugangscode beim Start (leer = kein Code)
    tierEpicPosts: 15,  // Episch-Figuren ab so vielen gelösten Posten
    tierLegendWins: 3,  // Legendär-Figuren ab so vielen gewonnenen Duellen
    miniGameChance: 50, // Prozent der Duelle, die ein Mini-Game statt eines Quiz sind
    // Mini-Games: an/aus und Spielzeit in Sekunden
    miniGames: {
      pong: { enabled: true, duration: 30 },
      invaders: { enabled: true, duration: 30 },
      snake: { enabled: true, duration: 30 },
      blocks: { enabled: true, duration: 40 },
    },
  },
  islands: {
    green:  { name: "Gamen im Unterricht" },
    red:    { name: "Games" },
    yellow: { name: "Plattformen und Infos" },
    blue:   { name: "Zahlen und Fakten" },
  },
  posts: [
    // ---------- Games (rot) ----------
    { id: "gta-vi", island: "red", title: "GTA VI", coins: 7, type: "done",
      text: "Starte GTA VI auf der PlayStation. Erkunde die Spielwelt und probiere verschiedene Handlungsmöglichkeiten aus. Was fasziniert dich an GTA VI? Was könnte Jugendliche besonders an diesem Spiel begeistern? Ein zehnjähriges Kind erzählt dir begeistert, dass es GTA VI spielt. Wie reagierst du als Lehrperson?",
      links: [] },
    { id: "pegi-usk", island: "red", title: "PEGI & USK", coins: 8, type: "quiz", question: "Welche Altersstufen verwendet PEGI?", options: ["3, 7, 12, 16 und 18 Jahre", "0, 6, 12, 16 und 18 Jahre", "6, 10, 14 und 18 Jahre"], answer: 0,
      text: "Hör dir den Espresso-Bericht auf SRF (0:45–5:50).\n\nVergleiche andere Spiele mit verschiedenen Altersempfehlungen (z. B. FC24 auf PEGI oder USK).\n\nInformiere dich auf den beiden Webseiten, welche Kriterien sie zur Beurteilung von Games benutzen. (PEGI / USK)",
      links: [
        L("Espresso-Bericht auf SRF", "https://www.srf.ch/audio/espresso/computerspiel-mit-widerspruechlichen-altersfreigaben?id=9853ac66-b0ca-4a31-a22d-3e4154519f3d"),
        L("FC auf PEGI", "https://pegi.info/search-pegi?q=EA+SPORTS+FC%E2%84%A2+25"),
        L("FC auf USK", "https://usk.de/en/usktitle/55728/"),
        L("PEGI-Kriterien", "https://pegi.info/de/node/19"),
        L("USK-Kriterien", "https://usk.de/die-usk-alterskennzeichen/"),
      ] },
    { id: "game-sammlung", island: "red", title: "Game Sammlung", coins: 7, type: "done",
      text: "An der Legowand im oberen Stock hat es Kacheln zu den beliebtesten Games.\n\nInformiere dich via QR-Code über mindestens zwei dieser Spiele. Vielleicht Spiele, die in deiner Klasse Thema sind?",
      links: [] },
    { id: "bartle-test", island: "red", title: "Bartle Test", coins: 9, type: "quiz", question: "Welcher Spielertyp nach Bartle ist vor allem durch Wettbewerb und das Messen mit anderen motiviert?", options: ["Killer", "Explorer", "Socializer", "Achiever"], answer: 0,
      text: "Lies den Text «Die vier Spielertypen nach Bartle».\n\nMach nun den Bartle Test und finde heraus, welcher Typ du bist.\n\nKannst du deinen Unterricht anpassen, um möglichst alle Spieler:innen-Typen abzuholen?",
      links: [
        L("Die vier Spielertypen nach Bartle", "https://pfeffermind.de/spielertypen-bartle/"),
        L("Bartle Test", "https://lets-play-bartle.headycalf4.chatgpt.site/"),
      ] },
    { id: "game-literatur", island: "red", title: "Literatur", coins: 6, type: "done",
      text: "Im oberen Stock hat es eine Sammlung von Büchern zu Games im Allgemeinen und zu konkreten Games.\n\nGibt es Games, über welche du mehr Informationen möchtest?\n\nFindest du die ersten Games, welche du gespielt hast?\n\nGibt es Informationen zu Games, welche in deiner Klasse gespielt werden?",
      links: [] },

    // ---------- Gamen im Unterricht (grün) ----------
    { id: "class-dojo", island: "green", title: "Class Dojo", coins: 7, type: "done",
      text: "Classroom Dojo ist eine Webseite, um Fähigkeiten spielerisch zu fördern. In einer magischen Welt bauen Kinder gemeinsam Kompetenzen in den MINT-Fächern sowie in Teamarbeit und Kreativität auf. Die Plattform ist bei Lehrpersonen und Schüler:innen gleichermassen beliebt – probier es mal aus!",
      links: [] },
    { id: "beispiele", island: "green", title: "Beispiele", coins: 6, board: true, boardItem: "Beispiel", type: "quiz", question: "Welche der vier Beispiel-Apps ist für den Zyklus 3 gedacht?", options: ["Finance Mission World", "catnclever", "Appolino", "Fallstrick"], answer: 0,
      text: "Gamification – drei Beispiele\n\nErkunde folgende Beispiele von Apps mit Gamification-Elementen:\ncatnclever (Zyklus 1), Finance Mission World (Zyklus 3), Appolino (1.–3. Klasse), Fallstrick (Zyklus 2)",
      links: [
        L("catnclever (Zyklus 1)", "https://www.catnclever.com/de/catnclever-app-features"),
        L("Finance Mission World (Zyklus 3)", "https://financemissionworld.ch/"),
        L("Appolino (1.–3. Klasse)", "https://appolino.ch/#app"),
        L("Fallstrick (Zyklus 2)", "https://zay.ch/mobile/fallstrick-kasustrainer/"),
      ] },
    { id: "gamification", island: "green", title: "Gamification", coins: 6, type: "done", required: true,
      text: "Lass dir Gamification mit diesem Film erklären.\n\nEs liegt weiterführende Literatur auf – vertiefe dich bei Interesse darin.\n\nWelche Elemente eignen sich wo in deinem Unterricht?\n\nWelche Chancen und Risiken bietet Gamification?",
      links: [L("Film: Gamification erklärt", "https://www.youtube-nocookie.com/embed/L21PksX83sc")] },
    { id: "zembi", island: "green", title: "ZEMBI", coins: 8, type: "quiz", question: "Für welche Stufen bietet das ZEMBI Lerneinheiten zu «Gaming – Level Up für die Bildung» an?", options: ["3./4. Klasse, 5./6. Klasse und Zyklus 3", "Nur für den Kindergarten", "Nur für die Sekundarstufe II"], answer: 0,
      text: "Das Zembi hat Lerneinheiten zum Thema «Gaming – Level Up für die Bildung» erstellt.\n\nInformiere dich auf zembiblog.ch zu den Einheiten.\n\nWürde sich die Unterrichtseinheit in deiner Klasse umsetzen lassen?",
      links: [L("zembiblog.ch", "https://zembiblog.ch/gaming/")] },
    { id: "games-unterricht", island: "green", title: "Games im Unterricht", coins: 7, type: "done", board: true, boardItem: "Game",
      text: "Unten auf der Pinnwand findest du eine Sammlung von Games für den Unterricht.\n\nEignen sich einige Spiele für deinen Unterricht?\n\nKennst du weitere Games, welche sich für den Einsatz im Unterricht eignen? Ergänze sie auf der Pinnwand.",
      links: [] },
    { id: "websters", island: "green", title: "Websters", coins: 7, type: "done",
      text: "Die Websters sind eine Schweizer Comicfamilie und Medienkompetenz-Kampagne des BAKOM, die Kindern, Jugendlichen und Eltern spielerisch zeigt, wie man sich sicher und verantwortungsvoll im digitalen Alltag bewegt.\n\nLies die Comics zum Thema Gamen online oder analog – bestelle die Hefte bei Bedarf für deine Klasse.",
      links: [
        L("Websters online", "https://www.websters.swiss/de/"),
        L("Hefte bestellen", "https://www.bundespublikationen.admin.ch/de/alle-Produkte/Eidg-Departement-f%25C3%25BCr-Umwelt%252C-Verkehr%252C-Energie-und-Kommunikation/Bundesamt-f%25C3%25BCr-Kommunikation-BAKOM/c/TN00_0010_80800000?query=:new:allCategories:TN00_0010_80800000:languages:D"),
      ] },

    // ---------- Plattformen und Infos (gelb) ----------
    { id: "pro-juventute", island: "yellow", title: "Pro Juventute", coins: 7, type: "quiz", question: "Was empfiehlt Pro Juventute, damit das Aufhören mit Gamen besser klappt?", options: ["Das Ende vorher ankündigen, z. B. nach dem aktuellen Level", "Das Gerät ohne Vorwarnung ausschalten", "Keine Zeitlimits setzen, damit es keinen Streit gibt"], answer: 0,
      text: "Pro Juventute bietet hilfreiche Tipps zum Thema «Gamen» für Eltern. Diese sind auch sehr informativ für Lehrpersonen. Informiere dich auf der Webseite zu den 12 Tipps zum Thema «Gamen».",
      links: [L("Webseite Pro Juventute", "https://www.projuventute.ch/de/eltern/medien-internet/gamen")] },
    { id: "elternmagazin", island: "yellow", title: "Elternmagazin", coins: 10, type: "done",
      text: "Die Sommerausgabe 2024 des Elternmagazins (Fritz und Fränzi) widmet sich vollständig dem Thema «Gaming». Auch wenn der Artikel schon ein Jahr alt ist, ist er noch immer topaktuell.\n\nFindest du Themen, welche dich interessieren?",
      links: [] },
    { id: "akzent", island: "yellow", title: "Akzent", coins: 9, type: "done",
      text: "Die Informationsbroschüre «Digitale Medien» für Eltern und Erziehende von Akzent Luzern liegt für dich bereit.\n\nInformiere dich darin bezüglich Gamen und Mediennutzung im Allgemeinen.",
      links: [] },
    { id: "medien-kindersicher", island: "yellow", title: "Medien Kindersicher", coins: 8, type: "quiz", question: "Was bietet die Webseite medien-kindersicher.de?", options: ["Schritt-für-Schritt-Anleitungen, um Geräte, Konsolen und Apps kindersicher einzurichten", "Einen Online-Shop für kindersichere Spielkonsolen", "Eine Punkte-Bewertung neuer Games durch Kinder"], answer: 0,
      text: "Informiere dich über die Webseite medien-kindersicher.de.\n\nLass dir erklären, wie du eine Spielkonsole deiner Wahl kindersicher einrichtest.",
      links: [
        L("medien-kindersicher.de", "https://www.medien-kindersicher.de/ueber-das-projekt"),
        L("Spielkonsole deiner Wahl", "https://www.medien-kindersicher.de/startseite"),
      ] },
    { id: "jugend-und-medien", island: "yellow", title: "Jugend und Medien", coins: 10, type: "quiz", question: "Was gilt laut Jugend und Medien für die PEGI-Alterskennzeichnung?", options: ["Sie ist keine pädagogische Empfehlung und sagt nichts über die spielerischen Anforderungen aus", "Sie ist eine verbindliche pädagogische Empfehlung", "Sie legt fest, wie lange Kinder täglich spielen dürfen"], answer: 0,
      text: "Studiere die Broschüre «Medienkompetenz» von Jugend und Medien bezüglich Tipps zum Thema «Gamen».\n\nInformiere dich auch auf der Webseite von Jugend und Medien zum Thema «Games».",
      links: [L("Webseite von Jugend und Medien", "https://jugendundmedien.ch/themen/games")] },
    { id: "zischtig", island: "yellow", title: "Zischtig.ch", coins: 4, type: "done",
      text: "Auf dem Elternblog von Zischtig.ch hat es diverse Artikel zum Gamen oder zu Games im Allgemeinen.\n\nSuche dir 2–3 Einträge, welche dich interessieren, und lies diese.",
      links: [L("Zischtig.ch", "https://zischtig.ch/")] },

    // ---------- Zahlen und Fakten (blau) ----------
    { id: "medienarchiv", island: "blue", title: "Medienarchiv", coins: 6, type: "done",
      text: "Hier findest du ein Medienarchiv zum Gamen im Allgemeinen und zu einzelnen Games.\n\nLies 2–3 Berichte, welche dich interessieren.",
      links: [] },
    { id: "100-karten", island: "blue", title: "Literatur", coins: 8, type: "done",
      text: "Das Buch «100 Karten über Gaming» (im oberen Stock) enthält Fun-Facts über Games und übers Gamen.\n\nSuche Karten, welche dich interessieren, verblüffen …",
      links: [] },
    { id: "jim-kim", island: "blue", title: "Jim/Kim Studie", coins: 8, type: "quiz", question: "Welches Spiel steht sowohl in der KIM-Studie (Kinder) als auch in der JIM-Studie (Jugendliche) an der Spitze der Lieblingsspiele?", options: ["Minecraft", "Fortnite", "Mario Kart"], answer: 0,
      text: "Die KIM- und JIM-Studie erscheint jährlich. Informiere dich bezüglich Gameverhalten:\n\nKIM-Studie mit Kindern von 6–13 Jahren (S. 39–43)\n\nJIM-Studie mit Jugendlichen von 12–19 Jahren (S. 49–54)",
      links: [
        L("KIM-Studie", "https://mpfs.de/app/uploads/2025/06/Charts_KIM-Studie-2024.pdf"),
        L("JIM-Studie", "https://mpfs.de/app/uploads/2026/11/JIM-2026_PDF_barrierearm.pdf"),
      ] },
    { id: "james", island: "blue", title: "James Studie", coins: 9, type: "quiz", question: "Welches Game ist laut JAMES-Studie 2026 bei Jugendlichen in der Schweiz am beliebtesten?", options: ["Brawl Stars", "Grand Theft Auto V", "FIFA / EA Sports FC"], answer: 0,
      text: "Studiere die Ergebnisse der JAMES-Studie 2026 (Seite 58–62).\n\nHöre alternativ dazu den Podcast, welcher die Zahlen zusammenfasst.\n\nDecken sich die Resultate in etwa mit deinen Beobachtungen aus dem Alltag?",
      links: [
        L("JAMES-Studie 2026", "https://www.zhaw.ch/storage/psychologie/forschung/JAMES/JAMES-Studie_2026_DE.pdf"),
        L("Podcast", "https://app.fobizz.com/file_sharing/public_files/44567d37-55b1-4edb-b788-714207ed0840?token=5f4951f75cadef778cff885b6c0be997"),
      ] },
    { id: "eu-kids-online", island: "blue", title: "EU Kids Online", coins: 3, type: "quiz", question: "Welche Altersgruppe wurde für die Studie EU Kids Online Schweiz 2025 befragt?", options: ["9- bis 16-Jährige", "6- bis 13-Jährige", "18- bis 25-Jährige"], answer: 0,
      text: "Die Studie EU Kids Schweiz (2025) bietet einige Daten zum Game-Verhalten von Kindern und Jugendlichen. Informiere dich zum Thema Gamen auf den Seiten: 9–10, 13–14, 21–23, 46–47, 53–54, 62–63, 66–67",
      links: [L("EU Kids Schweiz", "https://zenodo.org/records/17654070")] },
    { id: "mike", island: "blue", title: "MIKE Studie", coins: 4, type: "quiz", question: "Wie viele Primarschulkinder gamen laut MIKE-Studie 2021 mindestens einmal pro Woche?", options: ["Etwa zwei Drittel", "Etwa ein Zehntel", "Praktisch alle (über 95 %)"], answer: 0,
      text: "Lies die Ergebnisse zur MIKE-Studie 2021 zum Gamen (Seiten 47–49).\n\nStudiere die Medienmitteilung zur MIKE-Studie.\n\nDenkst du, hat sich der Konsum seit 2021 zu heute verändert? Inwiefern?",
      links: [
        L("MIKE-Studie 2021", "https://www.zhaw.ch/storage/psychologie/upload/forschung/medienpsychologie/mike/Bericht_MIKE-Studie_2021.pdf"),
        L("Medienmitteilung", "https://www.newsd.admin.ch/newsd/message/attachments/51497.pdf"),
      ] },
  ],
  duelQuestions: [
    {"q": "Welches Spiel gilt als eines der ersten kommerziell erfolgreichen Videospiele (1972)?", "options": ["Pong", "Pac-Man", "Tetris"], "answer": 0, "fact": "Pong erschien 1972 als Spielautomat von Atari – zwei Striche und ein Punkt reichten für einen Welterfolg."},
    {"q": "In welchem Land wurde Tetris erfunden?", "options": ["In der Sowjetunion", "In Japan", "In den USA"], "answer": 0, "fact": "Alexei Paschitnow programmierte Tetris 1984 in Moskau – ursprünglich auf einem Computer ohne Grafik, mit Buchstaben als Blöcken."},
    {"q": "Aus wie vielen Quadraten besteht jeder Stein in Tetris?", "options": ["4", "3", "5"], "answer": 0, "fact": "«Tetra» ist griechisch für vier: Alle 7 Tetris-Steine bestehen aus genau 4 Quadraten."},
    {"q": "Womit verdiente Nintendo nach der Gründung 1889 sein Geld?", "options": ["Mit Spielkarten", "Mit Fernsehern", "Mit Velos"], "answer": 0, "fact": "Nintendo begann 1889 in Kyoto mit handbemalten Hanafuda-Spielkarten – Videospiele kamen fast 90 Jahre später."},
    {"q": "Wie hiess Mario bei seinem ersten Auftritt in «Donkey Kong» (1981)?", "options": ["Jumpman", "Plumberman", "Luigi"], "answer": 0, "fact": "In Donkey Kong hiess Mario noch «Jumpman». Seinen Namen bekam er später – angeblich nach dem Vermieter des Nintendo-Büros in den USA."},
    {"q": "Welchen Beruf hatte Mario ursprünglich?", "options": ["Zimmermann", "Koch", "Polizist"], "answer": 0, "fact": "Mario war zuerst Zimmermann. Zum Klempner wurde er erst in «Mario Bros.» (1983), das in der Kanalisation spielt."},
    {"q": "Warum hat Mario einen Schnurrbart?", "options": ["Mit wenigen Pixeln war ein Mund schwer darzustellen", "Weil sein Erfinder einen trug", "Als Hommage an einen Schauspieler"], "answer": 0, "fact": "Mit nur wenigen Pixeln liess sich kein Mund zeichnen – der Schnurrbart löste das Problem. Aus demselben Grund trägt Mario eine Mütze statt Haaren."},
    {"q": "Wovon soll die Form von Pac-Man inspiriert sein?", "options": ["Von einer Pizza, der ein Stück fehlt", "Von einem Fussball", "Von einer Uhr"], "answer": 0, "fact": "Erfinder Toru Iwatani soll die Idee beim Anblick einer Pizza mit einem fehlenden Stück gehabt haben."},
    {"q": "Wie heissen die vier Geister in Pac-Man?", "options": ["Blinky, Pinky, Inky und Clyde", "Boo, Moo, Zoo und Lou", "Red, Blue, Pink und Orange"], "answer": 0, "fact": "Jeder Geist hat eine eigene Strategie: Blinky jagt direkt, Pinky versucht, Pac-Man den Weg abzuschneiden."},
    {"q": "Wie hiess Pac-Man in Japan ursprünglich?", "options": ["Puck-Man", "Pizza-Man", "Pac-Pac"], "answer": 0, "fact": "In Japan hiess das Spiel «Puck-Man». Für die USA wurde der Name geändert, weil man befürchtete, dass Leute das P auf den Automaten übermalen."},
    {"q": "Welches Spiel hat sich (Stand 2023) über 300 Millionen Mal verkauft?", "options": ["Minecraft", "Pokémon Gelb", "Super Mario Bros."], "answer": 0, "fact": "Minecraft ist das meistverkaufte einzelne Videospiel – 2023 meldete Mojang über 300 Millionen verkaufte Exemplare."},
    {"q": "Aus welchem Land stammt Minecraft?", "options": ["Schweden", "Kanada", "Finnland"], "answer": 0, "fact": "Markus «Notch» Persson entwickelte Minecraft in Schweden. 2014 kaufte Microsoft das Studio Mojang für 2,5 Milliarden US-Dollar."},
    {"q": "Was passiert in Minecraft, wenn man einem Creeper zu nahe kommt?", "options": ["Er explodiert", "Er wird dein Haustier", "Er schenkt dir Diamanten"], "answer": 0, "fact": "Der Creeper entstand aus einem Programmierfehler: Eigentlich sollte ein Schwein modelliert werden, doch Höhe und Länge wurden vertauscht."},
    {"q": "Wofür steht der Name «Pokémon»?", "options": ["Pocket Monsters", "Power Monsters", "Poke Mountains"], "answer": 0, "fact": "Pokémon ist die Abkürzung für «Pocket Monsters» – Taschenmonster. Die ersten Editionen erschienen 1996 in Japan für den Game Boy."},
    {"q": "Welches Spiel löste 2016 einen Boom aus, bei dem Menschen draussen Monster fingen?", "options": ["Pokémon GO", "Minecraft Earth", "Angry Birds"], "answer": 0, "fact": "Pokémon GO nutzt GPS und die Handykamera. Im Sommer 2016 waren plötzlich überall Menschen auf Monsterjagd unterwegs."},
    {"q": "Nach wem ist Prinzessin Zelda benannt?", "options": ["Nach Zelda Fitzgerald, Ehefrau eines Schriftstellers", "Nach der Tochter des Erfinders", "Nach einer Märchenfigur"], "answer": 0, "fact": "Shigeru Miyamoto benannte Zelda nach Zelda Fitzgerald, der Frau des US-Schriftstellers F. Scott Fitzgerald."},
    {"q": "Was ist der berühmte «Konami-Code»?", "options": ["Eine geheime Tastenfolge: ↑↑↓↓←→←→ B A", "Ein Passwort für Online-Spiele", "Eine Altersfreigabe"], "answer": 0, "fact": "Der Konami-Code gab in vielen Spielen Extraleben oder Geheimnisse frei – und funktioniert bis heute als Gag auf manchen Webseiten."},
    {"q": "In welchem Spiel versteckte ein Entwickler 1980 eines der ersten bekannten «Easter Eggs»?", "options": ["Adventure (Atari 2600)", "Pong", "Space Invaders"], "answer": 0, "fact": "Warren Robinett versteckte seinen Namen in einem geheimen Raum von «Adventure», weil Atari die Namen der Entwickler nicht nennen wollte."},
    {"q": "Wie hiess die erste Heim-Spielkonsole (1972)?", "options": ["Magnavox Odyssey", "Atari 2600", "Nintendo Entertainment System"], "answer": 0, "fact": "Die Magnavox Odyssey hatte keinen Ton und keine Farbe – für Farbe legte man Folien auf den Fernseher."},
    {"q": "Welche Firma steckt hinter der PlayStation?", "options": ["Sony", "Nintendo", "Microsoft"], "answer": 0, "fact": "Die erste PlayStation erschien 1994 in Japan. Ursprünglich wollten Sony und Nintendo sie gemeinsam entwickeln."},
    {"q": "Mit welcher Konsole stieg Microsoft 2001 ins Konsolengeschäft ein?", "options": ["Xbox", "Kinect", "Surface"], "answer": 0, "fact": "Die erste Xbox erschien 2001 – zusammen mit dem Spiel «Halo», das die Konsole bekannt machte."},
    {"q": "Mit welcher Konsole wurde 2006 die Bewegungssteuerung massentauglich?", "options": ["Nintendo Wii", "PlayStation 3", "Game Boy Advance"], "answer": 0, "fact": "Bei der Wii bewegte man die Fernbedienung wie einen Tennisschläger – plötzlich spielten auch Grosseltern Videospiele."},
    {"q": "Wann erschien die Nintendo Switch?", "options": ["2017", "2009", "2022"], "answer": 0, "fact": "Die Switch ist Heim- und Handkonsole zugleich: Man kann sie an den Fernseher anschliessen oder unterwegs spielen."},
    {"q": "Welches Spiel lag dem Game Boy (1989) in Europa und den USA bei?", "options": ["Tetris", "Super Mario Land", "Pokémon"], "answer": 0, "fact": "Weil Tetris mitgeliefert wurde, spielten plötzlich auch Erwachsene Game Boy – ein Grund für den Riesenerfolg."},
    {"q": "Welches Spiel war ab 1997 auf vielen Nokia-Handys vorinstalliert?", "options": ["Snake", "Tetris", "Pac-Man"], "answer": 0, "fact": "Snake auf dem Nokia-Handy war für viele das erste Handyspiel überhaupt – lange bevor es Apps gab."},
    {"q": "In welchem Jahr erschien «Space Invaders»?", "options": ["1978", "1985", "1991"], "answer": 0, "fact": "In Space Invaders werden die Aliens schneller, je weniger übrig sind – ursprünglich, weil der Computer dann weniger zeichnen musste."},
    {"q": "Welche Farbe hat Sega-Maskottchen Sonic?", "options": ["Blau", "Rot", "Grün"], "answer": 0, "fact": "Sonic erschien 1991 und war blau wie das Sega-Logo. Er sollte schneller und frecher wirken als Mario."},
    {"q": "In welchem Land sitzt Rockstar North, das Studio hinter GTA?", "options": ["In Schottland", "In Kalifornien", "In Kanada"], "answer": 0, "fact": "GTA wird in Edinburgh entwickelt. Das Studio hiess früher DMA Design und stammt aus Dundee."},
    {"q": "In welchem Jahr startete der Battle-Royale-Modus von Fortnite?", "options": ["2017", "2012", "2021"], "answer": 0, "fact": "Fortnite Battle Royale ist kostenlos – Geld verdient Epic Games mit Skins, Emotes und dem Battle Pass."},
    {"q": "Wie heisst die Streaming-Plattform für Games, die 2011 startete und heute zu Amazon gehört?", "options": ["Twitch", "Discord", "Steam"], "answer": 0, "fact": "Auf Twitch schauen Millionen Menschen anderen live beim Gamen zu – Amazon kaufte die Plattform 2014."},
    {"q": "Wie heisst die Spiele-Plattform von Valve für PC-Spiele (seit 2003)?", "options": ["Steam", "Origin", "Battle.net"], "answer": 0, "fact": "Steam begann als Update-Programm für das Spiel «Counter-Strike» und wurde zum grössten PC-Spieleladen."},
    {"q": "Welche ursprünglich Schweizer Firma ist bekannt für Gaming-Mäuse und Tastaturen?", "options": ["Logitech", "Swatch", "Victorinox"], "answer": 0, "fact": "Logitech wurde 1981 in Apples im Kanton Waadt gegründet und gehört heute zu den grössten Herstellern von Computerzubehör."},
    {"q": "Wofür steht «NPC» in Games?", "options": ["Non-Player Character – eine Figur, die nicht von Menschen gesteuert wird", "New Player Challenge", "Next Point Counter"], "answer": 0, "fact": "NPCs sind computergesteuerte Figuren wie Händler:innen oder Dorfbewohner:innen. Als Schimpfwort meint man damit jemanden, der nur vorgefertigte Sätze sagt."},
    {"q": "Was bedeutet «GG» im Spiel-Chat?", "options": ["Good Game – gut gespielt", "Go Go – schnell!", "Game Gone – Spiel verloren"], "answer": 0, "fact": "Ein «GG» am Ende eines Spiels gilt als Zeichen von Fairness – auch wenn man verloren hat."},
    {"q": "Was ist ein «Speedrun»?", "options": ["Ein Spiel so schnell wie möglich durchspielen", "Ein Rennspiel", "Ein Spiel ohne Pause"], "answer": 0, "fact": "Speedrunner:innen nutzen Abkürzungen und Programmfehler. Bei Events wie «Games Done Quick» werden so Millionen für Hilfsorganisationen gesammelt."},
    {"q": "Was bedeutet «Respawn»?", "options": ["Nach dem Ausscheiden wieder im Spiel erscheinen", "Ein Spiel neu installieren", "Den Spielstand löschen"], "answer": 0, "fact": "Respawn-Punkte entscheiden oft über Sieg oder Niederlage – in vielen Spielen kann man sie strategisch sichern."},
    {"q": "Welches Spiel lässt dich eine Insel gestalten und war 2020 während des Lockdowns besonders beliebt?", "options": ["Animal Crossing: New Horizons", "Fall Guys", "Rocket League"], "answer": 0, "fact": "In Animal Crossing feierten Menschen im Lockdown sogar Geburtstage und Hochzeiten auf ihren virtuellen Inseln."},
    {"q": "Wer ist der «Impostor» in «Among Us»?", "options": ["Eine Spielfigur, die heimlich sabotiert", "Der Kapitän des Raumschiffs", "Ein Computer-Gegner"], "answer": 0, "fact": "Among Us erschien schon 2018, wurde aber erst 2020 durch Streams weltweit bekannt."},
    {"q": "Wie hoch ist die höchstmögliche Punktzahl in Pac-Man?", "options": ["3'333'360 Punkte", "999'999 Punkte", "1'000'000 Punkte"], "answer": 0, "fact": "Ab Level 256 wird der Bildschirm wegen eines Programmierfehlers zur Hälfte unlesbar – deshalb gibt es eine maximale Punktzahl."},
    {"q": "Wer ist grösser: Mario oder sein Bruder Luigi?", "options": ["Luigi", "Mario", "Beide sind gleich gross"], "answer": 0, "fact": "Luigi entstand zuerst als andersfarbige Kopie von Mario für den Zwei-Spieler-Modus. Erst später wurde er grösser und schlanker."},
    { q: "Wofür steht PEGI?", options: ["Pan European Game Information", "Player Experience Game Index", "Public Education Gaming Initiative"], answer: 0 },
    { q: "Was bedeutet eine USK- oder PEGI-Angabe in erster Linie?", options: ["Eine Altersempfehlung", "Eine Qualitätsnote", "Den Schwierigkeitsgrad"], answer: 0 },
    { q: "Welche Studie untersucht den Medienumgang von Jugendlichen in der Schweiz?", options: ["JAMES-Studie", "PISA-Studie", "Bartle-Studie"], answer: 0 },
    { q: "Welche Altersgruppe untersucht die MIKE-Studie?", options: ["Kinder im Primarschulalter", "Erwachsene über 65", "Studierende"], answer: 0 },
    { q: "Wie viele Spielertypen beschreibt Bartle?", options: ["4", "3", "6"], answer: 0 },
    { q: "Was bedeutet Gamification?", options: ["Spielelemente in spielfremden Kontexten", "Computerspiele programmieren", "Nur Brettspiele spielen"], answer: 0 },
    { q: "Was ist ein Leaderboard?", options: ["Eine Rangliste", "Ein Level-Editor", "Eine Spielfigur"], answer: 0 },
    { q: "Was ist extrinsische Motivation?", options: ["Antrieb durch äussere Belohnung", "Freude an der Sache selbst", "Müdigkeit"], answer: 0 },
    { q: "Was beschreibt «Serious Games»?", options: ["Spiele mit Lern- oder Ernstzweck", "Spiele ohne Regeln", "Sehr schwierige Spiele"], answer: 0 },
    { q: "Was ist ein typisches Ziel einer Quest?", options: ["Eine klare Aufgabe erfüllen", "Das Spiel beenden ohne zu spielen", "Punkte verlieren"], answer: 0 },
    { q: "Welcher Bartle-Typ will die Welt entdecken?", options: ["Explorer", "Killer", "Achiever"], answer: 0 },
    { q: "Was kann ein Risiko von Leaderboards sein?", options: ["Hintere Plätze demotivieren", "Sie sind zu bunt", "Sie sind immer gerecht"], answer: 0 },
    { q: "Was ist ein Avatar?", options: ["Eine Spielfigur, die dich darstellt", "Ein Highscore", "Ein Level"], answer: 0 },
    { q: "Was heisst «Onboarding» im Game-Design?", options: ["Einstieg und Einführung ins Spiel", "Das Spielende", "Ein Boss-Kampf"], answer: 0 },
    { q: "Wozu dienen Level?", options: ["Fortschritt in Stufen zeigen", "Spieler:innen ausschliessen", "Punkte löschen"], answer: 0 },
    { q: "Was fördert der Flow-Zustand?", options: ["Vertiefte Konzentration", "Langeweile", "Angst"], answer: 0 },
    { q: "Was ist ein «Easter Egg»?", options: ["Ein verstecktes Extra", "Ein Pflicht-Level", "Ein Fehler im Spiel"], answer: 0 },
    { q: "Was ist kooperatives Spielen?", options: ["Gemeinsam auf ein Ziel hinarbeiten", "Alleine gegen alle", "Gar nicht spielen"], answer: 0 },
    { q: "Was ist «Progress Bar»?", options: ["Eine Fortschrittsanzeige", "Ein Spielverbot", "Eine Bar im Spiel"], answer: 0 },
    { q: "Was beschreibt der «Overjustification-Effekt»?", options: ["Belohnungen können innere Motivation verdrängen", "Mehr Punkte = immer mehr Motivation", "Spiele machen müde"], answer: 0 },
  ],
};

export const FUN_FACT_QUESTIONS = [{"q": "Welches Spiel gilt als eines der ersten kommerziell erfolgreichen Videospiele (1972)?", "options": ["Pong", "Pac-Man", "Tetris"], "answer": 0, "fact": "Pong erschien 1972 als Spielautomat von Atari – zwei Striche und ein Punkt reichten für einen Welterfolg."}, {"q": "In welchem Land wurde Tetris erfunden?", "options": ["In der Sowjetunion", "In Japan", "In den USA"], "answer": 0, "fact": "Alexei Paschitnow programmierte Tetris 1984 in Moskau – ursprünglich auf einem Computer ohne Grafik, mit Buchstaben als Blöcken."}, {"q": "Aus wie vielen Quadraten besteht jeder Stein in Tetris?", "options": ["4", "3", "5"], "answer": 0, "fact": "«Tetra» ist griechisch für vier: Alle 7 Tetris-Steine bestehen aus genau 4 Quadraten."}, {"q": "Womit verdiente Nintendo nach der Gründung 1889 sein Geld?", "options": ["Mit Spielkarten", "Mit Fernsehern", "Mit Velos"], "answer": 0, "fact": "Nintendo begann 1889 in Kyoto mit handbemalten Hanafuda-Spielkarten – Videospiele kamen fast 90 Jahre später."}, {"q": "Wie hiess Mario bei seinem ersten Auftritt in «Donkey Kong» (1981)?", "options": ["Jumpman", "Plumberman", "Luigi"], "answer": 0, "fact": "In Donkey Kong hiess Mario noch «Jumpman». Seinen Namen bekam er später – angeblich nach dem Vermieter des Nintendo-Büros in den USA."}, {"q": "Welchen Beruf hatte Mario ursprünglich?", "options": ["Zimmermann", "Koch", "Polizist"], "answer": 0, "fact": "Mario war zuerst Zimmermann. Zum Klempner wurde er erst in «Mario Bros.» (1983), das in der Kanalisation spielt."}, {"q": "Warum hat Mario einen Schnurrbart?", "options": ["Mit wenigen Pixeln war ein Mund schwer darzustellen", "Weil sein Erfinder einen trug", "Als Hommage an einen Schauspieler"], "answer": 0, "fact": "Mit nur wenigen Pixeln liess sich kein Mund zeichnen – der Schnurrbart löste das Problem. Aus demselben Grund trägt Mario eine Mütze statt Haaren."}, {"q": "Wovon soll die Form von Pac-Man inspiriert sein?", "options": ["Von einer Pizza, der ein Stück fehlt", "Von einem Fussball", "Von einer Uhr"], "answer": 0, "fact": "Erfinder Toru Iwatani soll die Idee beim Anblick einer Pizza mit einem fehlenden Stück gehabt haben."}, {"q": "Wie heissen die vier Geister in Pac-Man?", "options": ["Blinky, Pinky, Inky und Clyde", "Boo, Moo, Zoo und Lou", "Red, Blue, Pink und Orange"], "answer": 0, "fact": "Jeder Geist hat eine eigene Strategie: Blinky jagt direkt, Pinky versucht, Pac-Man den Weg abzuschneiden."}, {"q": "Wie hiess Pac-Man in Japan ursprünglich?", "options": ["Puck-Man", "Pizza-Man", "Pac-Pac"], "answer": 0, "fact": "In Japan hiess das Spiel «Puck-Man». Für die USA wurde der Name geändert, weil man befürchtete, dass Leute das P auf den Automaten übermalen."}, {"q": "Welches Spiel hat sich (Stand 2023) über 300 Millionen Mal verkauft?", "options": ["Minecraft", "Pokémon Gelb", "Super Mario Bros."], "answer": 0, "fact": "Minecraft ist das meistverkaufte einzelne Videospiel – 2023 meldete Mojang über 300 Millionen verkaufte Exemplare."}, {"q": "Aus welchem Land stammt Minecraft?", "options": ["Schweden", "Kanada", "Finnland"], "answer": 0, "fact": "Markus «Notch» Persson entwickelte Minecraft in Schweden. 2014 kaufte Microsoft das Studio Mojang für 2,5 Milliarden US-Dollar."}, {"q": "Was passiert in Minecraft, wenn man einem Creeper zu nahe kommt?", "options": ["Er explodiert", "Er wird dein Haustier", "Er schenkt dir Diamanten"], "answer": 0, "fact": "Der Creeper entstand aus einem Programmierfehler: Eigentlich sollte ein Schwein modelliert werden, doch Höhe und Länge wurden vertauscht."}, {"q": "Wofür steht der Name «Pokémon»?", "options": ["Pocket Monsters", "Power Monsters", "Poke Mountains"], "answer": 0, "fact": "Pokémon ist die Abkürzung für «Pocket Monsters» – Taschenmonster. Die ersten Editionen erschienen 1996 in Japan für den Game Boy."}, {"q": "Welches Spiel löste 2016 einen Boom aus, bei dem Menschen draussen Monster fingen?", "options": ["Pokémon GO", "Minecraft Earth", "Angry Birds"], "answer": 0, "fact": "Pokémon GO nutzt GPS und die Handykamera. Im Sommer 2016 waren plötzlich überall Menschen auf Monsterjagd unterwegs."}, {"q": "Nach wem ist Prinzessin Zelda benannt?", "options": ["Nach Zelda Fitzgerald, Ehefrau eines Schriftstellers", "Nach der Tochter des Erfinders", "Nach einer Märchenfigur"], "answer": 0, "fact": "Shigeru Miyamoto benannte Zelda nach Zelda Fitzgerald, der Frau des US-Schriftstellers F. Scott Fitzgerald."}, {"q": "Was ist der berühmte «Konami-Code»?", "options": ["Eine geheime Tastenfolge: ↑↑↓↓←→←→ B A", "Ein Passwort für Online-Spiele", "Eine Altersfreigabe"], "answer": 0, "fact": "Der Konami-Code gab in vielen Spielen Extraleben oder Geheimnisse frei – und funktioniert bis heute als Gag auf manchen Webseiten."}, {"q": "In welchem Spiel versteckte ein Entwickler 1980 eines der ersten bekannten «Easter Eggs»?", "options": ["Adventure (Atari 2600)", "Pong", "Space Invaders"], "answer": 0, "fact": "Warren Robinett versteckte seinen Namen in einem geheimen Raum von «Adventure», weil Atari die Namen der Entwickler nicht nennen wollte."}, {"q": "Wie hiess die erste Heim-Spielkonsole (1972)?", "options": ["Magnavox Odyssey", "Atari 2600", "Nintendo Entertainment System"], "answer": 0, "fact": "Die Magnavox Odyssey hatte keinen Ton und keine Farbe – für Farbe legte man Folien auf den Fernseher."}, {"q": "Welche Firma steckt hinter der PlayStation?", "options": ["Sony", "Nintendo", "Microsoft"], "answer": 0, "fact": "Die erste PlayStation erschien 1994 in Japan. Ursprünglich wollten Sony und Nintendo sie gemeinsam entwickeln."}, {"q": "Mit welcher Konsole stieg Microsoft 2001 ins Konsolengeschäft ein?", "options": ["Xbox", "Kinect", "Surface"], "answer": 0, "fact": "Die erste Xbox erschien 2001 – zusammen mit dem Spiel «Halo», das die Konsole bekannt machte."}, {"q": "Mit welcher Konsole wurde 2006 die Bewegungssteuerung massentauglich?", "options": ["Nintendo Wii", "PlayStation 3", "Game Boy Advance"], "answer": 0, "fact": "Bei der Wii bewegte man die Fernbedienung wie einen Tennisschläger – plötzlich spielten auch Grosseltern Videospiele."}, {"q": "Wann erschien die Nintendo Switch?", "options": ["2017", "2009", "2022"], "answer": 0, "fact": "Die Switch ist Heim- und Handkonsole zugleich: Man kann sie an den Fernseher anschliessen oder unterwegs spielen."}, {"q": "Welches Spiel lag dem Game Boy (1989) in Europa und den USA bei?", "options": ["Tetris", "Super Mario Land", "Pokémon"], "answer": 0, "fact": "Weil Tetris mitgeliefert wurde, spielten plötzlich auch Erwachsene Game Boy – ein Grund für den Riesenerfolg."}, {"q": "Welches Spiel war ab 1997 auf vielen Nokia-Handys vorinstalliert?", "options": ["Snake", "Tetris", "Pac-Man"], "answer": 0, "fact": "Snake auf dem Nokia-Handy war für viele das erste Handyspiel überhaupt – lange bevor es Apps gab."}, {"q": "In welchem Jahr erschien «Space Invaders»?", "options": ["1978", "1985", "1991"], "answer": 0, "fact": "In Space Invaders werden die Aliens schneller, je weniger übrig sind – ursprünglich, weil der Computer dann weniger zeichnen musste."}, {"q": "Welche Farbe hat Sega-Maskottchen Sonic?", "options": ["Blau", "Rot", "Grün"], "answer": 0, "fact": "Sonic erschien 1991 und war blau wie das Sega-Logo. Er sollte schneller und frecher wirken als Mario."}, {"q": "In welchem Land sitzt Rockstar North, das Studio hinter GTA?", "options": ["In Schottland", "In Kalifornien", "In Kanada"], "answer": 0, "fact": "GTA wird in Edinburgh entwickelt. Das Studio hiess früher DMA Design und stammt aus Dundee."}, {"q": "In welchem Jahr startete der Battle-Royale-Modus von Fortnite?", "options": ["2017", "2012", "2021"], "answer": 0, "fact": "Fortnite Battle Royale ist kostenlos – Geld verdient Epic Games mit Skins, Emotes und dem Battle Pass."}, {"q": "Wie heisst die Streaming-Plattform für Games, die 2011 startete und heute zu Amazon gehört?", "options": ["Twitch", "Discord", "Steam"], "answer": 0, "fact": "Auf Twitch schauen Millionen Menschen anderen live beim Gamen zu – Amazon kaufte die Plattform 2014."}, {"q": "Wie heisst die Spiele-Plattform von Valve für PC-Spiele (seit 2003)?", "options": ["Steam", "Origin", "Battle.net"], "answer": 0, "fact": "Steam begann als Update-Programm für das Spiel «Counter-Strike» und wurde zum grössten PC-Spieleladen."}, {"q": "Welche ursprünglich Schweizer Firma ist bekannt für Gaming-Mäuse und Tastaturen?", "options": ["Logitech", "Swatch", "Victorinox"], "answer": 0, "fact": "Logitech wurde 1981 in Apples im Kanton Waadt gegründet und gehört heute zu den grössten Herstellern von Computerzubehör."}, {"q": "Wofür steht «NPC» in Games?", "options": ["Non-Player Character – eine Figur, die nicht von Menschen gesteuert wird", "New Player Challenge", "Next Point Counter"], "answer": 0, "fact": "NPCs sind computergesteuerte Figuren wie Händler:innen oder Dorfbewohner:innen. Als Schimpfwort meint man damit jemanden, der nur vorgefertigte Sätze sagt."}, {"q": "Was bedeutet «GG» im Spiel-Chat?", "options": ["Good Game – gut gespielt", "Go Go – schnell!", "Game Gone – Spiel verloren"], "answer": 0, "fact": "Ein «GG» am Ende eines Spiels gilt als Zeichen von Fairness – auch wenn man verloren hat."}, {"q": "Was ist ein «Speedrun»?", "options": ["Ein Spiel so schnell wie möglich durchspielen", "Ein Rennspiel", "Ein Spiel ohne Pause"], "answer": 0, "fact": "Speedrunner:innen nutzen Abkürzungen und Programmfehler. Bei Events wie «Games Done Quick» werden so Millionen für Hilfsorganisationen gesammelt."}, {"q": "Was bedeutet «Respawn»?", "options": ["Nach dem Ausscheiden wieder im Spiel erscheinen", "Ein Spiel neu installieren", "Den Spielstand löschen"], "answer": 0, "fact": "Respawn-Punkte entscheiden oft über Sieg oder Niederlage – in vielen Spielen kann man sie strategisch sichern."}, {"q": "Welches Spiel lässt dich eine Insel gestalten und war 2020 während des Lockdowns besonders beliebt?", "options": ["Animal Crossing: New Horizons", "Fall Guys", "Rocket League"], "answer": 0, "fact": "In Animal Crossing feierten Menschen im Lockdown sogar Geburtstage und Hochzeiten auf ihren virtuellen Inseln."}, {"q": "Wer ist der «Impostor» in «Among Us»?", "options": ["Eine Spielfigur, die heimlich sabotiert", "Der Kapitän des Raumschiffs", "Ein Computer-Gegner"], "answer": 0, "fact": "Among Us erschien schon 2018, wurde aber erst 2020 durch Streams weltweit bekannt."}, {"q": "Wie hoch ist die höchstmögliche Punktzahl in Pac-Man?", "options": ["3'333'360 Punkte", "999'999 Punkte", "1'000'000 Punkte"], "answer": 0, "fact": "Ab Level 256 wird der Bildschirm wegen eines Programmierfehlers zur Hälfte unlesbar – deshalb gibt es eine maximale Punktzahl."}, {"q": "Wer ist grösser: Mario oder sein Bruder Luigi?", "options": ["Luigi", "Mario", "Beide sind gleich gross"], "answer": 0, "fact": "Luigi entstand zuerst als andersfarbige Kopie von Mario für den Zwei-Spieler-Modus. Erst später wurde er grösser und schlanker."}];

const UPGRADE_4 = {"james": {"type": "quiz", "question": "Welches Game ist laut JAMES-Studie 2026 bei Jugendlichen in der Schweiz am beliebtesten?", "options": ["Brawl Stars", "Grand Theft Auto V", "FIFA / EA Sports FC"], "answer": 0}, "mike": {"type": "quiz", "question": "Wie viele Primarschulkinder gamen laut MIKE-Studie 2021 mindestens einmal pro Woche?", "options": ["Etwa zwei Drittel", "Etwa ein Zehntel", "Praktisch alle (über 95 %)"], "answer": 0}, "jim-kim": {"type": "quiz", "question": "Welches Spiel steht sowohl in der KIM-Studie (Kinder) als auch in der JIM-Studie (Jugendliche) an der Spitze der Lieblingsspiele?", "options": ["Minecraft", "Fortnite", "Mario Kart"], "answer": 0}, "eu-kids-online": {"type": "quiz", "question": "Welche Altersgruppe wurde für die Studie EU Kids Online Schweiz 2025 befragt?", "options": ["9- bis 16-Jährige", "6- bis 13-Jährige", "18- bis 25-Jährige"], "answer": 0}};

export const ISLAND_IDS = ["green", "red", "yellow", "blue"];

export function mergeContent(saved) {
  // Ältere gespeicherte Inhalte (vor den Original-Posten) werden ersetzt
  if (!saved || (saved.version || 1) < 3) return JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  // Version < 6: Pflichtposten Gamification und Pinnwand bei «Games im Unterricht»
  if ((saved.version || 1) < 6 && Array.isArray(saved.posts)) {
    saved = { ...saved, posts: saved.posts.map((p) => {
      if (p.id === "gamification" && p.required === undefined) return { ...p, required: true };
      if (p.id === "games-unterricht" && p.board === undefined) {
        const d = DEFAULT_CONTENT.posts.find((x) => x.id === "games-unterricht");
        return { ...p, board: true, text: d.text, links: (p.links || []).filter((l) => !String(l.url).includes("miro.com")) };
      }
      return p;
    }) };
  }
  // Version < 7: zweite Pinnwand bei «Beispiele»
  if ((saved.version || 1) < 7 && Array.isArray(saved.posts)) {
    saved = { ...saved, posts: saved.posts.map((p) => {
      if (p.id === "beispiele" && p.board === undefined) return { ...p, board: true, boardItem: "Beispiel" };
      if (p.id === "games-unterricht" && p.boardItem === undefined) return { ...p, boardItem: "Game" };
      return p;
    }) };
  }
  // Version 3 -> 4: Studien-Posten erhalten Multiple-Choice-Fragen (nur wenn noch «erledigt»)
  // Version < 5: neue Fun-Fact-Fragen ergänzen (bestehende Fragen bleiben)
  if ((saved.version || 1) < 5 && Array.isArray(saved.duelQuestions)) {
    const have = new Set(saved.duelQuestions.map((q) => q.q));
    saved = { ...saved, duelQuestions: [...FUN_FACT_QUESTIONS.filter((q) => !have.has(q.q)), ...saved.duelQuestions] };
  }
  if (saved.version === 3 && Array.isArray(saved.posts)) {
    saved = { ...saved, posts: saved.posts.map((p) => (UPGRADE_4[p.id] && p.type === "done" ? { ...p, ...UPGRADE_4[p.id] } : p)) };
  }
  const d = DEFAULT_CONTENT;
  return {
    settings: {
      ...d.settings, ...(saved.settings || {}),
      miniGames: { ...d.settings.miniGames, ...(saved.settings?.miniGames || {}) },
    },
    islands: { ...d.islands, ...(saved.islands || {}) },
    posts: Array.isArray(saved.posts) ? saved.posts : d.posts,
    version: CONTENT_VERSION,
    duelQuestions: Array.isArray(saved.duelQuestions) && saved.duelQuestions.length ? saved.duelQuestions : d.duelQuestions,
  };
}
