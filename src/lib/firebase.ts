import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

// These values identify the project and are safe in the browser.
// firestore.rules is what protects the data.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isConfigured = Boolean(config.apiKey && config.projectId);

let services: { auth: Auth; db: Firestore } | null = null;

/** Call from the browser only (effects and event handlers). */
export function firebase() {
  if (services) return services;
  const app = getApps()[0] ?? initializeApp(config);
  services = { auth: getAuth(app), db: getFirestore(app) };
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "1") {
    connectAuthEmulator(services.auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(services.db, "127.0.0.1", 8080);
  }
  return services;
}
