(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function i(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(a){if(a.ep)return;a.ep=!0;const r=i(a);fetch(a.href,r)}})();function b(){const o=document.querySelector("#app");o.innerHTML=`
        <h1>HOME PAGE</h1>
        <p>SUCCESS LOGIN</p>
        <button id='logoutButton'>CLOSE</button>
        `,document.getElementById("logoutButton")?.addEventListener("click",()=>{localStorage.removeItem("authToken"),u("/login")})}function w(){const o=document.querySelector("#app");o.innerHTML=`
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
  `,document.body.className="modern-body";const t=document.getElementById("loginForm"),i=document.getElementById("message");t.addEventListener("submit",async s=>{s.preventDefault();const a=document.getElementById("username").value,r=document.getElementById("password").value;i.textContent="",i.className="message-area-modern";try{const l=await fetch("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:a,password:r})}),d=await l.text();if(!d)throw new Error("Sunucudan boş yanıt alındı.");let c;try{c=JSON.parse(d)}catch{throw console.error("JSON parse hatası:",d),new Error("Sunucudan geçersiz yanıt alındı.")}if(!l.ok)throw new Error(c.error||"Giriş işlemi başarısız.");if(c.message&&c.message.includes("Verification message send")){sessionStorage.setItem("usernameFor2FA",a),u("/verify-2fa");return}c.token&&(localStorage.setItem("authToken",c.token),document.body.className="",u("/"))}catch(l){i.textContent=l.message,i.classList.add("error-message")}})}function f(){const o=document.querySelector("#app");o.innerHTML="<h1>404 - Sayfa Bulunamadı</h1>"}function v(){const o=document.querySelector("#app");o.innerHTML=`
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
  `,document.body.className="modern-body";const t=document.getElementById("registerForm"),i=document.getElementById("message");t.addEventListener("submit",async s=>{s.preventDefault();const a=document.getElementById("username").value,r=document.getElementById("email").value,l=document.getElementById("password").value;i.textContent="",i.className="message-area-modern";try{const d=await fetch("/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:a,email:r,password:l})}),c=await d.text();if(!c)throw new Error("Sunucudan boş yanıt alındı.");let e;try{e=JSON.parse(c)}catch{throw console.error("JSON parse hatası:",c),new Error("Sunucudan geçersiz yanıt alındı.")}if(!d.ok)throw new Error(e.error||"Kayıt işlemi başarısız.");i.textContent="Kayıt başarılı! Lütfen giriş yapın.",i.classList.add("success-message"),setTimeout(()=>{u("/login")},3e3)}catch(d){i.textContent=d.message,i.classList.add("error-message")}})}function y(){const o=sessionStorage.getItem("usernameFor2FA");if(!o){u("/login");return}const t=document.querySelector("#app");t.innerHTML=`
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
  `,document.body.className="modern-body";const i=document.getElementById("verifyForm"),s=document.getElementById("message");i.addEventListener("submit",async a=>{a.preventDefault();const r=document.getElementById("code").value;s.textContent="",s.className="message-area-modern";try{const l=await fetch("/auth/2fa/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:o,code:r})}),d=await l.json();if(!l.ok)throw new Error(d.error||"Kod geçersiz veya süresi dolmuş.");localStorage.setItem("authToken",d.token),sessionStorage.removeItem("usernameFor2FA"),document.body.className="",u("/")}catch(l){s.textContent=l.message,s.classList.add("error-message")}})}function x(){const o=document.querySelector("#app");window.languages||(window.languages={tr:{title:"Transcendence - Dashboard",welcome:"🎉 HOŞ GELDİN",online:"Çevrimiçi",quickActions:"Hızlı İşlemler",profile:"Profil",friends:"Arkadaşlar",settings:"Ayarlar",help:"Yardım",languageOptions:"Dil Seçenekleri",logout:"Çıkış Yap",dashboard:"Dashboard",gameCenter:"Oyun Merkezi",welcomeTitle:"🎮 Oyun Merkezine Hoş Geldin!",welcomeSubtitle:"En eğlenceli pinpon deneyimi için hazır mısın?",classicPong:"Klasik Pong",classicPongDesc:"Nostaljik pinpon oyununu oyna",startGame:"Oyuna Başla",multiplayer:"Çok Oyunculu",multiplayerDesc:"Arkadaşlarınla pinpon oyna",joinRoom:"Odaya Katıl",tournament:"Turnuva",tournamentDesc:"Şampiyonluk için yarış",joinTournament:"Turnuvaya Katıl",chat:"Sohbet",chatDesc:"Diğer oyuncularla sohbet et",openChat:"Sohbeti Aç",myStats:"İstatistiklerim",totalGames:"Toplam Oyun",won:"Kazanılan",lost:"Kaybedilen",winRate:"Kazanma Oranı",leaderboard:"Lider Tablosu",recentGames:"Son Oyunlar",showMore:"Daha Fazla Göster",showLess:"Daha Az Göster",won_status:"Kazandın!",lost_status:"Kaybettin",vsComputer:"vs. ComputerAI",vsPongMaster:"vs. PongMaster",vsQuickHit:"vs. QuickHit",theme:"Tema",themeOptions:"Tema Seçenekleri",defaultTheme:"Varsayılan",nightTheme:"Gece",dayTheme:"Gündüz"},en:{title:"Transcendence - Dashboard",welcome:"🎉 WELCOME",online:"Online",quickActions:"Quick Actions",profile:"Profile",friends:"Friends",settings:"Settings",help:"Help",languageOptions:"Language Options",logout:"Logout",dashboard:"Dashboard",gameCenter:"Game Center",welcomeTitle:"🎮 Welcome to Game Center!",welcomeSubtitle:"Ready for the most fun ping pong experience?",classicPong:"Classic Pong",classicPongDesc:"Play nostalgic ping pong game",startGame:"Start Game",multiplayer:"Multiplayer",multiplayerDesc:"Play ping pong with friends",joinRoom:"Join Room",tournament:"Tournament",tournamentDesc:"Compete for championship",joinTournament:"Join Tournament",chat:"Chat",chatDesc:"Chat with other players",openChat:"Open Chat",myStats:"My Statistics",totalGames:"Total Games",won:"Won",lost:"Lost",winRate:"Win Rate",leaderboard:"Leaderboard",recentGames:"Recent Games",showMore:"Show More",showLess:"Show Less",won_status:"You Won!",lost_status:"You Lost",vsComputer:"vs. ComputerAI",vsPongMaster:"vs. PongMaster",vsQuickHit:"vs. QuickHit",theme:"Theme",themeOptions:"Theme Options",defaultTheme:"Default",nightTheme:"Night",dayTheme:"Day"}}),window.currentLanguage||(window.currentLanguage="tr"),o.innerHTML=`
  <div class="fixed inset-0 z-0">
    <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239fa8da" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
    <div class="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full animate-float"></div>
    <div class="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-lg rotate-45 animate-bounce-slow"></div>
  </div>
  <div class="dashboard-layout relative z-10 flex h-screen">
    <button id="mobile-menu-btn" class="fixed top-4 left-4 z-50 bg-white/10 backdrop-blur-lg text-white p-3 rounded-xl border border-white/20 transition-colors duration-200 hover:bg-white/20">☰</button>
    <div class="main-sidebar w-80 backdrop-blur-lg border-r border-white/20 p-6 flex flex-col overflow-y-auto">
      <div class="mb-8 mt-2">
        <h3 class="text-lg font-bold text-white mb-4 text-center" data-lang="quickActions">Hızlı İşlemler</h3>
        <div class="space-y-3">
          <button id="btn-profile" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">👤 <span data-lang="profile">Profil</span></button>
          <button id="btn-friends" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">👥 <span data-lang="friends">Arkadaşlar</span></button>
          <button id="btn-settings" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-between">
            <span>⚙️ <span data-lang="settings">Ayarlar</span></span>
            <span id="settingsArrow">▼</span>
          </button>
          <div id="settingsMenu" class="hidden bg-white/5 rounded-xl p-3 border border-white/10 ml-4 space-y-2">
            <button id="btn-help" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg">❓ <span data-lang="help">Yardım</span></button>
            <button id="btn-language" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between">
              <span>🌐 <span data-lang="languageOptions">Dil Seçenekleri</span></span>
              <span id="languageArrow">▼</span>
            </button>
            <div id="languageOptions" class="bg-white/10 rounded-lg p-2 ml-6 space-y-1 hidden">
              <button data-langcode="tr" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🇹🇷 Türkçe</button>
              <button data-langcode="en" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🇺🇸 English</button>
            </div>
            <button id="btn-theme" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between">
              <span>🎨 <span data-lang="theme">Tema</span></span>
              <span id="themeArrow">▼</span>
            </button>
            <div id="themeOptions" class="hidden bg-white/10 rounded-lg p-2 ml-6 space-y-1">
              <button data-theme="default" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🌈 <span data-lang="defaultTheme">Varsayılan</span></button>
              <button data-theme="night" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🌙 <span data-lang="nightTheme">Gece</span></button>
              <button data-theme="day" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">☀️ <span data-lang="dayTheme">Gündüz</span></button>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-auto">
        <button id="logout-btn" class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl">🚪 <span data-lang="logout">Çıkış Yap</span></button>
      </div>
    </div>
    <div class="flex-1 flex flex-col overflow-hidden" id="mainContent">
      <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
        <div class="flex justify-end items-center">
          <div id="headerAvatar" class="avatar-placeholder w-10 h-10 rounded-full border-2 border-white/30 shadow-lg flex items-center justify-center cursor-pointer">👤</div>
        </div>
        </nav>
      <main class="flex-1 overflow-y-auto bg-white/5 backdrop-blur-lg p-4 md:p-8">
        <div class="page-hero">
          <h1 class="page-title animate-fade-in" data-lang="welcomeTitle">🎮 Oyun Merkezine Hoş Geldin!</h1>
          <p class="page-subtitle" data-lang="welcomeSubtitle">En eğlenceli pinpon deneyimi için hazır mısın?</p>
        </div>
        <div class="cards-grid">
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-start">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-bounce-slow">🏓</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="classicPong">Klasik Pong</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="classicPongDesc">Nostaljik pinpon oyununu oyna</p>
              <button class="btn btn-primary" data-lang="startGame">Oyuna Başla</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-multi">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-pulse">👥</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="multiplayer">Çok Oyunculu</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="multiplayerDesc">Arkadaşlarınla pinpon oyna</p>
              <button class="btn btn-green" data-lang="joinRoom">Odaya Katıl</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-tournament">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-float">🏆</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="tournament">Turnuva</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="tournamentDesc">Şampiyonluk için yarış</p>
              <button class="btn btn-orange" data-lang="joinTournament">Turnuvaya Katıl</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-chat">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-pulse">💬</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="chat">Sohbet</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="chatDesc">Diğer oyuncularla sohbet et</p>
              <button class="btn btn-pink" data-lang="openChat">Sohbeti Aç</button>
            </div>
          </div>
        </div>
        <div class="panel-card">
          <div class="panel-title"><span class="text-2xl">🥇</span><span data-lang="leaderboard">Lider Tablosu</span></div>
          <div id="leaderboardList">
            <div class="leader-item leader-1"><div>🥇 1. baba taşıdı - 89% <span id="winText1">kazanma</span></div><div class="leader-score">2,847</div></div>
            <div class="leader-item leader-2"><div>🥈 2. ADTOP - 76% <span id="winText2">kazanma</span></div><div class="leader-score">2,156</div></div>
            <div class="leader-item leader-3"><div>🥉 3. ProGamer42 - 72% <span id="winText3">kazanma</span></div><div class="leader-score">1,983</div></div>
          </div>
          <div class="mt-2" style="text-align:center"><button id="leaderboardToggle" class="btn" style="background:rgba(255,255,255,0.12)" data-lang="showMore">Daha Fazla Göster</button></div>
        </div>
        </main>
    </div>
  </div>
  <div id="notification" class="fixed top-4 right-4 z-50 hidden">
    <div class="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-white shadow-lg"><div class="flex items-center space-x-3"><span id="notificationIcon" class="text-2xl"></span><span id="notificationText"></span></div></div>
    </div>
  `;const t=e=>document.querySelector(e),i=e=>Array.from(document.querySelectorAll(e));window.showNotification=(e,n)=>{const m=t("#notification");t("#notificationIcon").textContent=e,t("#notificationText").textContent=n,m.classList.remove("hidden"),setTimeout(()=>m.classList.add("hidden"),3e3)};let s=!1;window.toggleSidebar=()=>{const e=t(".main-sidebar"),n=t("#mainContent");s=!s,s?(e.classList.add("sidebar-open"),window.innerWidth>768&&n.classList.add("content-shifted")):(e.classList.remove("sidebar-open"),n.classList.remove("content-shifted"))},t("#mobile-menu-btn").addEventListener("click",()=>window.toggleSidebar&&window.toggleSidebar());let a=!1;window.toggleSettingsMenu=()=>{const e=t("#settingsMenu"),n=t("#settingsArrow");a=!a,a?(e.classList.remove("hidden"),n.style.transform="rotate(180deg)"):(e.classList.add("hidden"),n.style.transform="rotate(0deg)",t("#languageOptions").classList.add("hidden"),t("#themeOptions").classList.add("hidden"))},t("#btn-settings").addEventListener("click",()=>window.toggleSettingsMenu&&window.toggleSettingsMenu());let r=!1;window.toggleLanguageSelector=()=>{const e=t("#languageOptions"),n=t("#languageArrow");r=!r,r?(e.classList.remove("hidden"),n.style.transform="rotate(180deg)"):(e.classList.add("hidden"),n.style.transform="rotate(0deg)")},t("#btn-language").addEventListener("click",()=>window.toggleLanguageSelector&&window.toggleLanguageSelector());let l=!1;window.toggleThemeSelector=()=>{const e=t("#themeOptions"),n=t("#themeArrow");l=!l,l?(e.classList.remove("hidden"),n.style.transform="rotate(180deg)"):(e.classList.add("hidden"),n.style.transform="rotate(0deg)")},t("#btn-theme").addEventListener("click",()=>window.toggleThemeSelector&&window.toggleThemeSelector());function d(){const e=window.languages[window.currentLanguage];document.title=e.title,i("[data-lang]").forEach(n=>{const m=n.getAttribute("data-lang");e[m]&&(n.textContent=e[m])})}window.changeLanguage=e=>{window.currentLanguage=e,d(),window.showNotification&&window.showNotification("🌐",window.languages[e].languageOptions),window.toggleLanguageSelector&&window.toggleLanguageSelector()},i("#languageOptions button[data-langcode]").forEach(e=>e.addEventListener("click",()=>window.changeLanguage(e.getAttribute("data-langcode")))),window.changeTheme=e=>{const n=document.body;n.classList.remove("theme-default","theme-night","theme-day"),e==="night"?n.classList.add("theme-night"):e==="day"?n.classList.add("theme-day"):n.classList.add("theme-default"),window.toggleThemeSelector&&window.toggleThemeSelector(),window.showNotification&&window.showNotification("🎨",window.languages[window.currentLanguage].theme)},i("#themeOptions button[data-theme]").forEach(e=>e.addEventListener("click",()=>window.changeTheme(e.getAttribute("data-theme")))),window.changeAvatar=()=>{const e=["👤","🎮","🏓","🎯","🚀","⭐","💎","🔥","🎲","🌟"],n=e[Math.floor(Math.random()*e.length)];t("#headerAvatar").textContent=n,window.showNotification&&window.showNotification("✨",window.languages[window.currentLanguage].profile)},t("#headerAvatar").addEventListener("click",()=>window.changeAvatar&&window.changeAvatar());let c=!1;window.toggleLeaderboard=()=>{const e=document.getElementById("extendedLeaderboard");if(!e)return;const n=t("#leaderboardToggle");c=!c,c?(e.classList.remove("hidden"),n.textContent=window.languages[window.currentLanguage].showLess):(e.classList.add("hidden"),n.textContent=window.languages[window.currentLanguage].showMore)},t("#leaderboardToggle").addEventListener("click",()=>window.toggleLeaderboard&&window.toggleLeaderboard()),t("#logout-btn").addEventListener("click",()=>{localStorage.removeItem("authToken"),u("/login")}),document.addEventListener("click",e=>{const n=e.target,m=t(".main-sidebar"),h=t("#mobile-menu-btn");!m.contains(n)&&!h.contains(n)&&s&&window.toggleSidebar&&window.toggleSidebar()}),d()}const p=[{path:"/home",component:b,requiresAuth:!0},{path:"/",component:x,requiresAuth:!0},{path:"/login",component:w,requiresAuth:!1},{path:"/register",component:v,requiresAuth:!1},{path:"/verify-2fa",component:y,requiresAuth:!1}];function u(o){window.location.pathname!==o&&(window.history.pushState({},"",o),g())}function g(){const o=window.location.pathname,t=localStorage.getItem("authToken")!==null,i="/"+(o.split("/")[1]||"");let s=p.find(a=>a.path===i);if(!s&&t&&o!=="/login"&&(s=p.find(a=>a.path==="/")),!s){f();return}if(t&&(o==="/login"||o==="/register")){u("/");return}if(!t&&s.requiresAuth){u("/login");return}s.component()}window.addEventListener("popstate",g);document.addEventListener("DOMContentLoaded",()=>{document.body.addEventListener("click",o=>{const t=o.target;t.matches("[data-link]")&&(o.preventDefault(),u(t.closest("a").getAttribute("href")))}),g()});
