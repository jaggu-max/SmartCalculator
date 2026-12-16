import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase-config.js";

const ERROR_MESSAGES = {
  "auth/popup-closed-by-user": "Sign-in was cancelled. Please try again.",
  "auth/cancelled-popup-request": "A sign-in window is already open.",
  "auth/popup-blocked":
    "Popup was blocked by your browser. Please allow popups for this site and try again.",
  "auth/unauthorized-domain":
    "This domain is not authorized for Firebase Authentication. Add this hostname in Firebase Console under Authentication > Settings > Authorized domains.",
  "auth/operation-not-allowed":
    "Google Sign-In is not enabled for this Firebase project.",
  "auth/network-request-failed":
    "Network error. Check your internet connection and try again.",
  "auth/user-disabled":
    "This account has been disabled. Please contact support.",
  "auth/account-exists-with-different-credential":
    "An account already exists with the same email using a different sign-in method.",
  "auth/web-storage-unsupported":
    "Browser storage is disabled or unsupported. Enable cookies/storage and try again.",
  "auth/internal-error":
    "Authentication service encountered an unexpected error. Please try again.",
};

export function getAuthErrorMessage(error) {
  if (!error) return "An unknown authentication error occurred.";
  if (error.code && ERROR_MESSAGES[error.code]) {
    return ERROR_MESSAGES[error.code];
  }
  return error.message || "Authentication failed. Please try again.";
}

export async function ensurePersistence() {
  await setPersistence(auth, browserLocalPersistence);
}

export async function waitForAuthReady() {
  await ensurePersistence();
  await auth.authStateReady();
  return auth.currentUser;
}

export async function signInWithGoogle() {
  await ensurePersistence();
  const result = await signInWithPopup(auth, googleProvider);
  await auth.authStateReady();
  return result.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
