// Standard-Inhalte. Werden verwendet, solange im Admin-Bereich
// noch nichts gespeichert wurde. Alles hier ist im Admin-Bereich
// bearbeitbar (Posten, Inseln, Duell-Fragen, Einstellungen).
//
// Posten-Typen:
//   "code"  – Spieler:in gibt ein Lösungswort ein (z. B. analog am Posten erhalten)
//   "quiz"  – Multiple Choice, answer = Index der richtigen Option (0 = erste)
//   "done"  – Einfach "Erledigt" klicken (Vertrauensbasis)

export const DEFAULT_CONTENT = {
  settings: {
    title: "SPIELPLAN",
    subtitle: "Die Welt der Gamification",
    duelCoins: 5,
    duelCooldownMin: 3,
  },
  islands: {
    red:    { name: "Insel der Motivation" },
    blue:   { name: "Insel der Spielelemente" },
    green:  { name: "Insel der Spieler:innen" },
    yellow: { name: "Insel des Designs" },
  },
  posts: [
    { id: "r1", island: "red", title: "Was treibt dich an?", coins: 10, type: "quiz",
      text: "Motivation kann von innen oder von aussen kommen.",
      question: "Welches Beispiel beschreibt intrinsische Motivation?",
      options: ["Ich lerne, weil es mich interessiert", "Ich lerne für eine gute Note", "Ich lerne, um Coins zu erhalten"], answer: 0 },
    { id: "r2", island: "red", title: "Flow-Kanal", coins: 15, type: "quiz",
      text: "Der Psychologe Mihály Csíkszentmihályi beschreibt den Flow-Zustand.",
      question: "Wann entsteht Flow am ehesten?",
      options: ["Wenn die Aufgabe viel zu leicht ist", "Wenn Herausforderung und Können zusammenpassen", "Wenn es keine Ziele gibt"], answer: 1 },
    { id: "r3", island: "red", title: "Motivations-Posten", coins: 20, type: "code",
      text: "Löse die Aufgabe am analogen Posten. Dort erhältst du ein Lösungswort.",
      code: "FLOW" },

    { id: "b1", island: "blue", title: "PBL-Triade", coins: 10, type: "quiz",
      text: "Drei Spielelemente sind besonders verbreitet.",
      question: "Wofür steht die PBL-Triade?",
      options: ["Points, Badges, Leaderboards", "Play, Build, Learn", "Players, Bosses, Levels"], answer: 0 },
    { id: "b2", island: "blue", title: "Badges", coins: 15, type: "quiz",
      text: "Abzeichen machen Fortschritt sichtbar.",
      question: "Was ist eine wichtige Funktion von Badges?",
      options: ["Sie ersetzen das Feedback", "Sie machen Leistungen und Ziele sichtbar", "Sie verhindern Fehler"], answer: 1 },
    { id: "b3", island: "blue", title: "Spielelemente-Posten", coins: 20, type: "code",
      text: "Löse die Aufgabe am analogen Posten. Dort erhältst du ein Lösungswort.",
      code: "BADGE" },

    { id: "g1", island: "green", title: "Spielertypen", coins: 10, type: "quiz",
      text: "Richard Bartle hat vier Spielertypen beschrieben.",
      question: "Welcher Typ gehört NICHT zu Bartles Spielertypen?",
      options: ["Explorer", "Achiever", "Collector"], answer: 2 },
    { id: "g2", island: "green", title: "Socializer", coins: 15, type: "quiz",
      text: "Nicht alle spielen, um zu gewinnen.",
      question: "Was motiviert Socializer am meisten?",
      options: ["Mit anderen interagieren", "Die Welt erkunden", "Andere besiegen"], answer: 0 },
    { id: "g3", island: "green", title: "Spieler:innen-Posten", coins: 20, type: "done",
      text: "Erzähle einer anderen Person, welcher Spielertyp du bist und warum. Klicke danach auf «Erledigt»." },

    { id: "y1", island: "yellow", title: "Feedback", coins: 10, type: "quiz",
      text: "Gutes Game-Design gibt laufend Rückmeldung.",
      question: "Welches Feedback ist im Spiel am wirksamsten?",
      options: ["Sofortiges und klares Feedback", "Feedback einmal pro Semester", "Gar kein Feedback"], answer: 0 },
    { id: "y2", island: "yellow", title: "Octalysis", coins: 15, type: "quiz",
      text: "Yu-kai Chou hat ein Gamification-Framework entwickelt.",
      question: "Wie viele «Core Drives» hat das Octalysis-Framework?",
      options: ["4", "8", "12"], answer: 1 },
    { id: "y3", island: "yellow", title: "Design-Posten", coins: 20, type: "code",
      text: "Löse die Aufgabe am analogen Posten. Dort erhältst du ein Lösungswort.",
      code: "LEVEL" },
  ],
  duelQuestions: [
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

export const ISLAND_IDS = ["red", "blue", "green", "yellow"];

export function mergeContent(saved) {
  if (!saved) return JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  const d = DEFAULT_CONTENT;
  return {
    settings: { ...d.settings, ...(saved.settings || {}) },
    islands: { ...d.islands, ...(saved.islands || {}) },
    posts: Array.isArray(saved.posts) ? saved.posts : d.posts,
    duelQuestions: Array.isArray(saved.duelQuestions) && saved.duelQuestions.length ? saved.duelQuestions : d.duelQuestions,
  };
}
