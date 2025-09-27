import { LoginPage } from "../pages/Login";
import { NotFoundPage } from "../pages/NotFound";
import { RegisterPage } from "../pages/Register";
import { Verify2FAPage } from "../pages/Verify2FA";
import { DashboardPage } from "../pages/Dashboard";
import { GamePage } from "../pages/Game";
import { ProfilePage } from "../pages/Profile";
import { ChatPage } from "../pages/Chat";
import { ForgotPassword } from "../pages/forgetPassword";
import { GoogleErrorPage } from "../pages/GoogleError";
import token from "../utils/token";
import fetchWithAuth from "../utils/fetch";
import { Navbar, getNavbar } from '../components/Navbar';

let isAuthenticated = false;

// Dinamik host belirleme fonksiyonu - farklı cihazlardan erişim için
export function getHost(): string {
  return window.location.hostname;
}

// API URL'leri için base URL
export function getApiBaseUrl(): string {
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;
  const port = window.location.port;
  
  // Nginx üzerinden erişim (8080/8443) ise, nginx proxy'sini kullan
  if (port === '8080' || port === '8443') {
    // Nginx zaten API Gateway'e proxy yapacak, mevcut host'u kullan
    return `${protocol}//${window.location.host}`;
  }
  
  // Doğrudan erişimde API Gateway port'unu kullan
  return `${protocol}//${hostname}:3000`;
}

const routes = [
  { path: "/", component: DashboardPage, requiresAuth: true },
  { path: "/google-error", component: GoogleErrorPage, requiresAuth: false },
  { path: "/game", component: GamePage, requiresAuth: true },
  { path: "/profile", component: ProfilePage, requiresAuth: true },
  { path: "/chat", component: ChatPage, requiresAuth: true },
  { path: "/login", component: LoginPage, requiresAuth: false },
  { path: "/register", component: RegisterPage, requiresAuth: false },
  { path: "/verify-2fa", component: Verify2FAPage, requiresAuth: false },
  { path: "/forgot-my-password", component: ForgotPassword, requiresAuth: false },
];

let intervalId: ReturnType<typeof setInterval> | null = null;

const heartBeat = async () => {
  try {
    const response = await fetchWithAuth(
      "/user/heartbeat",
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
    }
  } catch (err) {
    console.error("failed to ping backend:", err);
  }
};

const Token = new token();
const navbar = document.querySelector<HTMLDivElement>("#navbar")!;

export function navigateTo(path: string) {
  console.log("NavigateTo called", path);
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

  if (isAuthenticated) {
    if (!intervalId) {
      console.log("Heartbeat set interval");
      heartBeat();
      intervalId = setInterval(heartBeat, 50000);
    }
  } else {
    if (intervalId) {
      console.log("Clean interval called");
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  let route = routes.find((r) => r.path === path);

  if (!route && path.startsWith("/profile/")) {
    if (isAuthenticated) {
      const username = path.split("/")[2] || null;
      ProfilePage(username);
      Navbar();
      return;
    } else {
      navigateTo("/login");
      return;
    }
  }

  if (!route) {
    const basePath = "/" + (path.split("/")[1] || "");
    route = routes.find((r) => r.path === basePath);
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
