(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))s(e);new MutationObserver(e=>{for(const r of e)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function o(e){const r={};return e.integrity&&(r.integrity=e.integrity),e.referrerPolicy&&(r.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?r.credentials="include":e.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(e){if(e.ep)return;e.ep=!0;const r=o(e);fetch(e.href,r)}})();function c(){const t=document.querySelector("#app");t.innerHTML=`
        <h1>HOME PAGE</h1>
        <p>SUCCESS LOGIN</p>
        <button id='logoutButton'>CLOSE</button>
        `,document.getElementById("logoutButton")?.addEventListener("click",()=>{localStorage.removeItem("authToken"),d("/login")})}function u(){const t=document.querySelector("#app");t.innerHTML=`
    <div class="login-container-modern">
      <h2>Hoş Geldiniz</h2>
      <form id="loginForm">
        <div class="form-group-modern">
          <label for="username">Kullanıcı Adı</label>
          <input type="text" id="username" name="username" placeholder="Kullanıcı adınızı girin" required>
        </div>
        <div class="form-group-modern">
          <label for="password">Şifre</label>
          <input type="password" id="password" name="password" placeholder="••••••••" required>
        </div>
        <button type="submit" class="submit-btn-modern">Giriş Yap</button>
        <p id="message" class="message-area-modern"></p>
      </form>

      <div class="divider-modern">
        <span>Veya</span>
      </div>

      <a href="/auth/login/google" class="google-btn-modern">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"></path></svg>
        <span>Google ile Giriş Yap</span>
      </a>
      <p style="margin-top: 1.5rem; color: rgba(255,255,255,0.6);">
        Hesabın yok mu? <a href="/register" style="color: #fff; font-weight: 500;">Kayıt Ol</a>
      </p>
    </div>
  `,document.body.className="modern-body";const n=document.getElementById("loginForm"),o=document.getElementById("message");n.addEventListener("submit",async s=>{s.preventDefault();const e=document.getElementById("username").value,r=document.getElementById("password").value;o.textContent="",o.className="message-area-modern";try{const a=await fetch("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:e,password:r})}),i=await a.json();if(!a.ok)throw new Error(i.error||"Giriş işlemi başarısız.");if(i.message&&i.message.includes("Verification message send")){sessionStorage.setItem("usernameFor2FA",e),d("/verify-2fa");return}i.token&&(localStorage.setItem("authToken",i.token),document.body.className="",d("/"))}catch(a){o.textContent=a.message,o.classList.add("error-message")}})}function p(){const t=document.querySelector("#app");t.innerHTML="<h1>404 - Sayfa Bulunamadı</h1>"}function g(){const t=document.querySelector("#app");t.innerHTML=`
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
  `,document.body.className="modern-body";const n=document.getElementById("registerForm"),o=document.getElementById("message");n.addEventListener("submit",async s=>{s.preventDefault();const e=document.getElementById("username").value,r=document.getElementById("email").value,a=document.getElementById("password").value;o.textContent="",o.className="message-area-modern";try{const i=await fetch("/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:e,email:r,password:a})}),m=await i.json();if(!i.ok)throw new Error(m.error||"Kayıt işlemi başarısız.");o.textContent="Kayıt başarılı! Lütfen giriş yapın.",o.classList.add("success-message"),setTimeout(()=>{d("/login")},3e3)}catch(i){o.textContent=i.message,o.classList.add("error-message")}})}function f(){const t=sessionStorage.getItem("usernameFor2FA");if(!t){d("/login");return}const n=document.querySelector("#app");n.innerHTML=`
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
  `,document.body.className="modern-body";const o=document.getElementById("verifyForm"),s=document.getElementById("message");o.addEventListener("submit",async e=>{e.preventDefault();const r=document.getElementById("code").value;s.textContent="",s.className="message-area-modern";try{const a=await fetch("/auth/2fa/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:t,code:r})}),i=await a.json();if(!a.ok)throw new Error(i.error||"Kod geçersiz veya süresi dolmuş.");localStorage.setItem("authToken",i.token),sessionStorage.removeItem("usernameFor2FA"),document.body.className="",d("/")}catch(a){s.textContent=a.message,s.classList.add("error-message")}})}const h=[{path:"/",component:c,requiresAuth:!0},{path:"/login",component:u,requiresAuth:!1},{path:"/register",component:g,requiresAuth:!1},{path:"/verify-2fa",component:f,requiresAuth:!1}];function d(t){window.location.pathname!==t&&(window.history.pushState({},"",t),l())}function l(){const t=window.location.pathname,n=localStorage.getItem("authToken")!==null,o=h.find(s=>s.path===t);if(!o){p();return}if(n&&(t==="/login"||t==="/register")){d("/");return}if(!n&&o.requiresAuth){d("/login");return}o.component()}window.addEventListener("popstate",l);document.addEventListener("DOMContentLoaded",()=>{document.body.addEventListener("click",t=>{const n=t.target;n.matches("[href]")&&n.closest("a")&&(t.preventDefault(),d(n.closest("a").getAttribute("href")))}),l()});
