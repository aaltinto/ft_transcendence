(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const l of a)if(l.type==="childList")for(const n of l.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function r(a){const l={};return a.integrity&&(l.integrity=a.integrity),a.referrerPolicy&&(l.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?l.credentials="include":a.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function i(a){if(a.ep)return;a.ep=!0;const l=r(a);fetch(a.href,l)}})();function v(){const s=document.querySelector("#app");s.innerHTML=`
        <h1>HOME PAGE</h1>
        <p>SUCCESS LOGIN</p>
        <button id='logoutButton'>CLOSE</button>
        `,document.getElementById("logoutButton")?.addEventListener("click",()=>{localStorage.removeItem("authToken"),u("/login")})}function f(){const s=document.querySelector("#app");s.innerHTML=`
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
  `,document.body.className="modern-body";const e=document.getElementById("loginForm"),r=document.getElementById("message");e.addEventListener("submit",async i=>{i.preventDefault();const a=document.getElementById("username").value,l=document.getElementById("password").value;r.textContent="",r.className="message-area-modern";try{const n=await fetch("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:a,password:l})}),d=await n.text();if(!d)throw new Error("Sunucudan boş yanıt alındı.");let c;try{c=JSON.parse(d)}catch{throw console.error("JSON parse hatası:",d),new Error("Sunucudan geçersiz yanıt alındı.")}if(!n.ok)throw new Error(c.error||"Giriş işlemi başarısız.");if(c.message&&c.message.includes("Verification message send")){sessionStorage.setItem("usernameFor2FA",a),u("/verify-2fa");return}c.token&&(localStorage.setItem("authToken",c.token),document.body.className="",u("/"))}catch(n){r.textContent=n.message,r.classList.add("error-message")}})}function w(){const s=document.querySelector("#app");s.innerHTML="<h1>404 - Sayfa Bulunamadı</h1>"}function x(){const s=document.querySelector("#app");s.innerHTML=`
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
  `,document.body.className="modern-body";const e=document.getElementById("registerForm"),r=document.getElementById("message");e.addEventListener("submit",async i=>{i.preventDefault();const a=document.getElementById("username").value,l=document.getElementById("email").value,n=document.getElementById("password").value;r.textContent="",r.className="message-area-modern";try{const d=await fetch("/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:a,email:l,password:n})}),c=await d.text();if(!c)throw new Error("Sunucudan boş yanıt alındı.");let g;try{g=JSON.parse(c)}catch{throw console.error("JSON parse hatası:",c),new Error("Sunucudan geçersiz yanıt alındı.")}if(!d.ok)throw new Error(g.error||"Kayıt işlemi başarısız.");r.textContent="Kayıt başarılı! Lütfen giriş yapın.",r.classList.add("success-message"),setTimeout(()=>{u("/login")},3e3)}catch(d){r.textContent=d.message,r.classList.add("error-message")}})}function y(){const s=sessionStorage.getItem("usernameFor2FA");if(!s){u("/login");return}const e=document.querySelector("#app");e.innerHTML=`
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
  `,document.body.className="modern-body";const r=document.getElementById("verifyForm"),i=document.getElementById("message");r.addEventListener("submit",async a=>{a.preventDefault();const l=document.getElementById("code").value;i.textContent="",i.className="message-area-modern";try{const n=await fetch("/auth/2fa/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:s,code:l})}),d=await n.json();if(!n.ok)throw new Error(d.error||"Kod geçersiz veya süresi dolmuş.");if(d.accessToken)localStorage.setItem("authToken",d.accessToken),sessionStorage.removeItem("usernameFor2FA"),document.body.className="",u("/");else throw new Error("Token alınamadı. Lütfen tekrar deneyin.")}catch(n){i.textContent=n.message,i.classList.add("error-message")}})}function k(){const s=document.querySelector("#app");window.languages||(window.languages={tr:{title:"Transcendence - Dashboard",welcome:"🎉 HOŞ GELDİN",online:"Çevrimiçi",quickActions:"Hızlı İşlemler",profile:"Profil",friends:"Arkadaşlar",settings:"Ayarlar",help:"Yardım",languageOptions:"Dil Seçenekleri",logout:"Çıkış Yap",dashboard:"Dashboard",gameCenter:"Oyun Merkezi",welcomeTitle:"🎮 Oyun Merkezine Hoş Geldin!",welcomeSubtitle:"En eğlenceli pinpon deneyimi için hazır mısın?",classicPong:"Klasik Pong",classicPongDesc:"Nostaljik pinpon oyununu oyna",startGame:"Oyuna Başla",multiplayer:"Çok Oyunculu",multiplayerDesc:"Arkadaşlarınla pinpon oyna",joinRoom:"Odaya Katıl",tournament:"Turnuva",tournamentDesc:"Şampiyonluk için yarış",joinTournament:"Turnuvaya Katıl",chat:"Sohbet",chatDesc:"Diğer oyuncularla sohbet et",openChat:"Sohbeti Aç",myStats:"İstatistiklerim",totalGames:"Toplam Oyun",won:"Kazanılan",lost:"Kaybedilen",winRate:"Kazanma Oranı",leaderboard:"Lider Tablosu",recentGames:"Son Oyunlar",showMore:"Daha Fazla Göster",showLess:"Daha Az Göster",won_status:"Kazandın!",lost_status:"Kaybettin",vsComputer:"vs. ComputerAI",vsPongMaster:"vs. PongMaster",vsQuickHit:"vs. QuickHit",theme:"Tema",themeOptions:"Tema Seçenekleri",defaultTheme:"Varsayılan",nightTheme:"Gece",dayTheme:"Gündüz"},en:{title:"Transcendence - Dashboard",welcome:"🎉 WELCOME",online:"Online",quickActions:"Quick Actions",profile:"Profile",friends:"Friends",settings:"Settings",help:"Help",languageOptions:"Language Options",logout:"Logout",dashboard:"Dashboard",gameCenter:"Game Center",welcomeTitle:"🎮 Welcome to Game Center!",welcomeSubtitle:"Ready for the most fun ping pong experience?",classicPong:"Classic Pong",classicPongDesc:"Play nostalgic ping pong game",startGame:"Start Game",multiplayer:"Multiplayer",multiplayerDesc:"Play ping pong with friends",joinRoom:"Join Room",tournament:"Tournament",tournamentDesc:"Compete for championship",joinTournament:"Join Tournament",chat:"Chat",chatDesc:"Chat with other players",openChat:"Open Chat",myStats:"My Statistics",totalGames:"Total Games",won:"Won",lost:"Lost",winRate:"Win Rate",leaderboard:"Leaderboard",recentGames:"Recent Games",showMore:"Show More",showLess:"Show Less",won_status:"You Won!",lost_status:"You Lost",vsComputer:"vs. ComputerAI",vsPongMaster:"vs. PongMaster",vsQuickHit:"vs. QuickHit",theme:"Theme",themeOptions:"Theme Options",defaultTheme:"Default",nightTheme:"Night",dayTheme:"Day"}}),window.currentLanguage||(window.currentLanguage="tr"),s.innerHTML=`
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
  `;const e=t=>document.querySelector(t),r=t=>Array.from(document.querySelectorAll(t));window.showNotification=(t,o)=>{const m=e("#notification");e("#notificationIcon").textContent=t,e("#notificationText").textContent=o,m.classList.remove("hidden"),setTimeout(()=>m.classList.add("hidden"),3e3)};let i=!1;window.toggleSidebar=()=>{const t=e(".main-sidebar"),o=e("#mainContent");i=!i,i?(t.classList.add("sidebar-open"),window.innerWidth>768&&o.classList.add("content-shifted")):(t.classList.remove("sidebar-open"),o.classList.remove("content-shifted"))},e("#mobile-menu-btn").addEventListener("click",()=>window.toggleSidebar&&window.toggleSidebar());let a=!1;window.toggleSettingsMenu=()=>{const t=e("#settingsMenu"),o=e("#settingsArrow");a=!a,a?(t.classList.remove("hidden"),o.style.transform="rotate(180deg)"):(t.classList.add("hidden"),o.style.transform="rotate(0deg)",e("#languageOptions").classList.add("hidden"),e("#themeOptions").classList.add("hidden"))},e("#btn-settings").addEventListener("click",()=>window.toggleSettingsMenu&&window.toggleSettingsMenu());let l=!1;window.toggleLanguageSelector=()=>{const t=e("#languageOptions"),o=e("#languageArrow");l=!l,l?(t.classList.remove("hidden"),o.style.transform="rotate(180deg)"):(t.classList.add("hidden"),o.style.transform="rotate(0deg)")},e("#btn-language").addEventListener("click",()=>window.toggleLanguageSelector&&window.toggleLanguageSelector());let n=!1;window.toggleThemeSelector=()=>{const t=e("#themeOptions"),o=e("#themeArrow");n=!n,n?(t.classList.remove("hidden"),o.style.transform="rotate(180deg)"):(t.classList.add("hidden"),o.style.transform="rotate(0deg)")},e("#btn-theme").addEventListener("click",()=>window.toggleThemeSelector&&window.toggleThemeSelector());function d(){const t=window.languages[window.currentLanguage];document.title=t.title,r("[data-lang]").forEach(o=>{const m=o.getAttribute("data-lang");t[m]&&(o.textContent=t[m])})}window.changeLanguage=t=>{window.currentLanguage=t,d(),window.showNotification&&window.showNotification("🌐",window.languages[t].languageOptions),window.toggleLanguageSelector&&window.toggleLanguageSelector()},r("#languageOptions button[data-langcode]").forEach(t=>t.addEventListener("click",()=>window.changeLanguage(t.getAttribute("data-langcode")))),window.changeTheme=t=>{const o=document.body;o.classList.remove("theme-default","theme-night","theme-day"),t==="night"?o.classList.add("theme-night"):t==="day"?o.classList.add("theme-day"):o.classList.add("theme-default"),window.toggleThemeSelector&&window.toggleThemeSelector(),window.showNotification&&window.showNotification("🎨",window.languages[window.currentLanguage].theme)},r("#themeOptions button[data-theme]").forEach(t=>t.addEventListener("click",()=>window.changeTheme(t.getAttribute("data-theme")))),window.changeAvatar=()=>{const t=["👤","🎮","🏓","🎯","🚀","⭐","💎","🔥","🎲","🌟"],o=t[Math.floor(Math.random()*t.length)];e("#headerAvatar").textContent=o,window.showNotification&&window.showNotification("✨",window.languages[window.currentLanguage].profile)},e("#headerAvatar").addEventListener("click",()=>window.changeAvatar&&window.changeAvatar());let c=!1;window.toggleLeaderboard=()=>{const t=document.getElementById("extendedLeaderboard");if(!t)return;const o=e("#leaderboardToggle");c=!c,c?(t.classList.remove("hidden"),o.textContent=window.languages[window.currentLanguage].showLess):(t.classList.add("hidden"),o.textContent=window.languages[window.currentLanguage].showMore)},e("#leaderboardToggle").addEventListener("click",()=>window.toggleLeaderboard&&window.toggleLeaderboard()),e("#logout-btn").addEventListener("click",()=>{localStorage.removeItem("authToken"),u("/login")}),document.addEventListener("click",t=>{const o=t.target,m=e(".main-sidebar"),h=e("#mobile-menu-btn");!m.contains(o)&&!h.contains(o)&&i&&window.toggleSidebar&&window.toggleSidebar()}),e("#card-start").addEventListener("click",()=>{console.log("Game card clicked - navigating to /game"),u("/game")});const g=e("#card-start").querySelector(".btn-primary");g?(console.log("Start game button found and event listener added"),g.addEventListener("click",t=>{console.log("Start game button clicked - navigating to /game"),t.stopPropagation(),u("/game")})):console.log("Start game button NOT found!"),d()}function L(){if(!localStorage.getItem("authToken")){window.location.href="/login";return}const e=document.querySelector("#app");e.innerHTML=`
    <!-- Debug Info -->
    <div class="debug-info" id="debugInfo">
      <div>WebSocket Status: <span id="wsStatus">Disconnected</span></div>
      <div>Connection ID: <span id="connectionId">None</span></div>
      <div>Game ID: <span id="gameId">None</span></div>
      <div>Player ID: <span id="playerId">None</span></div>
    </div>

    <!-- Header -->
    <div class="absolute top-0 left-0 right-0 p-4 z-10">
      <div class="flex justify-between items-center max-w-6xl mx-auto">
        <div class="flex items-center space-x-2">
          <span class="text-2xl">🏓</span>
          <h1 class="text-2xl font-bold">Transcendence</h1>
          <span class="text-sm opacity-75">Modern Pong Experience</span>
        </div>
        <div class="text-right">
          <div class="text-sm opacity-75">Hoş geldin, Kullanıcı!</div>
          <button id="backToDashboard" class="bg-blue-500 hover:bg-blue-600 px-4 py-1 rounded text-sm mt-1 transition-colors">← Dashboard'a Dön</button>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 pt-20">          
      <div class="max-w-6xl mx-auto">
        <!-- Game Title -->
        <div class="text-center mb-8">
          <h2 class="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            🎮 Klasik Pong
          </h2>
          <p class="text-xl opacity-80">Nostaljik pinpon oyununu oyna</p>
        </div>
        
        <!-- Game Table -->
        <div class="game-card rounded-2xl p-8 mb-6">
          <div class="table-container rounded-2xl p-4 relative">
            <!-- Game Canvas Wrapper -->
            <div class="canvas-wrapper">
              <canvas id="gameCanvas" width="800" height="400" class="mx-auto"></canvas>
            </div>
          </div>
        </div>
        
        <!-- Score Display -->
        <div class="text-center mb-8">
          <div class="flex justify-center items-center space-x-12">
            <div class="text-center">
              <div class="text-6xl font-bold text-blue-400 mb-2 drop-shadow-lg" id="player1Score">0</div>
              <div class="text-xl font-semibold text-blue-300">Oyuncu 1</div>
              <div class="text-sm opacity-75">W/S tuşları</div>
            </div>
            <div class="text-4xl opacity-50 font-bold">VS</div>
            <div class="text-center">
              <div class="text-6xl font-bold text-red-400 mb-2 drop-shadow-lg" id="player2Score">0</div>
              <div class="text-xl font-semibold text-red-300">Oyuncu 2</div>
              <div class="text-sm opacity-75">↑/↓ tuşları</div>
            </div>
          </div>
        </div>
        
        <!-- Game Controls -->
        <div class="flex justify-center space-x-4 mb-8">
          <button id="startBtn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            🚀 Oyuna Başla
          </button>
          <button id="pauseBtn" class="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            ⏸️ Duraklat
          </button>
          <button id="resetBtn" class="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            🔄 Yeniden Başlat
          </button>
        </div>
        
        <!-- Game Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Controls Info -->
          <div class="game-card rounded-xl p-6">
            <h3 class="text-2xl font-bold mb-4 text-center text-blue-300">🎮 Kontroller</h3>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="font-semibold text-blue-400">Oyuncu 1:</span>
                <div class="flex space-x-2">
                  <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">W</kbd>
                  <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">S</kbd>
                </div>
              </div>
              <div class="flex justify-between items-center">
                <span class="font-semibold text-red-400">Oyuncu 2:</span>
                <div class="flex space-x-2">
                  <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↑</kbd>
                  <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↓</kbd>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Game Rules -->
          <div class="game-card rounded-xl p-6">
            <h3 class="text-2xl font-bold mb-4 text-center text-green-300">📋 Kurallar</h3>
            <ul class="space-y-2 text-sm">
              <li class="flex items-center"><span class="mr-2 text-yellow-400">🎯</span> İlk 5 puana ulaşan kazanır</li>
              <li class="flex items-center"><span class="mr-2 text-blue-400">⚡</span> Paddle ile topun hızını kontrol et</li>
              <li class="flex items-center"><span class="mr-2 text-purple-400">🏓</span> Paddle'ın farklı yerlerine çarpma açısını değiştirir</li>
              <li class="flex items-center"><span class="mr-2 text-green-400">⏱️</span> Gerçek zamanlı physics engine</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;const r=document.getElementById("backToDashboard");r&&r.addEventListener("click",()=>{u("/")}),window.updateDebugInfo=function(n){Object.keys(n).forEach(d=>{const c=document.getElementById(d);c&&(c.textContent=n[d])})};let i=0;const a=()=>{if(console.log("initGame çağrıldı, window.PongGameClient:",window.PongGameClient),console.log("window objesi:",Object.keys(window).filter(n=>n.includes("Pong"))),typeof window<"u"&&window.PongGameClient)console.log("PongGameClient bulundu, oyun başlatılıyor..."),new window.PongGameClient;else{if(console.log("PongGameClient henüz yüklenmedi, tekrar deneniyor..."),i>10){console.error("PongGameClient 10 deneme sonra bulunamadı!");return}i++,setTimeout(a,200)}};(()=>{console.log("Game.js manuel olarak yükleniyor...");const n=document.createElement("script");n.src=`/game.js?v=${Date.now()}`,n.onload=()=>{console.log("Game.js yüklendi, PongGameClient başlatılıyor..."),setTimeout(a,100)},n.onerror=()=>{console.error("Game.js yüklenemedi!")},document.head.appendChild(n)})()}const b=[{path:"/home",component:v,requiresAuth:!0},{path:"/",component:k,requiresAuth:!0},{path:"/game",component:L,requiresAuth:!0},{path:"/login",component:f,requiresAuth:!1},{path:"/register",component:x,requiresAuth:!1},{path:"/verify-2fa",component:y,requiresAuth:!1}];function u(s){window.location.pathname!==s&&(window.history.pushState({},"",s),p())}function p(){const s=window.location.pathname,e=localStorage.getItem("authToken")!==null,r="/"+(s.split("/")[1]||"");let i=b.find(a=>a.path===r);if(!i&&e&&s!=="/login"&&(i=b.find(a=>a.path==="/")),!i){w();return}if(e&&(s==="/login"||s==="/register")){u("/");return}if(!e&&i.requiresAuth){u("/login");return}i.component()}window.addEventListener("popstate",p);document.addEventListener("DOMContentLoaded",()=>{document.body.addEventListener("click",s=>{const e=s.target;e.matches("[data-link]")&&(s.preventDefault(),u(e.closest("a").getAttribute("href")))}),p()});
