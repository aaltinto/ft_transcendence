import { qs } from "../utils/qs";
import { navigateTo } from "../router";
import { i18n } from "../utils/i18n";

export function ForgotPassword() {
  const app = qs("#app")!;

  // Initialize i18n if not already done
  if (!window.i18n) {
    window.i18n = i18n;
  }

  document.title = i18n.t('forgotPasswordTitle');

  app.innerHTML = `
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative flex items-start justify-center p-4 pt-24 overflow-hidden">
      <!-- Ana İçerik -->
      <div class="w-full max-w-md relative z-10">
        <div class="bg-gray-800/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-gray-700 hover:border-gray-600 transition-all duration-300">
          <!-- Başlık -->
          <div class="text-center mb-8">
            <div class="w-20 h-20 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/30 shadow-lg">
              <svg class="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path>
              </svg>
            </div>
            <h2 class="text-3xl font-bold text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent" data-i18n="forgotPasswordTitle">Şifremi Unuttum</h2>
            <p class="text-gray-300 text-base" data-i18n="forgotPasswordSubtitle">Hesabınızla ilişkili e-posta adresini girin</p>
          </div>

          <!-- İçerik -->
          <div id="content">
            <div class="bg-blue-900/30 rounded-lg p-4 mb-6 border border-blue-500/30">
              <div class="flex items-start gap-3">
                <div class="w-5 h-5 text-blue-400 mt-0.5">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
                  </svg>
                </div>
                <p class="text-blue-200 text-sm" data-i18n="forgotPasswordInfo">Şifrenizi sıfırlamak için e-posta adresinizi girin.</p>
              </div>
            </div>
            
            <!-- Form -->
            <form id="findAccount" class="space-y-6">
              <!-- Email Input -->
              <div class="space-y-3">
                <label for="email" class="block text-sm font-semibold text-gray-200 mb-2" data-i18n="emailAddress">
                  E-posta Adresi
                </label>
                <div class="relative group">
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    data-i18n-placeholder="emailPlaceholder"
                    placeholder="ornek@email.com" 
                    required
                    class="w-full px-4 py-4 pl-14 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover:border-gray-500 hover:bg-gray-700/70 group-hover:shadow-lg"
                  >
                  <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors duration-200">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 group shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <span id="btnText" class="flex items-center gap-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                  </svg>
                  <span data-i18n="continueButton">Devam Et</span>
                </span>
                <span id="spinner" class="hidden">
                  <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                  </svg>
                </span>
              </button>

              <!-- Message Area -->
              <p id="message" class="text-center text-sm font-medium"></p>
            </form>
          </div>

          <!-- Back Button -->
          <div class="mt-8 text-center">
            <button 
              id="backToLogin" 
              class="text-gray-400 hover:text-white font-semibold transition-all duration-300 flex items-center justify-center gap-3 group bg-gray-800/50 hover:bg-gray-700/50 px-6 py-3 rounded-xl border border-gray-600 hover:border-gray-500"
            >
              <svg class="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              <span data-i18n="backToLogin">Giriş Sayfasına Dön</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Body class'ını temizle (Tailwind kullanıyoruz)
  document.body.className = '';

  // Language update function
  function updateLanguageDisplay() {
    document.title = i18n.t('forgotPasswordTitle');
    i18n.updateDOM();
  }

  // Listen for language changes
  window.addEventListener('languageChanged', () => {
    if (window.location.pathname === '/forgot-password') {
      updateLanguageDisplay();
    }
  });

  updateLanguageDisplay(); // Initial update

  const backToLoginBtn = document.getElementById("backToLogin");
  if (backToLoginBtn) {
    backToLoginBtn.addEventListener("click", () => {
      navigateTo("/login");
    });
  }

  const content = qs("#content");
  const findAccount = document.getElementById("findAccount") as HTMLFormElement;
  const messageElement = document.getElementById(
    "message"
  ) as HTMLParagraphElement;
  const submitBtn = findAccount?.querySelector(
    'button[type="submit"]'
  ) as HTMLButtonElement;
  const btnText = findAccount?.querySelector("#btnText") as HTMLSpanElement;
  const spinner = findAccount?.querySelector("#spinner") as HTMLSpanElement;

  if (findAccount && content) {
    findAccount.addEventListener("submit", async (e) => {
      e.preventDefault();
      messageElement.textContent = "";
      btnText.classList.add("hidden");
      spinner.classList.remove("hidden");
      submitBtn.disabled = true;

      const email = (document.getElementById("email") as HTMLInputElement)
        .value;
      try {
        const response = await fetch(`/auth/forgot-my-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email }),
        });
        const text = await response.text();
        // Hide spinner
        btnText.classList.remove("hidden");
        spinner.classList.add("hidden");
        submitBtn.disabled = false;

        if (!text) {
          console.log("Empty answer from server. Please try again later");
          messageElement.textContent = i18n.t('emptyServerResponse');
          return;
        }
        const data = await JSON.parse(text);
        if (!response.ok) {
          console.log(data.error);
          messageElement.textContent = data.error;
          return;
        }
        submitBtn.classList.add("hidden");
        messageElement.textContent = data.message;
        sessionStorage.setItem("emailForPasswordReset", data.email);

        setTimeout(() => {
          content.innerHTML = `
            <!-- Bilgi Kutusu -->
            <div class="bg-green-900/30 rounded-xl p-6 mb-8 border border-green-500/30 shadow-lg">
              <div class="flex items-start gap-4">
                <div class="w-6 h-6 text-green-400 mt-1">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
                <div>
                  <p class="text-green-200 text-base font-medium" data-i18n="resetPasswordInfo">${i18n.t('resetPasswordInfo')}</p>
                  <p class="text-green-300 text-sm mt-1" data-i18n="checkEmailCode">${i18n.t('checkEmailCode')}</p>
                </div>
              </div>
            </div>
            
            <form id="resetPassword" class="space-y-6">
              <!-- New Password Input -->
              <div class="space-y-3">
                <label for="password" class="block text-sm font-semibold text-gray-200 mb-2" data-i18n="newPassword">
                  ${i18n.t('newPassword')}
                </label>
                <div class="relative group">
                  <input 
                    type="password" 
                    id="password" 
                    name="password" 
                    data-i18n-placeholder="newPasswordPlaceholder"
                    placeholder="${i18n.t('newPasswordPlaceholder')}" 
                    required
                    class="w-full px-4 py-4 pl-14 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover:border-gray-500 hover:bg-gray-700/70 group-hover:shadow-lg"
                  >
                  <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-green-400 transition-colors duration-200">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                    </svg>
                  </div>
                </div>
              </div>
              
              <!-- Code Input -->
              <div class="space-y-3">
                <label for="code" class="block text-sm font-semibold text-gray-200 mb-2" data-i18n="verificationCode">
                  ${i18n.t('verificationCode')}
                </label>
                <div class="relative group">
                  <input 
                    type="text" 
                    id="code" 
                    name="code" 
                    data-i18n-placeholder="verificationCodePlaceholder"
                    placeholder="${i18n.t('verificationCodePlaceholder')}" 
                    required
                    class="w-full px-4 py-4 pl-14 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 text-center text-lg tracking-widest hover:border-gray-500 hover:bg-gray-700/70 group-hover:shadow-lg"
                  >
                  <div class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-green-400 transition-colors duration-200">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                </div>
              </div>
              
              <!-- Submit Button -->
              <button 
                type="submit" 
                class="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 group shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <span data-i18n="resetPassword">${i18n.t('resetPassword')}</span>
              </button>
              
              <!-- Message Area -->
              <p id="message" class="text-center text-sm font-medium"></p>
            </form>`;

          const resetForm = document.getElementById(
            "resetPassword"
          ) as HTMLFormElement;
          const resetMessage = resetForm?.querySelector(
            "#message"
          ) as HTMLParagraphElement;

          if (resetForm) {
            resetForm.addEventListener("submit", async (e) => {
              e.preventDefault();
              resetMessage.textContent = "";
              const password = (
                document.getElementById("password") as HTMLInputElement
              ).value;
              const code = (document.getElementById("code") as HTMLInputElement)
                .value;
              const email = sessionStorage.getItem("emailForPasswordReset");
              try {
                const response = await fetch(`/auth/change-password`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email, new_passwd: password, code }),
                });
                const text = await response.text();
                const data = JSON.parse(text);
                if (!response.ok) {
                  resetMessage.textContent =
                    data.error || "Error resetting password";
                  return;
                }
                resetMessage.textContent =
                  data.message || i18n.t('resetPasswordSuccess');
                setTimeout(() => {
                  navigateTo('/login');
                }, 2000);
              } catch (err) {
                console.log('Error:',err);
                resetMessage.textContent = i18n.t('unexpectedError');
              }
            });
          }
        }, 2000);
      } catch (err) {
        // Hide spinner
        btnText.classList.remove("hidden");
        spinner.classList.add("hidden");
        submitBtn.disabled = false;
        console.log("Error:", err);
        messageElement.textContent = i18n.t('unexpectedError');
      }
    });
  }
}
