import { navigateTo } from "../router";
import '..styles/Dashboard.css';

export function DashboardPage() {
  document.body.className = 'dashboard-body';

  const app = document.querySelector<HTMLDivElement>('#app')!;
  app.innerHTML = `
    <aside id="sidebar" class="sidebar">
      <div id="sidebar-toggle" class="toggle-btn">☰</div>
      <a href="#">
        <span class="icon">⚙️</span>
        <span class="link-text">Ayarlar</span>
      </a>
      <a href="#">
        <span class="icon">🌍</span>
        <span class="link-text">Dil</span>
      </a>
      <a href="#" id="logout-btn">
        <span class="icon">🚪</span>
        <span class="link-text">Çıkış Yap</span>
      </a>
    </aside>

    <main id="main-content" class="main-content">
      <h1>Dashboard Ana İçerik Alanı</h1>
      <p>Burası seçilen konsepte göre dolacak.</p>
    </main>
  `;

  // --- İŞLEVSELLİK (LOGIC) ---

  const sidebar = document.getElementById('sidebar')!;
  const mainContent = document.getElementById('main-content')!;
  const toggleBtn = document.getElementById('sidebar-toggle')!;

  // Yan menüyü aç/kapa
  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    mainContent.classList.toggle('sidebar-open');
  });

  // Çıkış yap butonu
  const logoutBtn = document.getElementById('logout-btn')!;
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('authToken');
    document.body.className = ''; // Body class'ını temizle
    navigateTo('/login');
  });
}