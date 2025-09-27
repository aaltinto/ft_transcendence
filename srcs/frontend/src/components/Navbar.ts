import { navigateTo } from "../router";   //* Bu importların mantıgı eger süslü parantez ıcınde import edılmısse bır fonksıyon o fonksıyon export ile tanımlanmıstır.
import fetchWithAuth from "../utils/fetch";   //* fakat burada oldugu gıb suslu olmadan kullanılıyorsa bu fonksıyon export default ile tanımlanmıstır ve boyle tanımlanan fonksıyonlar dosyanın ana fonksıyonu olur. Sen bu fonksıyonu dosyada "function" dıye tanımlarsan bu fonksıyonu baska bır dosyada kullanmak ıstedıgınde fonksıyonun ısmının aynını yazmak zorunda degılsın o dosyada bu fonksıyonun adını "func" yada "ensar" da yapıp kullanabılırsın ve bu export default fonksıyonlar her dosya ıcın sadece bır kere olusturulabılır.
import { qs, qsa } from "../utils/qs";
import { searchbar } from "./Searchbar";


export function getNavbar() {
  return `<nav class="fixed top-0 left-0 right-0 z-50 bg-slate-900 border-b border-white/10 px-2 sm:px-4 md:px-8 py-3 sm:py-4">
  <div class="flex justify-between items-center gap-2 sm:gap-4">
  <!-- Transcendence Logo - Home Button -->
  <div id="homeLogoBtn" class="cursor-pointer group flex-shrink-0">
  <h1
  class="text-sm sm:text-lg md:text-2xl font-black tracking-wider bg-gradient-to-r from-purple-500 to-blue-600 bg-clip-text text-transparent hover:from-purple-400 hover:to-blue-500 transition-all duration-300 transform hover:scale-105">
  TRANSCENDENCE
  </h1>
  <div
  class="h-0.5 w-0 group-hover:w-full bg-gradient-to-r from-purple-500 to-blue-600 transition-all duration-300">
  </div>
  </div>
  <div class="flex justify-end items-center gap-1 sm:gap-2 flex-1">
  <!-- User Search Component -->
  <div class="user-search-container relative flex-1 max-w-[120px] sm:max-w-xs md:max-w-md">
  <div class="relative">
  <input type="text" id="userSearchInput" placeholder="🔍" data-lang-placeholder="searchUsers"
  class="user-search-input w-full bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 pr-8 sm:pr-10 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-xs sm:text-sm md:text-base"
  autocomplete="off">
  <div class="absolute inset-y-0 right-0 flex items-center pr-2 sm:pr-3 pointer-events-none">
  <svg class="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
  </svg>
  </div>
  </div>
  <!-- Search Results Dropdown -->
  <div id="searchResults"
  class="search-results-dropdown absolute top-full left-0 right-0 mt-2 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden overflow-hidden">
  <div id="searchResultsList" class="max-h-64 overflow-y-auto">
  <!-- Search results will be populated here -->
  </div>
  </div>
  </div>
  <div class="relative flex-shrink-0">
  <div id="headerAvatar"
  class="avatar-placeholder w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full border-2 border-white/30 shadow-lg flex items-center justify-center cursor-pointer transition-all duration-200 hover:border-purple-400 text-xs sm:text-sm md:text-base">
  👤</div>
  <!-- Quick Actions Menu -->
  <div id="quickActionsMenu"
  class="absolute top-10 sm:top-11 md:top-12 right-0 w-56 sm:w-60 md:w-64 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden z-50">
  <div class="p-2 sm:p-3 md:p-4">
  <h3 class="text-sm sm:text-base md:text-lg font-bold text-white mb-2 sm:mb-3 md:mb-4 text-center" data-lang="quickActions">Hızlı İşlemler</h3>
  <div class="space-y-2 sm:space-y-3">
  <button id="btn-profile-header"
  class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-xl transition-all duration-200 transform hover:scale-105 text-xs sm:text-sm md:text-base">👤
  <span data-lang="profile">Profil</span></button>
  <button id="btn-settings-header"
  class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-xl transition-all duration-200 flex items-center justify-between text-xs sm:text-sm md:text-base">
  <span>⚙️ <span data-lang="settings">Ayarlar</span></span>
  <span id="settingsArrowHeader">▼</span>
  </button>
  <div id="settingsMenuHeader"
  class="hidden bg-white/5 rounded-xl p-2 sm:p-3 border border-white/10 ml-2 sm:ml-3 md:ml-4 space-y-1 sm:space-y-2">
  <button id="btn-help-header"
  class="w-full text-left px-2 sm:px-3 py-1.5 sm:py-2 text-white hover:bg-white/20 rounded-lg text-xs sm:text-sm">❓ <span
  data-lang="help">Yardım</span></button>
  <button id="btn-language-header"
  class="w-full text-left px-2 sm:px-3 py-1.5 sm:py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between text-xs sm:text-sm">
  <span>🌐 <span data-lang="languageOptions">Dil Seçenekleri</span></span>
  <span id="languageArrowHeader">▼</span>
  </button>
  <div id="languageOptionsHeader" class="bg-white/10 rounded-lg p-1 sm:p-2 ml-3 sm:ml-4 md:ml-6 space-y-0.5 sm:space-y-1 hidden">
  <button data-langcode="tr"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">🇹🇷
  Türkçe</button>
  <button data-langcode="en"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">🇺🇸
  English</button>
  <button data-langcode="ru"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">🇷🇺
  Русский</button>
  </div>
  <button id="btn-theme-header"
  class="w-full text-left px-2 sm:px-3 py-1.5 sm:py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between text-xs sm:text-sm">
  <span>🎨 <span data-lang="theme">Tema</span></span>
  <span id="themeArrowHeader">▼</span>
  </button>
  <div id="themeOptionsHeader" class="hidden bg-white/10 rounded-lg p-1 sm:p-2 ml-3 sm:ml-4 md:ml-6 space-y-0.5 sm:space-y-1">
  <button data-theme="default"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">🌈 <span
  data-lang="defaultTheme">Varsayılan</span></button>
  <button data-theme="night"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">🌙 <span
  data-lang="nightTheme">Gece</span></button>
  <button data-theme="day"
  class="w-full text-left px-1.5 sm:px-2 py-0.5 sm:py-1 text-white hover:bg-white/20 rounded text-xs sm:text-sm">☀️ <span
  data-lang="dayTheme">Gündüz</span></button>
  </div>
  </div>
  <button id="logout-btn-header"
  class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-xl text-xs sm:text-sm md:text-base">🚪 <span
  data-lang="logout">Çıkış Yap</span></button>
  </div>
  </div>
  </div>
  </div>
  </div>
  </nav>`;
}

