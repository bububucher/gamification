// ============================================================
//  KONFIGURATION
// ============================================================
//  Solange FIREBASE_CONFIG = null ist, läuft das Spiel im
//  DEMO-MODUS: alle Daten liegen nur im Browser dieses Geräts
//  (mehrere Tabs im selben Browser sehen sich gegenseitig).
//
//  Für echtes Multiplayer: Firebase-Projekt anlegen (siehe README)
//  und hier die Konfiguration einfügen, z. B.:
//
//  export const FIREBASE_CONFIG = {
//    apiKey: "AIza...",
//    authDomain: "mein-projekt.firebaseapp.com",
//    databaseURL: "https://mein-projekt-default-rtdb.europe-west1.firebasedatabase.app",
//    projectId: "mein-projekt",
//    appId: "1:123:web:abc"
//  };
// ============================================================

export const FIREBASE_CONFIG = null;

// Supabase (Alternative ohne Google-Konto). Werte aus Supabase → Project Settings → API:
// export const SUPABASE_CONFIG = { url: "https://xxxx.supabase.co", anonKey: "eyJ..." };
export const SUPABASE_CONFIG = {
  url: "https://soxwroxewzpdztgkxxob.supabase.co",
  anonKey: "sb_publishable__wkUeCcvBFpNf8q9pylP2Q_tleyRCA2", // öffentlicher Schlüssel, darf im Code stehen
};

// Name der "Spielrunde" – unter diesem Schlüssel werden alle Daten
// gespeichert. Für einen neuen Kurs kann man auch einfach einen
// neuen Namen wählen (z. B. "kurs-2027").
export const GAME_ID = "spielplan";
