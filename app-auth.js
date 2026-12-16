import {
  getAuthErrorMessage,
  logoutUser,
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

watchAuthState((user) => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  renderUserProfile(user);
  authGateEl.hidden = true;
  appShellEl.hidden = false;
});

logoutBtn.addEventListener("click", async () => {
  authErrorEl.hidden = true;
  logoutBtn.disabled = true;
  logoutBtn.textContent = "Signing out...";

  try {
    await logoutUser();
    window.location.replace("login.html");
  } catch (error) {
    authErrorEl.textContent = getAuthErrorMessage(error);
    authErrorEl.hidden = false;
    logoutBtn.disabled = false;
    logoutBtn.textContent = "Logout";
  }
});
