import {
  completeRedirectSignIn,
  getAuthErrorMessage,
  signInWithGoogle,
  watchAuthState,
} from "./auth.js";

const sessionCheckingEl = document.getElementById("session-checking");
const loginControlsEl = document.getElementById("login-controls");
const googleBtn = document.getElementById("google-signin-btn");
const googleBtnText = googleBtn.querySelector(".google-btn-text");
const errorBannerEl = document.getElementById("error-banner");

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

if (window.location.protocol === "file:") {
  showLoginForm();
  showError(
    "Firebase Google Authentication requires HTTP/HTTPS (such as http://localhost or a deployed web domain), not file://."
  );
}

// Handle redirect-based sign-in results (used when popups are blocked).
completeRedirectSignIn().catch((error) => {
  showLoginForm();
  showError(getAuthErrorMessage(error));
});

watchAuthState((user) => {
  if (user) {
    window.location.replace("index.html");
    return;
  }
  showLoginForm();
});

googleBtn.addEventListener("click", async () => {
  clearError();
  setLoading(true);

  try {
    const user = await signInWithGoogle();
    if (user) {
      window.location.replace("index.html");
    }
  } catch (error) {
    showError(getAuthErrorMessage(error));
    setLoading(false);
  }
});
