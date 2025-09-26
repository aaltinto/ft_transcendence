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
    window.currentLanguage = "tr";
  }

  app.innerHTML = `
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
  }

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();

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
        localStorage.setItem('usernameFor2FA', username);
        navigateTo("/verify-2fa");
      }, 3000);
    } catch (error: any) {
      messageElement.textContent = error.message;
      messageElement.classList.add("error-message");
    }
  });
}
