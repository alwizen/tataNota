import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
  type Firestore,
} from "firebase/firestore";

const useSameOriginAuth =
  process.env.NEXT_PUBLIC_USE_SAME_ORIGIN_AUTH === "true" &&
  typeof window !== "undefined" &&
  window.location.protocol === "https:" &&
  window.location.hostname !== "localhost" &&
  window.location.hostname !== "127.0.0.1";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: useSameOriginAuth
    ? window.location.host
    : process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Boolean(firebaseConfig.apiKey);

const app: FirebaseApp | null = hasFirebaseConfig
  ? !getApps().length
    ? initializeApp(firebaseConfig)
    : getApp()
  : null;

let authInstance: Auth | null = null;
if (app) {
  if (typeof window !== "undefined") {
    try {
      authInstance = initializeAuth(app, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
        popupRedirectResolver: browserPopupRedirectResolver,
      });
    } catch {
      authInstance = getAuth(app);
    }
  } else {
    authInstance = getAuth(app);
  }
}

export const auth: Auth = authInstance as unknown as Auth;

let dbInstance: Firestore | null = null;
if (app) {
  if (typeof window !== "undefined") {
    try {
      dbInstance = initializeFirestore(app, {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({
          tabManager: persistentSingleTabManager({ forceOwnership: true }),
        }),
      });
    } catch {
      dbInstance = getFirestore(app);
    }
  } else {
    dbInstance = getFirestore(app);
  }
}

export const db: Firestore = dbInstance as unknown as Firestore;

export default app;
