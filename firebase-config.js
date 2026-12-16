import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBsPuSF92YoMK5pIkT60pNOMzWeELfDYfc",
  authDomain: "smartcalculator-ed48d.firebaseapp.com",
  projectId: "smartcalculator-ed48d",
  storageBucket: "smartcalculator-ed48d.firebasestorage.app",
  messagingSenderId: "639426661041",
  appId: "1:639426661041:web:60862077380b30cccb7090",
  measurementId: "G-B3EKC7SCGN",
};

const app = initializeApp(firebaseConfig);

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

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { app, analytics, auth, googleProvider };
