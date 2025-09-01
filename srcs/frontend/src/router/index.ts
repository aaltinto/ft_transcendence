import { HomePage } from '../pages/Home';
import { LoginPage } from '../pages/Login';
import { NotFoundPage } from '../pages/NotFound';
import { RegisterPage } from '../pages/Register';
import { Verify2FAPage } from '../pages/Verify2FA';
import { DashboardPage } from '../pages/Dashboard';
import { GamePage } from '../pages/Game';
import { ProfilePage } from '../pages/Profile';
import { HelpPage } from '../pages/Help';

const routes = [
  { path: '/home', component: HomePage, requiresAuth: true },
  { path: '/', component: DashboardPage, requiresAuth: true },
  { path: '/game', component: GamePage, requiresAuth: true },
  { path: '/profile', component: ProfilePage, requiresAuth: true },
  { path: '/help', component: HelpPage, requiresAuth: true },
  { path: '/login', component: LoginPage, requiresAuth: false },
  { path: '/register', component: RegisterPage, requiresAuth: false },
  { path: '/verify-2fa', component: Verify2FAPage, requiresAuth: false },
];

export function navigateTo(path: string) {
  if (window.location.pathname === path) {
    return;
  }
  window.history.pushState({}, '', path);
  router();
}

function router() {
  const path = window.location.pathname;
  const isAuthenticated = localStorage.getItem('authToken') !== null;
  
  // Dashboard'un alt yollarını (örn: /chat, /settings) ana rota olarak kabul et
  const basePath = '/' + (path.split('/')[1] || '');
  let route = routes.find(r => r.path === basePath);

  // Eğer /chat gibi bir alt yol doğrudan girilirse ama ana rotası yoksa,
  // / rotasını varsayalım (bu da Dashboard'u yükler).
  if (!route && isAuthenticated && path !== '/login') {
      route = routes.find(r => r.path === '/');
  }

  if (!route) {
    NotFoundPage();
    return;
  }

  if (isAuthenticated && (path === '/login' || path === '/register')) {
    navigateTo('/');
    return;
  }

  if (!isAuthenticated && route.requiresAuth) {
    navigateTo('/login');
    return;
  }

  route.component();
}

window.addEventListener('popstate', router);
document.addEventListener('DOMContentLoaded', () => {
  document.body.addEventListener('click', e => {
    const target = e.target as HTMLElement;
    if (target.matches('[data-link]')) {
      e.preventDefault();
      navigateTo(target.closest('a')!.getAttribute('href')!);
    }
  });
  router();
});