import { LoginPage } from "../pages/Login";
import { NotFoundPage } from "../pages/NotFound";
import { RegisterPage } from "../pages/Register";
import { Verify2FAPage } from "../pages/Verify2FA";
import { DashboardPage } from "../pages/Dashboard";
import { GamePage } from "../pages/Game";
import { ProfilePage } from "../pages/Profile";
import { HelpPage } from "../pages/Help";
import { ChatPage } from "../pages/Chat";
import token from "../utils/token";
import fetchWithAuth from "../utils/fetch";
import { Navbar, getNavbar } from '../components/Navbar';

let isAuthenticated = false;

const routes = [
  { path: "/", component: DashboardPage, requiresAuth: true },
  { path: "/game", component: GamePage, requiresAuth: true },
  { path: "/profile", component: ProfilePage, requiresAuth: true },
  { path: "/chat", component: ChatPage, requiresAuth: true },
  { path: "/help", component: HelpPage, requiresAuth: true },
  { path: "/login", component: LoginPage, requiresAuth: false },
  { path: "/register", component: RegisterPage, requiresAuth: false },
  { path: "/verify-2fa", component: Verify2FAPage, requiresAuth: false },
];

const Token = new token();
const navbar = document.querySelector<HTMLDivElement>("#navbar")!;

export function navigateTo(path: string) {
  if (window.location.pathname === path) {
    return;
  }
  window.history.pushState({}, "", path);
  router();
}

async function router() {
  const path = window.location.pathname;
  isAuthenticated = Token.getToken() !== null;
  if (!isAuthenticated) {
    const response = await Token.refreshToken();
    isAuthenticated = response.success ? true : false;
  } 
  if (isAuthenticated) {
    navbar.innerHTML = getNavbar();
  } else {
    navbar.innerHTML = "";
  }

  // Dashboard'un alt yollarını (örn: /chat, /settings) ana rota olarak kabul et
  const basePath = "/" + (path.split("/")[1] || "");
  let route = routes.find((r) => r.path === basePath);

  // Eğer /chat gibi bir alt yol doğrudan girilirse ama ana rotası yoksa,
  // / rotasını varsayalım (bu da Dashboard'u yükler).
  if (!route && isAuthenticated && path !== "/login") {
    route = routes.find((r) => r.path === "/");
  }

  if (!route) {
    NotFoundPage();
    Navbar();
    return;
  }

  if (isAuthenticated && (path === "/login" || path === "/register")) {
    navigateTo("/");
    return;
  }

  if (!isAuthenticated && route.requiresAuth) {
      navigateTo("/login");
      return;
  }

  if (path.startsWith("/profile/")) {
    const username = path.split("/")[2] || null;
    ProfilePage(username);
    Navbar();
    return;
  }

  route.component();
  Navbar();
}

window.addEventListener("popstate", router);
document.addEventListener("DOMContentLoaded", async () => {
  document.body.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.matches("[data-link]")) {
      e.preventDefault();
      navigateTo(target.closest("a")!.getAttribute("href")!);
    }
  });
  await router();
});

const heartBeat = async () => {
  try {
    const response = await fetchWithAuth(
      "https://localhost:8443/user/heartbeat",
      {
        method: "POST",
      }
    );
    if (!response.ok) {
      const data = await response.json();
      if (data.status == 403) {
        Token.removeToken();
        isAuthenticated = false;
      }
      throw new Error(data.error);
    }
  } catch (err) {
    console.error("failed to ping backend:", err);
  }
};
let intervalId = null;
if (isAuthenticated) {
  intervalId = setInterval(heartBeat, 50000);
} else {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
