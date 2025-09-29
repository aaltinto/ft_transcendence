import { navigateTo } from "../router";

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
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative flex items-start justify-center p-4 pt-30">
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

      <!-- Register Container -->
      <div class="relative z-10 w-full max-w-md">
        <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700">
          <!-- Başlık -->
          <div class="text-center mb-8">
            <div class="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
              <svg class="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
              </svg>
            </div>
            <h2 class="text-2xl font-bold text-white mb-2" data-lang="createAccount">Hesap Oluştur</h2>
            <p class="text-gray-300 text-sm">Yeni hesabınızı oluşturun</p>
          </div>

          <!-- Form -->
          <form id="registerForm" class="space-y-6">
            <!-- Username Input -->
            <div class="space-y-2">
              <label for="username" class="block text-sm font-medium text-gray-200" data-lang="username">Kullanıcı Adı</label>
              <div class="relative">
                <input 
                  type="text" 
                  id="username" 
                  name="username" 
                  data-lang-placeholder="usernamePlaceholder"
                  placeholder="Benzersiz bir kullanıcı adı seçin" 
                  required
                  class="w-full px-4 py-3 pl-12 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-500"
                >
                <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Email Input -->
            <div class="space-y-2">
              <label for="email" class="block text-sm font-medium text-gray-200" data-lang="email">E-posta</label>
              <div class="relative">
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  data-lang-placeholder="emailPlaceholder"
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

            <!-- Submit Button -->
            <button 
              type="submit" 
              class="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              data-lang="registerButton"
            >
              Kayıt Ol
            </button>

            <!-- Message Area -->
            <p id="message" class="text-center text-sm"></p>
          </form>

          <!-- Login Link -->
          <div class="text-center mt-6">
            <span class="text-gray-300" data-lang="alreadyHaveAccount">Zaten bir hesabın var mı?</span>
            <a href="/login" data-link class="ml-2 text-blue-400 hover:text-blue-300 font-semibold transition-colors duration-200" data-lang="loginLink">Giriş Yap</a>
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
    messageElement.className = "text-center text-sm";

    const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;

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
        localStorage.setItem('emailFor2FA', email);
        navigateTo("/verify-2fa");
      }, 3000);
    } catch (error: any) {
      messageElement.textContent = error.message;
      messageElement.className = "text-center text-sm text-red-400";
    } finally {
    // Re-enable button and restore text
    submitBtn.disabled = false;
    submitBtn.innerHTML = window.languages[window.currentLanguage!].registerButton || "Kayıt Ol";
  }
});
}
