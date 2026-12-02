// Standard-Inhalte. Werden verwendet, solange im Admin-Bereich
// noch nichts gespeichert wurde. Alles hier ist im Admin-Bereich
// bearbeitbar (Posten, Inseln, Duell-Fragen, Einstellungen).
//
// Posten-Typen:
//   "code"  – Spieler:in gibt ein Lösungswort ein (z. B. analog am Posten erhalten)
//   "quiz"  – Multiple Choice, answer = Index der richtigen Option (0 = erste)
//   "done"  – Einfach "Erledigt" klicken (Vertrauensbasis)

export const CONTENT_VERSION = 4;

const L = (label, url) => ({ label, url });

export const DEFAULT_CONTENT = {
  version: CONTENT_VERSION,
  settings: {
    title: "SPIELPLAN",
    subtitle: "Gamen, Games & Gamification",
    duelCoins: 5,
    duelCooldownMin: 3,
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
    { id: "beispiele", island: "green", title: "Beispiele", coins: 6, type: "quiz", question: "Welche der vier Beispiel-Apps ist für den Zyklus 3 gedacht?", options: ["Finance Mission World", "catnclever", "Appolino", "Fallstrick"], answer: 0,
      text: "Gamification – drei Beispiele\n\nErkunde folgende Beispiele von Apps mit Gamification-Elementen:\ncatnclever (Zyklus 1), Finance Mission World (Zyklus 3), Appolino (1.–3. Klasse), Fallstrick (Zyklus 2)",
      links: [
        L("catnclever (Zyklus 1)", "https://www.catnclever.com/de/catnclever-app-features"),
        L("Finance Mission World (Zyklus 3)", "https://financemissionworld.ch/"),
        L("Appolino (1.–3. Klasse)", "https://appolino.ch/#app"),
        L("Fallstrick (Zyklus 2)", "https://zay.ch/mobile/fallstrick-kasustrainer/"),
      ] },
    { id: "gamification", island: "green", title: "Gamification", coins: 6, type: "done",
      text: "Lass dir Gamification mit diesem Film erklären.\n\nEs liegt weiterführende Literatur auf – vertiefe dich bei Interesse darin.\n\nWelche Elemente eignen sich wo in deinem Unterricht?\n\nWelche Chancen und Risiken bietet Gamification?",
      links: [L("Film: Gamification erklärt", "https://www.youtube-nocookie.com/embed/L21PksX83sc")] },
    { id: "zembi", island: "green", title: "ZEMBI", coins: 8, type: "quiz", question: "Für welche Stufen bietet das ZEMBI Lerneinheiten zu «Gaming – Level Up für die Bildung» an?", options: ["3./4. Klasse, 5./6. Klasse und Zyklus 3", "Nur für den Kindergarten", "Nur für die Sekundarstufe II"], answer: 0,
      text: "Das Zembi hat Lerneinheiten zum Thema «Gaming – Level Up für die Bildung» erstellt.\n\nInformiere dich auf zembiblog.ch zu den Einheiten.\n\nWürde sich die Unterrichtseinheit in deiner Klasse umsetzen lassen?",
      links: [L("zembiblog.ch", "https://zembiblog.ch/gaming/")] },
    { id: "games-unterricht", island: "green", title: "Games im Unterricht", coins: 7, type: "done",
      text: "Hier findest du eine Sammlung von Games für den Unterricht.\n\nEignen sich einige Spiele für deinen Unterricht?\n\nKennst du weitere Games, welche sich für den Einsatz im Unterricht eignen? Ergänze hier.",
      links: [L("Sammlung auf Miro", "https://miro.com/welcomeonboard/SFFJc0ZQT05BY3lZSDFNeENFdkhrUnFMK0lTL2lNQmlyUjIzV2tpQk9jU25rR2dKRlFHT3MzL0Q0OEFoY3JsTms0ZjRFWVhyS0swanpYWWFLamd6eUtLd016Uk4yUDgvblZ4NnpUbXFDSzBVVWZoMUpsNXhjRkpFc0YrWStMSzNyVmtkMG5hNDA3dVlncnBvRVB2ZXBnPT0hdjE=?share_link_id=706190932179")] },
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

const UPGRADE_4 = {"james": {"type": "quiz", "question": "Welches Game ist laut JAMES-Studie 2026 bei Jugendlichen in der Schweiz am beliebtesten?", "options": ["Brawl Stars", "Grand Theft Auto V", "FIFA / EA Sports FC"], "answer": 0}, "mike": {"type": "quiz", "question": "Wie viele Primarschulkinder gamen laut MIKE-Studie 2021 mindestens einmal pro Woche?", "options": ["Etwa zwei Drittel", "Etwa ein Zehntel", "Praktisch alle (über 95 %)"], "answer": 0}, "jim-kim": {"type": "quiz", "question": "Welches Spiel steht sowohl in der KIM-Studie (Kinder) als auch in der JIM-Studie (Jugendliche) an der Spitze der Lieblingsspiele?", "options": ["Minecraft", "Fortnite", "Mario Kart"], "answer": 0}, "eu-kids-online": {"type": "quiz", "question": "Welche Altersgruppe wurde für die Studie EU Kids Online Schweiz 2025 befragt?", "options": ["9- bis 16-Jährige", "6- bis 13-Jährige", "18- bis 25-Jährige"], "answer": 0}};

export const ISLAND_IDS = ["green", "red", "yellow", "blue"];

export function mergeContent(saved) {
  // Ältere gespeicherte Inhalte (vor den Original-Posten) werden ersetzt
  if (!saved || (saved.version || 1) < 3) return JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  // Version 3 -> 4: Studien-Posten erhalten Multiple-Choice-Fragen (nur wenn noch «erledigt»)
  if (saved.version === 3 && Array.isArray(saved.posts)) {
    saved = { ...saved, posts: saved.posts.map((p) => (UPGRADE_4[p.id] && p.type === "done" ? { ...p, ...UPGRADE_4[p.id] } : p)) };
  }
  const d = DEFAULT_CONTENT;
  return {
    settings: { ...d.settings, ...(saved.settings || {}) },
    islands: { ...d.islands, ...(saved.islands || {}) },
    posts: Array.isArray(saved.posts) ? saved.posts : d.posts,
    version: CONTENT_VERSION,
    duelQuestions: Array.isArray(saved.duelQuestions) && saved.duelQuestions.length ? saved.duelQuestions : d.duelQuestions,
  };
}
