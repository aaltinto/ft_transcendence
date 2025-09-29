import { navigateTo } from "../router";
import token from "../utils/token"
import user from "../utils/user" 

export function Verify2FAPage() {
  // Login sayfasından buraya yönlendirilirken sakladığımız kullanıcı adını alıyoruz
  const email = localStorage.getItem('emailFor2FA');
  if (!email) {
    console.log("Local storage returned empty");
    navigateTo('/login');
    return;
  }

  // Verify2FA sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Verify2FA sayfası çevirileri
  Object.assign(window.languages.tr, {
    title: "Transcendence - 2FA Doğrulama",
    twoFactorAuth: "İki Faktörlü Doğrulama",
    emailCodeInfo: "E-posta adresinize gönderilen 6 haneli kodu girin.",
    verificationCode: "Doğrulama Kodu",
    codePlaceholder: "123456",
    verifyAndLogin: "Doğrula ve Giriş Yap"
  });

  Object.assign(window.languages.en, {
    title: "Transcendence - 2FA Verification",
    twoFactorAuth: "Two-Factor Authentication",
    emailCodeInfo: "Enter the 6-digit code sent to your email address.",
    verificationCode: "Verification Code",
    codePlaceholder: "123456",
    verifyAndLogin: "Verify and Login"
  });

  Object.assign(window.languages.ru, {
    title: "Transcendence - 2FA Подтверждение", 
    twoFactorAuth: "Двухфакторная аутентификация",
    emailCodeInfo: "Введите 6-значный код, отправленный на ваш email.",
    verificationCode: "Код подтверждения",
    codePlaceholder: "123456",
    verifyAndLogin: "Подтвердить и войти"
  });

  if (!window.currentLanguage) {
    window.currentLanguage = "tr";
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;
  app.innerHTML = `
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden flex items-center justify-center p-4 pt-30">
      <!-- Arka plan desenleri -->
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
      
      <!-- Dil Seçici -->
      <div class="absolute top-4 right-4 z-10">
        <div class="relative">
          <button id="languageToggle" class="bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg px-4 py-2 text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2">
            <span id="currentLangDisplay">TR</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" class="transition-transform duration-200">
              <path d="M6 9L1.5 4.5h9L6 9z"/>
            </svg>
          </button>
          <div id="languageOptions" class="absolute top-full right-0 mt-2 bg-black/90 backdrop-blur-lg border border-white/20 rounded-lg shadow-lg hidden overflow-hidden min-w-[150px]">
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-white/20 transition-colors duration-200 flex items-center gap-2" data-lang-code="tr">🇹🇷 Türkçe</button>
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-white/20 transition-colors duration-200 flex items-center gap-2" data-lang-code="en">🇺🇸 English</button>
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-white/20 transition-colors duration-200 flex items-center gap-2" data-lang-code="ru">🇷🇺 Русский</button>
          </div>
        </div>
      </div>

      <!-- Verify2FA Container -->
      <div class="relative z-10 w-full max-w-md">
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
          <!-- Başlık -->
          <div class="text-center mb-8">
            <h2 class="text-3xl font-bold text-white mb-2" data-lang="twoFactorAuth">İki Faktörlü Doğrulama</h2>
            <p class="text-blue-200 text-sm" data-lang="emailCodeInfo">
              E-posta adresinize gönderilen 6 haneli kodu girin.
            </p>
          </div>

          <!-- Form -->
          <form id="verifyForm" class="space-y-6">
            <!-- Code Input -->
            <div class="space-y-2">
              <label for="code" class="block text-sm font-medium text-white" data-lang="verificationCode">Doğrulama Kodu</label>
              <input 
                type="text" 
                id="code" 
                name="code" 
                data-lang-placeholder="codePlaceholder"
                placeholder="123456" 
                required 
                maxlength="6" 
                pattern="\\d{6}"
                class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-center text-2xl tracking-widest"
              >
            </div>

            <!-- Submit Button -->
            <button 
              type="submit" 
              class="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/25"
              data-lang="verifyAndLogin"
            >
              Doğrula ve Giriş Yap
            </button>

            <!-- Message Area -->
            <p id="message" class="text-center text-sm"></p>
          </form>
        </div>
      </div>
    </div>
  `;

  // Body class'ını temizle (Tailwind kullanıyoruz)
  document.body.className = '';

  // Dil güncelleme fonksiyonu
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title || "Transcendence - 2FA";
    
    // data-lang attribute'lu elementleri güncelle
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });

    // Placeholder'ları güncelle
    document.querySelectorAll("[data-lang-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-lang-placeholder")!;
      if (lang[key]) (el as HTMLInputElement).placeholder = lang[key];
    });

    // Mevcut dil göstergesini güncelle
    const currentLangDisplay = document.getElementById('currentLangDisplay');
    if (currentLangDisplay) {
      const langNames = { tr: 'TR', en: 'EN', ru: 'RU' };
      currentLangDisplay.textContent = langNames[window.currentLanguage as keyof typeof langNames] || 'TR';
    }
  }

  // Dil değiştirme fonksiyonları
  function changeLanguage(code: string) {
    window.currentLanguage = code;
    updateLanguageDisplay();
    
    // Dropdown'u gizle
    const dropdown = document.getElementById('languageOptions');
    if (dropdown) dropdown.classList.add('hidden');
  }

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();

  // Dil seçici event listeners
  const languageToggle = document.getElementById('languageToggle');
  const languageOptions = document.getElementById('languageOptions');
  
  if (languageToggle && languageOptions) {
    languageToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      languageOptions.classList.toggle('hidden');
    });

    // Dil seçeneklerini tıklama
    languageOptions.querySelectorAll('.language-option').forEach(option => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = option.getAttribute('data-lang-code')!;
        changeLanguage(code);
      });
    });

    // Dışarı tıklanıp dropdown kapatma
    document.addEventListener('click', () => {
      languageOptions.classList.add('hidden');
    });
  }

  const form = document.getElementById('verifyForm') as HTMLFormElement;
  const messageElement = document.getElementById('message') as HTMLParagraphElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = (document.getElementById('code') as HTMLInputElement).value;
    messageElement.textContent = '';
    messageElement.className = 'text-center text-sm';

    try {
      const Token = new token();
      const User = new user();
      // Backend'in /2fa/verify endpoint'ine istek atıyoruz
      const response = await fetch('/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Kod geçersiz veya süresi dolmuş.');
      }

      // BAŞARILI! Token'ı aldık.
      if (data.accessToken) {
        Token.setToken(data.accessToken); // accessToken'ı kalıcı olarak sakla
        localStorage.removeItem('emailFor2FA'); // Geçici kullanıcı adını temizle
        console.log("email: ", data.user.email);
        User.setUserId(data.user.user_id);
        User.setId(data.user.id);
        document.body.className = ''; // Stil class'ını temizle
        navigateTo('/'); // Ana sayfaya yönlendir
      } else {
        throw new Error('Token alınamadı. Lütfen tekrar deneyin.');
      }

    } catch (error: any) {
      messageElement.textContent = error.message;
      messageElement.className = 'text-center text-sm text-red-400';
    }
  });
}