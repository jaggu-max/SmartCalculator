import {
  getAuthErrorMessage,
  logoutUser,
  waitForAuthReady,
  watchAuthState,
} from "./auth.js";

const authGateEl = document.getElementById("auth-gate");
const appShellEl = document.getElementById("app-shell");
const userAvatarEl = document.getElementById("user-avatar");
const userAvatarFallbackEl = document.getElementById("user-avatar-fallback");
const userNameEl = document.getElementById("user-name");
const userEmailEl = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");
const authErrorEl = document.getElementById("auth-error");

let isRedirecting = false;

function redirectToLogin() {
  if (isRedirecting) return;
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith("/login.html") || path.endsWith("/login")) return;
  isRedirecting = true;
  window.location.replace("./login.html");
}

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function renderUserProfile(user) {
  const displayName = user.displayName || "Google User";
  const email = user.email || "";

  userNameEl.textContent = displayName;
  userEmailEl.textContent = email;
  userAvatarFallbackEl.textContent = getInitials(displayName, email);

  if (user.photoURL) {
    userAvatarEl.src = user.photoURL;
    userAvatarEl.alt = `${displayName}'s profile picture`;
    userAvatarEl.hidden = false;
    userAvatarFallbackEl.hidden = true;
  } else {
    userAvatarEl.hidden = true;
    userAvatarFallbackEl.hidden = false;
  }
}

userAvatarEl.addEventListener("error", () => {
  userAvatarEl.hidden = true;
  userAvatarFallbackEl.hidden = false;
});

async function initProtectedApp() {
  try {
    const initialUser = await waitForAuthReady();
    if (!initialUser) {
      redirectToLogin();
      return;
    }

    renderUserProfile(initialUser);
    authGateEl.hidden = true;
    appShellEl.hidden = false;
  } catch (error) {
    authErrorEl.textContent = getAuthErrorMessage(error);
    authErrorEl.hidden = false;
    redirectToLogin();
    return;
  }

  watchAuthState((user) => {
    if (!user) {
      redirectToLogin();
      return;
    }

    renderUserProfile(user);
    authGateEl.hidden = true;
    appShellEl.hidden = false;
  });
}

logoutBtn.addEventListener("click", async () => {
  authErrorEl.hidden = true;
  logoutBtn.disabled = true;
  logoutBtn.textContent = "Signing out...";

  try {
    await logoutUser();
    redirectToLogin();
  } catch (error) {
    authErrorEl.textContent = getAuthErrorMessage(error);
    authErrorEl.hidden = false;
    logoutBtn.disabled = false;
    logoutBtn.textContent = "Logout";
  }
});

initProtectedApp();
