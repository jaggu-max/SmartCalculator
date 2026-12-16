import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "./firebase-config.js";
import {
  getAuthErrorMessage,
  waitForAuthReady,
  watchAuthState,
} from "./auth.js";

const sessionCheckingEl = document.getElementById("session-checking");
const loginControlsEl = document.getElementById("login-controls");
const googleBtn = document.getElementById("google-signin-btn");
const googleBtnText = googleBtn.querySelector(".google-btn-text");
const errorBannerEl = document.getElementById("error-banner");

let isRedirecting = false;
let isSigningIn = false;

function showError(message) {
  errorBannerEl.textContent = message;
  errorBannerEl.hidden = false;
}

function clearError() {
  errorBannerEl.textContent = "";
  errorBannerEl.hidden = true;
}

function setLoading(isLoading) {
  googleBtn.disabled = isLoading;
  googleBtnText.textContent = isLoading
    ? "Signing in with Google..."
    : "Continue with Google";
}

function showLoginForm() {
  sessionCheckingEl.hidden = true;
  loginControlsEl.hidden = false;
}

function redirectToCalculator() {
  if (isRedirecting) return;
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith("/index.html") || path === "/") return;
  isRedirecting = true;
  window.location.replace("./index.html");
}

async function initLoginPage() {
  if (window.location.protocol === "file:") {
    showLoginForm();
    showError(
      "Firebase Google Authentication requires HTTP/HTTPS (such as http://localhost or a deployed web domain), not file://."
    );
    return;
  }

  try {
    const existingUser = await waitForAuthReady();
    if (existingUser) {
      redirectToCalculator();
      return;
    }
  } catch (error) {
    showError(getAuthErrorMessage(error));
  }

  showLoginForm();

  watchAuthState((user) => {
    if (user && !isSigningIn) {
      redirectToCalculator();
    }
  });
}

googleBtn.addEventListener("click", async () => {
  if (isSigningIn) return;
  clearError();
  setLoading(true);
  isSigningIn = true;

  try {
    // Call signInWithPopup synchronously in the click handler (no prior await)
    // so the browser preserves the user-gesture activation token.
    const result = await signInWithPopup(auth, googleProvider);
    await auth.authStateReady();
    if (result?.user) {
      redirectToCalculator();
    }
  } catch (error) {
    isSigningIn = false;
    showError(getAuthErrorMessage(error));
    setLoading(false);
  }
});

initLoginPage();
