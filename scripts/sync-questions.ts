import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { DEFAULT_QUESTIONS } from "../lib/default-questions";

const firebaseConfig = {
  apiKey: "AIzaSyC5iuA-Mmo8lT14MJ9DOOw1OlDJ8JUfPgU",
  authDomain: "nl-debugging.firebaseapp.com",
  projectId: "nl-debugging",
  storageBucket: "nl-debugging.firebasestorage.app",
  messagingSenderId: "455627239886",
  appId: "1:455627239886:web:884df138d0de70f2e73b9f",
  measurementId: "G-TKTQ7H1RTW",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function cleanForFirestore(obj: any): any {
  return JSON.parse(JSON.stringify(obj, (key, value) => {
    if (value === undefined) return null;
    return value;
  }));
}

async function run() {
  console.log(`Syncing ${DEFAULT_QUESTIONS.length} questions to Firestore...`);
  for (const q of DEFAULT_QUESTIONS) {
    await setDoc(doc(db, "questions", q.id), cleanForFirestore(q));
    console.log(`Synced: ${q.id} - ${q.title} (errorLines: ${JSON.stringify(q.errorLines)})`);
  }
  console.log("All questions successfully synced to Firestore!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
