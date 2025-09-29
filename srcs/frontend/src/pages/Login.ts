import { navigateTo } from "../router";
import user from "../utils/user";
import token from "../utils/token";
import { qs } from "../utils/qs";

const User = new user();
const Token = new token();

export function LoginPage() {
  const app = document.querySelector<HTMLDivElement>('#app')!;
  
  // Login sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Login sayfası çevirileri
  Object.assign(window.languages.tr, {
    title: "Transcendence - Giriş",
    loginWelcome: "Hoş Geldiniz",
    username: "Kullanıcı Adı",
    usernamePlaceholder: "Kullanıcı adınızı girin",
    password: "Şifre",
    loginButton: "Giriş Yap",
    orText: "Veya",
    googleLogin: "Google ile Giriş Yap",
    noAccountText: "Hesabın yok mu?",
    signUpLink: "Kayıt Ol"
  });

  Object.assign(window.languages.en, {
    title: "Transcendence - Login",
    loginWelcome: "Welcome",
    username: "Username",
    usernamePlaceholder: "Enter your username",
    password: "Password",
    loginButton: "Login",
    orText: "Or",
    googleLogin: "Sign in with Google",
    noAccountText: "Don't have an account?",
    signUpLink: "Sign Up"
  });

  Object.assign(window.languages.ru, {
    title: "Transcendence - Вход",
    loginWelcome: "Добро пожаловать",
    username: "Имя пользователя",
    usernamePlaceholder: "Введите ваше имя пользователя",
    password: "Пароль",
    loginButton: "Войти",
    orText: "Или",
    googleLogin: "Войти через Google",
    noAccountText: "Нет аккаунта?",
    signUpLink: "Зарегистрироваться"
  });

  if (!window.currentLanguage) {
    window.currentLanguage = localStorage.getItem('language') || "tr";
  }
  
  app.innerHTML = `
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative flex items-start justify-center p-4 pt-24">
      <!-- Basit Oyun Elementleri -->
      <div class="absolute top-20 left-10 text-2xl opacity-20 animate-pulse">🏓</div>
      <div class="absolute bottom-20 right-10 text-xl opacity-15 animate-bounce" style="animation-delay: 1s;">🎮</div>
      
      <!-- Dil Seçici -->
      <div class="absolute top-4 right-4 z-10">
        <div class="relative">
          <button id="languageToggle" class="bg-gray-800/90 backdrop-blur-sm border border-gray-600 rounded-lg px-4 py-2 text-white hover:bg-gray-700/90 transition-all duration-300 flex items-center gap-2">
            <span id="currentLangDisplay">TR</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" class="transition-transform duration-200">
              <path d="M6 9L1.5 4.5h9L6 9z"/>
            </svg>
          </button>
          <div id="languageOptions" class="absolute top-full right-0 mt-2 bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-lg shadow-lg hidden overflow-hidden min-w-[150px]">
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-gray-700/50 transition-colors duration-200 flex items-center gap-2" data-lang-code="tr">🇹🇷 Türkçe</button>
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-gray-700/50 transition-colors duration-200 flex items-center gap-2" data-lang-code="en">🇺🇸 English</button>
            <button class="language-option w-full text-left px-4 py-2 text-white hover:bg-gray-700/50 transition-colors duration-200 flex items-center gap-2" data-lang-code="ru">🇷🇺 Русский</button>
          </div>
        </div>
      </div>

      <!-- Login Container -->
      <div class="relative z-10 w-full max-w-md">
        <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700">
          <!-- Başlık -->
          <div class="text-center mb-8">
            <div class="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
              <svg class="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
              </svg>
            </div>
            <h2 class="text-2xl font-bold text-white mb-2" data-lang="loginWelcome">Hoş Geldiniz</h2>
            <p class="text-gray-300 text-sm">Hesabınıza giriş yapın</p>
          </div>

          <!-- Form -->
          <form id="loginForm" class="space-y-6">
            <!-- Email Input -->
            <div class="space-y-2">
              <label for="email" class="block text-sm font-medium text-gray-200">Email</label>
              <div class="relative">
                <input 
                  type="text" 
                  id="email" 
                  name="email" 
                  placeholder="ornek@email.com" 
                  required
                  class="w-full px-4 py-3 pl-12 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-500"
                >
                <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Password Input -->
            <div class="space-y-2">
              <label for="password" class="block text-sm font-medium text-gray-200" data-lang="password">Şifre</label>
              <div class="relative">
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  required
                  class="w-full px-4 py-3 pl-12 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-500"
                >
                <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Forgot Password -->
            <div class="text-right">
              <button type="button" id="forgotPasswordBtn" class="text-sm text-blue-400 hover:text-blue-300 transition-colors duration-200">
                Şifreni mi unuttun?
              </button>
            </div>

            <!-- Submit Button -->
            <button 
              type="submit" 
              class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              data-lang="loginButton"
            >
              Giriş Yap
            </button>

            <!-- Message Area -->
            <p id="message" class="text-center text-sm"></p>
          </form>

          <!-- Divider -->
          <div class="relative my-8">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-600"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-4 bg-gray-800 text-gray-300" data-lang="orText">veya</span>
            </div>
          </div>

          <!-- Google Login Button -->
          <a 
            href="/auth/login/google" 
            class="w-full bg-gray-700/50 hover:bg-gray-600/50 border border-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-3"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span data-lang="googleLogin">Google ile Giriş Yap</span>
          </a>

          <!-- Sign Up Link -->
          <div class="text-center mt-6">
            <span class="text-gray-300" data-lang="noAccountText">Hesabın yok mu?</span>
            <a href="/register" data-link class="ml-2 text-blue-400 hover:text-blue-300 font-semibold transition-colors duration-200" data-lang="signUpLink">Kayıt Ol</a>
          </div>
        </div>
      </div>
    </div>
  `;

  // Body class'ını temizle (Tailwind kullanıyoruz)
  document.body.className = '';

  // Dil güncelleme fonksiyonu
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title || "Transcendence - Login";
    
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

  const form = document.getElementById('loginForm') as HTMLFormElement;
  const messageElement = document.getElementById('message') as HTMLParagraphElement;

   qs('#forgotPasswordBtn').addEventListener("click", async (e) => {
    e.preventDefault();
    navigateTo('/forgot-my-password');
  });

  form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = (document.getElementById('email') as HTMLInputElement).value;
  const password = (document.getElementById('password') as HTMLInputElement).value;
  messageElement.textContent = '';
  messageElement.className = 'text-center text-sm';

  // Get the submit button
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;

  // Disable button and show spinner
  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <span class="flex items-center justify-center">
      <svg class="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
      </svg>
      <span>Giriş Yapılıyor...</span>
    </span>
  `;

  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const responseText = await response.text();
    if (!responseText) {
      throw new Error('Sunucudan boş yanıt alındı.');
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse hatası:', responseText);
      throw new Error('Sunucudan geçersiz yanıt alındı.');
    }

    if (!response.ok) {
      throw new Error(data.error || 'Giriş işlemi başarısız.');
    }
    
    if (data.message && data.message.includes("Verification message send")) {
      localStorage.setItem('emailFor2FA', email);
      document.body.className = '';
      navigateTo('/verify-2fa');
      return; 
    }

    if (data.accessToken) {
      User.setUserId(data.user.user_id);
      User.setId(data.user.id);
      Token.setToken(data.accessToken);
      document.body.className = '';
      navigateTo('/');
    }

  } catch (error: any) {
    messageElement.textContent = error.message;
    messageElement.className = 'text-center text-sm text-red-400';
  } finally {
    // Re-enable button and restore text
    submitBtn.disabled = false;
    submitBtn.innerHTML = window.languages[window.currentLanguage!].loginButton || "Giriş Yap";
  }
});
}