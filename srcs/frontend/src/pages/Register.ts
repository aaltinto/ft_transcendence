import { navigateTo } from "../router";
import "../styles/LoginRegister.css"; // <-- ORTAK STİL DOSYAMIZI BURAYA DA IMPORT EDİYORUZ

export function RegisterPage() {
  const app = document.querySelector<HTMLDivElement>("#app")!;

  // Register sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Register sayfası çevirileri
  Object.assign(window.languages.tr, {
    title: "Transcendence - Kayıt",
    createAccount: "Hesap Oluştur",
    username: "Kullanıcı Adı",
    usernamePlaceholder: "Benzersiz bir kullanıcı adı seçin",
    email: "E-posta",
    emailPlaceholder: "E-posta adresiniz",
    password: "Şifre",
    registerButton: "Kayıt Ol",
    alreadyHaveAccount: "Zaten bir hesabın var mı?",
    loginLink: "Giriş Yap"
  });

  Object.assign(window.languages.en, {
    title: "Transcendence - Register",
    createAccount: "Create Account",
    username: "Username",
    usernamePlaceholder: "Choose a unique username",
    email: "Email",
    emailPlaceholder: "Your email address",
    password: "Password",
    registerButton: "Sign Up",
    alreadyHaveAccount: "Already have an account?",
    loginLink: "Login"
  });

  Object.assign(window.languages.ru, {
    title: "Transcendence - Регистрация",
    createAccount: "Создать аккаунт",
    username: "Имя пользователя",
    usernamePlaceholder: "Выберите уникальное имя пользователя",
    email: "Электронная почта",
    emailPlaceholder: "Ваш адрес электронной почты",
    password: "Пароль",
    registerButton: "Зарегистрироваться",
    alreadyHaveAccount: "Уже есть аккаунт?",
    loginLink: "Войти"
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
      <h2 data-lang="createAccount">Hesap Oluştur</h2>
      <form id="registerForm">
        <div class="form-group-modern">
          <label for="username" data-lang="username">Kullanıcı Adı</label>
          <input type="text" id="username" name="username" data-lang-placeholder="usernamePlaceholder" placeholder="Benzersiz bir kullanıcı adı seçin" required>
        </div>
        <div class="form-group-modern">
          <label for="email" data-lang="email">E-posta</label>
          <input type="email" id="email" name="email" data-lang-placeholder="emailPlaceholder" placeholder="E-posta adresiniz" required>
        </div>
        <div class="form-group-modern">
          <label for="password" data-lang="password">Şifre</label>
          <input type="password" id="password" name="password" placeholder="••••••••" required>
        </div>
        <button type="submit" class="submit-btn-modern" data-lang="registerButton">Kayıt Ol</button>
        <p id="message" class="message-area-modern"></p>
      </form>

      <p style="margin-top: 1.5rem; color: rgba(255,255,255,0.6);">
        <span data-lang="alreadyHaveAccount">Zaten bir hesabın var mı?</span> <a href="/login" data-link style="color: #fff; font-weight: 500;" data-lang="loginLink">Giriş Yap</a>
      </p>
    </div>
  `;

  // Sayfanın body'sine modern temamızın class'ını ekliyoruz
  document.body.className = "modern-body";

  // Dil güncelleme fonksiyonu
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title || "Transcendence - Register";
    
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

  const form = document.getElementById("registerForm") as HTMLFormElement;
  const messageElement = document.getElementById(
    "message"
  ) as HTMLParagraphElement;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = (document.getElementById("username") as HTMLInputElement)
      .value;
    const email = (document.getElementById("email") as HTMLInputElement).value;
    const password = (document.getElementById("password") as HTMLInputElement)
      .value;
    messageElement.textContent = "";
    messageElement.className = "message-area-modern";

    const submitBtn = form.querySelector('.submit-btn-modern') as HTMLButtonElement;

  // Disable button and show spinner
  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <span class="flex items-center justify-center">
      <svg class="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
      </svg>
      <span>Kayıt Yapılıyor...</span>
    </span>
  `;

    try {
      const response = await fetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      // Response body'nin boş olup olmadığını kontrol et
      const responseText = await response.text();
      if (!responseText) {
        throw new Error("Sunucudan boş yanıt alındı.");
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse hatası:", responseText);
        throw new Error("Sunucudan geçersiz yanıt alındı.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Kayıt işlemi başarısız.");
      }

      messageElement.textContent = "Kayıt başarılı! Gelen kodu doğrulayın.";
      messageElement.classList.add("success-message");

      setTimeout(() => {
        localStorage.setItem('emailFor2FA', username);
        navigateTo("/verify-2fa");
      }, 3000);
    } catch (error: any) {
      messageElement.textContent = error.message;
      messageElement.classList.add("error-message");
    } finally {
    // Re-enable button and restore text
    submitBtn.disabled = false;
    submitBtn.innerHTML = window.languages[window.currentLanguage!].loginButton || "Giriş Yap";
  }
});
}
