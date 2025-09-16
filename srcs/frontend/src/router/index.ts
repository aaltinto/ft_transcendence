import { HomePage } from "../pages/Home";
import { LoginPage } from "../pages/Login";
import { NotFoundPage } from "../pages/NotFound";
import { RegisterPage } from "../pages/Register";
import { Verify2FAPage } from "../pages/Verify2FA";
import { DashboardPage } from "../pages/Dashboard";
import { GamePage } from "../pages/Game";
import { ProfilePage } from "../pages/Profile";
import { HelpPage } from "../pages/Help";
import { FriendsPage } from "../pages/Friends";
import { ChatPage } from "../pages/Chat";
import token from "../utils/token";
import fetchWithAuth from "../utils/fetch";
import { Navbar, getNavbar } from '../components/Navbar';

let isAuthenticated = false;

const routes = [
  { path: "/home", component: HomePage, requiresAuth: true },
  { path: "/", component: DashboardPage, requiresAuth: true },
  { path: "/game", component: GamePage, requiresAuth: true },
  { path: "/profile", component: ProfilePage, requiresAuth: true },
  { path: "/friends", component: FriendsPage, requiresAuth: true },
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
  
  // Sayfa değişiminde global cleanup
  document.body.classList.remove('chat-page-active');
  
  // Chat sayfasından çıkarken online status güncellemelerini durdur
  if ((window as any).stopOnlineStatusUpdates) {
    (window as any).stopOnlineStatusUpdates();
  }
  
  window.history.pushState({}, "", path);
  router();
}

async function router() {
  const path = window.location.pathname;
  isAuthenticated = Token.getToken() !== null;
  if (isAuthenticated) {
    navbar.innerHTML = getNavbar();
    startHeartbeat();
  } else {
    navbar.innerHTML = "";
    stopHeartbeat();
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
    const response = await Token.refreshToken();
    if (!response.success) {
      navigateTo("/login");
      return;
    }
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
        stopHeartbeat();
      }
      throw new Error(data.error);
    }
  } catch (err) {
    console.error("failed to ping backend:", err);
  }
};
let intervalId: NodeJS.Timeout | null = null;

function startHeartbeat() {
  if (intervalId) {
    clearInterval(intervalId);
  }
  intervalId = setInterval(heartBeat, 10000);
  console.log("🔄 Heartbeat started");
}

function stopHeartbeat() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log("⏹️ Heartbeat stopped");
  }
}
