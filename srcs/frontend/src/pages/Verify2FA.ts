import { navigateTo } from "../router";
import token from "../utils/token"
import user from "../utils/user"
import '../styles/LoginRegister.css'; 

export function Verify2FAPage() {
  // Login sayfasından buraya yönlendirilirken sakladığımız kullanıcı adını alıyoruz
  const username = localStorage.getItem('usernameFor2FA');
  if (!username) {
    // Eğer bir şekilde kullanıcı adı olmadan bu sayfaya gelinirse, login'e geri yolla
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
      <h2 data-lang="twoFactorAuth">İki Faktörlü Doğrulama</h2>
      <p style="color: rgba(255,255,255,0.7); margin-bottom: 2rem; font-size: 0.9rem;" data-lang="emailCodeInfo">
        E-posta adresinize gönderilen 6 haneli kodu girin.
      </p>
      <form id="verifyForm">
        <div class="form-group-modern">
          <label for="code" data-lang="verificationCode">Doğrulama Kodu</label>
          <input type="text" id="code" name="code" data-lang-placeholder="codePlaceholder" placeholder="123456" required maxlength="6" pattern="\\d{6}">
        </div>
        <button type="submit" class="submit-btn-modern" data-lang="verifyAndLogin">Doğrula ve Giriş Yap</button>
        <p id="message" class="message-area-modern"></p>
      </form>
    </div>
  `;

  document.body.className = 'modern-body';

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
    messageElement.className = 'message-area-modern';

    try {
      const Token = new token();
      const User = new user();
      // Backend'in /2fa/verify endpoint'ine istek atıyoruz
      const response = await fetch('/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Kod geçersiz veya süresi dolmuş.');
      }

      // BAŞARILI! Token'ı aldık.
      if (data.accessToken) {
        Token.setToken(data.accessToken); // accessToken'ı kalıcı olarak sakla
        localStorage.removeItem('usernameFor2FA'); // Geçici kullanıcı adını temizle
        console.log("username: ", data.user.username);
        User.setUsername(data.user.username);
        User.setId(data.user.id);
        document.body.className = ''; // Stil class'ını temizle
        navigateTo('/'); // Ana sayfaya yönlendir
      } else {
        throw new Error('Token alınamadı. Lütfen tekrar deneyin.');
      }

    } catch (error: any) {
      messageElement.textContent = error.message;
      messageElement.classList.add('error-message');
    }
  });
}