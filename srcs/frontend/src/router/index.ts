import { HomePage } from '../pages/Home';
import { LoginPage } from '../pages/Login';
import { NotFoundPage } from '../pages/NotFound';
import { RegisterPage } from '../pages/Register';
import { Verify2FAPage } from '../pages/Verify2FA'; // <-- İsim düzeltildi

const routes = [
  { path: '/', component: HomePage, requiresAuth: true },
  { path: '/login', component: LoginPage, requiresAuth: false },
  { path: '/register', component: RegisterPage, requiresAuth: false },
  { path: '/verify-2fa', component: Verify2FAPage, requiresAuth: false }, // <-- İsim düzeltildi
];

export function navigateTo(path: string) {
  // Aynı sayfaya tekrar yönlendirmeyi engelle (sonsuz döngüleri önler)
  if (window.location.pathname === path) {
    return;
  }
  window.history.pushState({}, '', path);
  router();
}

function router() {
  const path = window.location.pathname;
  const isAuthenticated = localStorage.getItem('authToken') !== null;
  const route = routes.find(r => r.path === path);

  if (!route) {
    NotFoundPage();
    return;
  }

  // Giriş yapmış bir kullanıcı login veya register sayfasına gitmeye çalışırsa ana sayfaya yönlendir
  if (isAuthenticated && (path === '/login' || path === '/register')) {
    navigateTo('/');
    return;
  }

  // Giriş yapmamış bir kullanıcı yetki gerektiren bir sayfaya gitmeye çalışırsa login'e yönlendir
  if (!isAuthenticated && route.requiresAuth) {
    navigateTo('/login');
    return;
  }

  // Diğer tüm durumlarda ilgili bileşeni göster
  route.component();
}

// Event listener'lar (değişiklik yok)
window.addEventListener('popstate', router);
document.addEventListener('DOMContentLoaded', () => {
  document.body.addEventListener('click', e => {
    const target = e.target as HTMLElement;
    if (target.matches('[href]') && target.closest('a')) {
      e.preventDefault();
      navigateTo(target.closest('a')!.getAttribute('href')!);
    }
  });
  router();
});