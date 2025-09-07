import { navigateTo } from "../router";
import "../styles/LoginRegister.css"; // <-- ORTAK STİL DOSYAMIZI BURAYA DA IMPORT EDİYORUZ

export function RegisterPage() {
  const app = document.querySelector<HTMLDivElement>("#app")!;

  app.innerHTML = `
    <div class="login-container-modern">
      <h2>Hesap Oluştur</h2>
      <form id="registerForm">
        <div class="form-group-modern">
          <label for="username">Kullanıcı Adı</label>
          <input type="text" id="username" name="username" placeholder="Benzersiz bir kullanıcı adı seçin" required>
        </div>
        <div class="form-group-modern">
          <label for="email">E-posta</label>
          <input type="email" id="email" name="email" placeholder="E-posta adresiniz" required>
        </div>
        <div class="form-group-modern">
          <label for="password">Şifre</label>
          <input type="password" id="password" name="password" placeholder="••••••••" required>
        </div>
        <button type="submit" class="submit-btn-modern">Kayıt Ol</button>
        <p id="message" class="message-area-modern"></p>
      </form>

      <p style="margin-top: 1.5rem; color: rgba(255,255,255,0.6);">
        Zaten bir hesabın var mı? <a href="/login" style="color: #fff; font-weight: 500;">Giriş Yap</a>
      </p>
    </div>
  `;

  // Sayfanın body'sine modern temamızın class'ını ekliyoruz
  document.body.className = "modern-body";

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
