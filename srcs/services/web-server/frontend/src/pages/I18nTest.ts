import { i18n } from '../utils/i18n';
import { Navbar } from '../components/Navbar';

export function I18nTestPage() {
  const app = document.querySelector<HTMLDivElement>("#app")!;
  
  // Render navbar
  Navbar();

  // Initialize i18n
  if (!window.i18n) {
    window.i18n = i18n;
  }

  document.title = i18n.t('title');

  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 pt-24">
      <div class="container mx-auto px-4 py-8">
        <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
          <h1 class="text-3xl font-bold text-white mb-8 text-center">🌐 i18n Test Sayfası</h1>
          
          <!-- Language Selector -->
          <div class="mb-8 text-center">
            <h2 class="text-xl text-white mb-4">Dil Seçimi:</h2>
            <div class="flex justify-center gap-4">
              <button id="lang-tr" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                🇹🇷 Türkçe
              </button>
              <button id="lang-en" class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                🇺🇸 English
              </button>
              <button id="lang-ru" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                🇷🇺 Русский
              </button>
            </div>
          </div>

          <!-- Test Content -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Navigation Terms -->
            <div class="bg-gray-700/50 rounded-xl p-6">
              <h3 class="text-lg font-bold text-white mb-4">🧭 Navigasyon</h3>
              <ul class="space-y-2 text-gray-300">
                <li>• <span data-i18n="home">Ana Sayfa</span></li>
                <li>• <span data-i18n="dashboard">Dashboard</span></li>
                <li>• <span data-i18n="profile">Profil</span></li>
                <li>• <span data-i18n="chat">Sohbet</span></li>
                <li>• <span data-i18n="game">Oyun</span></li>
                <li>• <span data-i18n="settings">Ayarlar</span></li>
              </ul>
            </div>

            <!-- Game Terms -->
            <div class="bg-gray-700/50 rounded-xl p-6">
              <h3 class="text-lg font-bold text-white mb-4">🎮 Oyun</h3>
              <ul class="space-y-2 text-gray-300">
                <li>• <span data-i18n="classicPong">Klasik Pong</span></li>
                <li>• <span data-i18n="multiplayer">Çok Oyunculu</span></li>
                <li>• <span data-i18n="tournament">Turnuva</span></li>
                <li>• <span data-i18n="startGame">Oyuna Başla</span></li>
                <li>• <span data-i18n="leaderboard">Lider Tablosu</span></li>
                <li>• <span data-i18n="myStats">İstatistiklerim</span></li>
              </ul>
            </div>

            <!-- Common Terms -->
            <div class="bg-gray-700/50 rounded-xl p-6">
              <h3 class="text-lg font-bold text-white mb-4">📝 Genel</h3>
              <ul class="space-y-2 text-gray-300">
                <li>• <span data-i18n="loading">Yükleniyor...</span></li>
                <li>• <span data-i18n="success">Başarılı</span></li>
                <li>• <span data-i18n="error">Hata</span></li>
                <li>• <span data-i18n="save">Kaydet</span></li>
                <li>• <span data-i18n="cancel">İptal</span></li>
                <li>• <span data-i18n="confirm">Onayla</span></li>
              </ul>
            </div>

            <!-- Status Terms -->
            <div class="bg-gray-700/50 rounded-xl p-6">
              <h3 class="text-lg font-bold text-white mb-4">📊 Durum</h3>
              <ul class="space-y-2 text-gray-300">
                <li>• <span data-i18n="online">Çevrimiçi</span></li>
                <li>• <span data-i18n="offline">Çevrimdışı</span></li>
                <li>• <span data-i18n="away">Uzakta</span></li>
                <li>• <span data-i18n="busy">Meşgul</span></li>
                <li>• <span data-i18n="won">Kazanılan</span></li>
                <li>• <span data-i18n="lost">Kaybedilen</span></li>
              </ul>
            </div>
          </div>

          <!-- Input Test -->
          <div class="mt-8 bg-gray-700/50 rounded-xl p-6">
            <h3 class="text-lg font-bold text-white mb-4">🔍 Input Test</h3>
            <input 
              type="text" 
              data-i18n-placeholder="searchUsers"
              class="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Current Language Info -->
          <div class="mt-8 text-center">
            <p class="text-gray-400">
              Mevcut Dil: <span id="currentLang" class="text-white font-bold">${i18n.getCurrentLanguage()}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Language change handlers
  document.getElementById('lang-tr')?.addEventListener('click', () => {
    i18n.setLanguage('tr');
    updateCurrentLangDisplay();
  });

  document.getElementById('lang-en')?.addEventListener('click', () => {
    i18n.setLanguage('en');
    updateCurrentLangDisplay();
  });

  document.getElementById('lang-ru')?.addEventListener('click', () => {
    i18n.setLanguage('ru');
    updateCurrentLangDisplay();
  });

  function updateCurrentLangDisplay() {
    const currentLangEl = document.getElementById('currentLang');
    if (currentLangEl) {
      currentLangEl.textContent = i18n.getCurrentLanguage();
    }
  }

  // Listen for language changes
  window.addEventListener('languageChanged', () => {
    updateCurrentLangDisplay();
  });

  // Initial update
  i18n.updateDOM();
}
