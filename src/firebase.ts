import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfigJson from '../firebase-applet-config.json';

// Prioritize environment variables, fallback to JSON config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || firebaseConfigJson.measurementId,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || firebaseConfigJson.firestoreDatabaseId
};

// Initialize Firebase
if (firebaseConfig.apiKey === "remixed-api-key" || !firebaseConfig.apiKey) {
  console.error("Firebase API Key is missing or invalid. Please configure VITE_FIREBASE_API_KEY in your environment variables.");
}
const app = initializeApp(firebaseConfig);

// Initialize Services
const databaseId = firebaseConfig.firestoreDatabaseId && 
  !firebaseConfig.firestoreDatabaseId.includes('remixed') && 
  firebaseConfig.firestoreDatabaseId !== ""
  ? firebaseConfig.firestoreDatabaseId 
  : undefined;

export const db = getFirestore(app, databaseId);
export const auth = getAuth(app);

// Connection test
async function testConnection() {
  try {
    // Try to get a document to verify connection
    await getDocFromServer(doc(db, 'users', 'test-connection'));
  } catch (error) {
    const err = error as any;
    if (err?.code === 'unavailable' || err?.message?.toLowerCase().includes('offline')) {
      console.warn("Firebase Firestore is currently unavailable or the client is offline. This may be expected during initial setup.");
    } else {
      console.error("Firebase connection error:", error);
    }
  }
}

testConnection();

export default app;