export function Navbar() {
  // Navbar için dil desteği ekle
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Navbar çevirileri - sadece eksik olanları ekle
  if (!window.languages.tr.searchUsers) {
    Object.assign(window.languages.tr, {
      searchUsers: "Kullanıcı ara..."
    });
  }

  if (!window.languages.en.searchUsers) {
    Object.assign(window.languages.en, {
      searchUsers: "Search users..."
    });
  }

  if (!window.languages.ru.searchUsers) {
    Object.assign(window.languages.ru, {
      searchUsers: "Поиск пользователей..."
    });
  }

  if (!window.currentLanguage) {
    window.currentLanguage = localStorage.getItem('language') || "tr";
  }

  const homeLogoBtn = qs("#homeLogoBtn");
  if (homeLogoBtn) {
    homeLogoBtn.addEventListener("click", () => {
      navigateTo("/");
    });
  }

  searchbar();

  // Quick Actions Menu toggle
  let quickActionsMenuOpen = false;
  const toggleQuickActionsMenu = () => {
    const menu = qs("#quickActionsMenu");
    quickActionsMenuOpen = !quickActionsMenuOpen;
    if (quickActionsMenuOpen) {
      menu.classList.remove("hidden");
    } else {
      menu.classList.add("hidden");
      // Close all submenus when main menu closes
      const settingsMenuHeader = qs("#settingsMenuHeader");
      const languageOptionsHeader = qs("#languageOptionsHeader");
      const themeOptionsHeader = qs("#themeOptionsHeader");
      if (settingsMenuHeader) settingsMenuHeader.classList.add("hidden");
      if (languageOptionsHeader) languageOptionsHeader.classList.add("hidden");
      if (themeOptionsHeader) themeOptionsHeader.classList.add("hidden");
    }
  };

  // Avatar click handler
  const headerAvatar = qs("#headerAvatar")
  if (headerAvatar) {
    headerAvatar.addEventListener("click", toggleQuickActionsMenu);
  }

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    const menu = qs("#quickActionsMenu");
    const avatar = qs("#headerAvatar");
    if (
      menu &&
      avatar &&
      !menu.contains(e.target as Node) &&
      !avatar.contains(e.target as Node)
    ) {
      if (quickActionsMenuOpen) {
        toggleQuickActionsMenu();
      }
    }
  });

  // Settings menu (header version)
  let settingsMenuExpandedHeader = false;
  const toggleSettingsMenuHeader = () => {
    const menu = qs("#settingsMenuHeader");
    const arrow = qs("#settingsArrowHeader");
    if (menu && arrow) {
      settingsMenuExpandedHeader = !settingsMenuExpandedHeader;
      if (settingsMenuExpandedHeader) {
        menu.classList.remove("hidden");
        arrow.style.transform = "rotate(180deg)";
      } else {
        menu.classList.add("hidden");
        arrow.style.transform = "rotate(0deg)";
        const languageOptionsHeader = qs("#languageOptionsHeader");
        const themeOptionsHeader = qs("#themeOptionsHeader");
        if (languageOptionsHeader)
          languageOptionsHeader.classList.add("hidden");
        if (themeOptionsHeader) themeOptionsHeader.classList.add("hidden");
      }
    }
  };

  const settingsHeaderBtn = qs("#btn-settings-header");
  if (settingsHeaderBtn) {
    settingsHeaderBtn.addEventListener("click", toggleSettingsMenuHeader);
  }

  // Language (header version)
  let languageOptionsExpandedHeader = false;
  const toggleLanguageSelectorHeader = () => {
    const options = qs("#languageOptionsHeader");
    const arrow = qs("#languageArrowHeader");
    if (options && arrow) {
      languageOptionsExpandedHeader = !languageOptionsExpandedHeader;
      if (languageOptionsExpandedHeader) {
        options.classList.remove("hidden");
        arrow.style.transform = "rotate(180deg)";
      } else {
        options.classList.add("hidden");
        arrow.style.transform = "rotate(0deg)";
      }
    }
  };

  const languageHeaderBtn = qs("#btn-language-header");
  if (languageHeaderBtn) {
    languageHeaderBtn.addEventListener("click", toggleLanguageSelectorHeader);
  }

  // Theme (header version)
  let themeOptionsExpandedHeader = false;
  const toggleThemeSelectorHeader = () => {
    const options = qs("#themeOptionsHeader");
    const arrow = qs("#themeArrowHeader");
    if (options && arrow) {
      themeOptionsExpandedHeader = !themeOptionsExpandedHeader;
      if (themeOptionsExpandedHeader) {
        options.classList.remove("hidden");
        arrow.style.transform = "rotate(180deg)";
      } else {
        options.classList.add("hidden");
        arrow.style.transform = "rotate(0deg)";
      }
    }
  };

  const themeHeaderBtn = qs("#btn-theme-header");
  if (themeHeaderBtn) {
    themeHeaderBtn.addEventListener("click", toggleThemeSelectorHeader);
  }

  // Language
  let languageOptionsExpanded = false;
  window.toggleLanguageSelector = () => {
    const options = qs("#languageOptions");   //* Dil seçenekleri butonunun elementini optionsta tutuyoruz artık.
    const arrow = qs("#languageArrow");       //* Aynı şekilde dil seçenekleri butonunun yanındaki ok butonunun eşementini arrowda tutuyoruz. artık
    languageOptionsExpanded = !languageOptionsExpanded;
    if (languageOptionsExpanded) {
      options.classList.remove("hidden");
      arrow.style.transform = "rotate(180deg)";
    } else {
      options.classList.add("hidden");
      arrow.style.transform = "rotate(0deg)";
    }
  };
  // Language change
  function updateLanguageDisplay() {    //* Sayfadaki tüm metinleri seçilen dile çevirir.
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title;
    qsa("[data-lang]").forEach((el) => {    //* forEach arraydeki her elemanı bu fonksiyona sokar.
      const key = el.getAttribute("data-lang")!;  //* burada kelimenin profil oldugunu dusunelım. Eger tukceyse suan data-lang el turkce sekılıne donsuturucek kelımeyı.
      if (lang[key]) el.textContent = lang[key];  //* en sonunda da el.textConetente kaydedecegız bu profıl kelımesının turkce halını.
    });
    
    // Placeholder çevirilerini güncelle
    qsa("[data-lang-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-lang-placeholder")!;
      if (lang[key]) (el as HTMLInputElement).placeholder = lang[key];
    });
  }
  window.changeLanguage = (code: string) => {
    window.currentLanguage = code;
    localStorage.setItem('language', code);
    updateLanguageDisplay();
    
    // Call page-specific language updates for dynamic content
    if ((window as any).updateDashboardLanguageDisplay) {
      (window as any).updateDashboardLanguageDisplay();
    }
    if ((window as any).updateProfileLanguageDisplay) {
      (window as any).updateProfileLanguageDisplay();
    }
    if ((window as any).updateGameLanguageDisplay) {
      (window as any).updateGameLanguageDisplay();
    }
    
    // Chat sayfası için özel resetleme sistemi (dinamik içerik nedeniyle)
    if ((window as any).resetChatPageForLanguage) {
      (window as any).resetChatPageForLanguage();
    } else if ((window as any).updateChatLanguageDisplay) {
      (window as any).updateChatLanguageDisplay();
    }
    
    window.showNotification &&  //* Bildirim fonksıyonu varsa ve
      window.showNotification("🌐", window.languages![code].languageOptions);   //* Bildirimi gösteriyor. Bildirimin o dil için çeviri yaptığını o dilde tanımlıyor. Yani ne oluyor: Kullanıcıya "🌐 Языковые параметры" gibi bir bildirim gösterir
    window.toggleLanguageSelector && window.toggleLanguageSelector();
  };
  // Header language options
  qsa("#languageOptionsHeader button[data-langcode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      window.changeLanguage!(btn.getAttribute("data-langcode")!);   //* sonlara konulan ! ler bu değerin kesinlikle null olmayacağının garantisini veriyor. window.changeLanguage ise hemen yukarıda tanımlı. getAttribute fonksıyonu da hangı dıl ise (tr, en, ru) o dılde bonduruyor btn kelimesini donduruyor ve changeLanguage fonksıyonunda bu dıl guncellenıyor.
      toggleQuickActionsMenu();
    })
  );

  // Theme change
  window.changeTheme = (theme: string) => {
    console.log("Changing theme to:", theme);
    const body = document.body;
    body.classList.remove("theme-default", "theme-night", "theme-day");

    if (theme === "night") {
      body.classList.add("theme-night");
      localStorage.setItem("theme", "night");
    } else if (theme === "day") {
      body.classList.add("theme-day");
      localStorage.setItem("theme", "day");
    } else {
      body.classList.add("theme-default");
      localStorage.setItem("theme", "default");
    }

    console.log("Theme applied. Body classes:", body.className);
    window.toggleThemeSelector && window.toggleThemeSelector();
    window.showNotification &&
      window.showNotification("🎨", `Tema "${theme}" olarak değiştirildi`);
  };
  // Header theme options
  qsa("#themeOptionsHeader button[data-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const themeValue = btn.getAttribute("data-theme");
      console.log("Header theme button clicked:", themeValue);
      window.changeTheme!(themeValue!);
      toggleQuickActionsMenu();
    });
  });

  // Header menu button handlers
  // Simple event delegation for menu buttons
  document.addEventListener("click", async (e) => {
    const target = e.target as HTMLElement;

    // Profile button
    if (
      target.id === "btn-profile-header" ||
      target.closest("#btn-profile-header")
    ) {
      console.log("Profile button clicked via delegation!");
      e.preventDefault();
      e.stopPropagation();
      navigateTo("/profile");
      toggleQuickActionsMenu();
      return;
    }

    // Logout button
    if (
      target.id === "logout-btn-header" ||
      target.closest("#logout-btn-header")
    ) {
      console.log("Logout button clicked via delegation!");
      e.preventDefault();
      e.stopPropagation();
      const response = await fetchWithAuth(`/auth/logout`);
      const data = await response.json();
      if (!response.ok) {
        console.log("Error: ", data.error);
        return;
      }
      sessionStorage.removeItem("accessToken");
      navigateTo("/login");
      return;
    }
  });

  // Initialize
  updateLanguageDisplay();
}
