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

  const app = document.querySelector<HTMLDivElement>('#app')!;
  app.innerHTML = `
    <div class="login-container-modern">
      <h2>İki Faktörlü Doğrulama</h2>
      <p style="color: rgba(255,255,255,0.7); margin-bottom: 2rem; font-size: 0.9rem;">
        E-posta adresinize gönderilen 6 haneli kodu girin.
      </p>
      <form id="verifyForm">
        <div class="form-group-modern">
          <label for="code">Doğrulama Kodu</label>
          <input type="text" id="code" name="code" placeholder="123456" required maxlength="6" pattern="\\d{6}">
        </div>
        <button type="submit" class="submit-btn-modern">Doğrula ve Giriş Yap</button>
        <p id="message" class="message-area-modern"></p>
      </form>
    </div>
  `;

  document.body.className = 'modern-body';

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