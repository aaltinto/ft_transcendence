import { navigateTo } from "../router";
import '../styles/LoginRegister.css';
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
    <!-- Dil Seçici -->
    <div class="language-selector-login">
      <button id="languageToggle" class="language-btn">
        <span id="currentLangDisplay">TR</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 9L1.5 4.5h9L6 9z"/>
        </svg>
      </button>
      <div id="languageOptions" class="language-dropdown hidden">
        <button class="language-option" data-lang-code="tr">🇹🇷 Türkçe</button>
        <button class="language-option" data-lang-code="en">🇺🇸 English</button>
        <button class="language-option" data-lang-code="ru">🇷🇺 Русский</button>
      </div>
    </div>

    <div class="login-container-modern">
      <h2 data-lang="loginWelcome">Hoş Geldiniz</h2>
      <form id="loginForm">
        <div class="form-group-modern">
          <label for="email">Email</label>
          <input type="text" id="email" name="email" placeholder="Email" required>
        </div>
        <div class="form-group-modern">
          <label for="password" data-lang="password">Şifre</label>
          <input type="password" id="password" name="password" placeholder="••••••••" required>
        </div>
        <button type="button" id="forgotPasswordBtn" class="forgot-password-btn-modern">
          Şifreni mi unuttun?
        </button>
        <button type="submit" class="submit-btn-modern" data-lang="loginButton">Giriş Yap</button>
        <p id="message" class="message-area-modern"></p>
      </form>

      <div class="divider-modern">
        <span data-lang="orText">Veya</span>
      </div>

      <a href="/auth/login/google" class="google-btn-modern">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"></path></svg>
        <span data-lang="googleLogin">Google ile Giriş Yap</span>
      </a>
      <p style="margin-top: 1.5rem; color: rgba(255,255,255,0.6);">
        <span data-lang="noAccountText">Hesabın yok mu?</span> <a href="/register" data-link style="color: #fff; font-weight: 500;" data-lang="signUpLink">Kayıt Ol</a>
      </p>
    </div>
  `;

  // Sayfanın body'sine yeni class'ımızı ekliyoruz
  document.body.className = 'modern-body';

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
  messageElement.className = 'message-area-modern';

  // Get the submit button
  const submitBtn = form.querySelector('.submit-btn-modern') as HTMLButtonElement;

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
      User.setUsername(data.user.username);
      User.setId(data.user.id);
      Token.setToken(data.accessToken);
      document.body.className = '';
      navigateTo('/');
    }

  } catch (error: any) {
    messageElement.textContent = error.message;
    messageElement.classList.add('error-message');
  } finally {
    // Re-enable button and restore text
    submitBtn.disabled = false;
    submitBtn.innerHTML = window.languages[window.currentLanguage!].loginButton || "Giriş Yap";
  }
});
}