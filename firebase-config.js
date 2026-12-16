import { getApp, getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBsPuSF92YoMK5pIkT60pNOMzWeELfDYfc",
  authDomain: "smartcalculator-ed48d.firebaseapp.com",
  projectId: "smartcalculator-ed48d",
  storageBucket: "smartcalculator-ed48d.firebasestorage.app",
  messagingSenderId: "639426661041",
  appId: "1:639426661041:web:60862077380b30cccb7090",
  measurementId: "G-B3EKC7SCGN",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let analytics = null;
isSupported()
  .then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  })
  .catch(() => {
    // Analytics may be blocked by privacy extensions; ignore safely.
  });

let auth;
try {
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch {
  auth = getAuth(app);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { app, analytics, auth, googleProvider };
