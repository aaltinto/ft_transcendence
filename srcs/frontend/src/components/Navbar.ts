import { navigateTo } from "../router";
import fetchWithAuth from "../utils/fetch";

export function Navbar() {
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;
  const qsa = (sel: string) =>
    Array.from(document.querySelectorAll(sel)) as HTMLElement[];
  
  let searchTimeout: number;

  interface SearchResult {
    id: number;
    username: string;
    status: string;
    avatar_url?: string;
  }

  const searchInput = qs("#userSearchInput") as HTMLInputElement;
  const searchResults = qs("#searchResults");
  const searchResultsList = qs("#searchResultsList");
  const homeLogoBtn = qs("#homeLogoBtn");
  if (homeLogoBtn) {
    homeLogoBtn.addEventListener("click", () => {
      navigateTo("/");
    });
  }

  if (searchInput && searchResults && searchResultsList) {
    // Search input handler
    searchInput.addEventListener("input", (e) => {
      const query = (e.target as HTMLInputElement).value.trim();

      // Clear previous timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      // Hide results if query is too short
      if (query.length < 2) {
        searchResults.classList.add("hidden");
        return;
      }

      // Debounce search requests
      searchTimeout = setTimeout(() => {
        performUserSearch(query);
      }, 300);
    });

    // Hide search results when clicking outside
    document.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      if (!searchInput.contains(target) && !searchResults.contains(target)) {
        searchResults.classList.add("hidden");
      }
    });

    // Show results when input is focused and has value
    searchInput.addEventListener("focus", () => {
      if (searchInput.value.trim().length >= 2) {
        searchResults.classList.remove("hidden");
      }
    });
  }

  async function performUserSearch(query: string) {
    try {
      const response = await fetchWithAuth(`/user/search?q=${query}`, {
        method: "GET",
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.log("Error response text:", errorText);
        throw new Error(`Search request failed: ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log("Response text:", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        throw new Error("Response is not valid JSON");
      }

      displaySearchResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
      searchResultsList.innerHTML = `
            <div class="p-4 text-center text-red-400">
            Arama sırasında hata oluştu
            </div>
            `;
    }
  }

  function displaySearchResults(results: SearchResult[]) {
    if (!searchResultsList || !searchResults) return;

    if (results.length === 0) {
      searchResultsList.innerHTML = `
            <div class="p-4 text-center text-gray-400">
            <div class="text-3xl mb-2">🔍</div>
            <p>Kullanıcı bulunamadı</p>
            <p class="text-xs mt-1 text-gray-500">Farklı bir arama terimi deneyin</p>
            </div>
            `;
    } else {
      searchResultsList.innerHTML = results
        .map(
          (user) => `
                <div class="search-result-item p-3 hover:bg-white/10 cursor-pointer transition-colors duration-200 border-b border-white/10 last:border-b-0 user-search-result" data-user-id="${
                  user.id
                }" data-username="${user.username}">
                <div class="flex items-center space-x-3">
                <div class="search-result-avatar relative">
                <div class="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-sm overflow-hidden">
                ${
                  user.avatar_url
                    ? `<img src="${user.avatar_url}" alt="${user.username}" class="w-8 h-8 rounded-full object-cover">`
                    : "👤"
                }
                    </div>
                    <div class="status-indicator absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-black/50 ${
                      user.status === "online" ? "online" : "offline"
                    }"></div>
                    </div>
                    <div class="flex-1 min-w-0">
                    <div class="search-result-username text-white font-medium truncate">${
                      user.username
                    }</div>
                    <div class="search-result-status text-xs flex items-center mt-0.5">
                    <span class="w-1.5 h-1.5 rounded-full ${
                      user.status === "online" ? "bg-green-500" : "bg-gray-500"
                    } mr-1.5"></span>
                    <span class="${
                      user.status === "online"
                        ? "text-green-400"
                        : "text-gray-400"
                    }">${
            user.status === "online" ? "Çevrimiçi" : "Çevrimdışı"
          }</span>
                    </div>
                    </div>
                    <div class="text-xs text-gray-400">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                    </div>
                    </div>
                    </div>
                    `
        )
        .join("");

      // Add click handlers to results
      searchResultsList
        .querySelectorAll(".user-search-result")
        .forEach((result) => {
          result.addEventListener("click", () => {
            const username = result.getAttribute("data-username");
            if (username) {
              navigateToUserProfile(username);
            }
          });
        });
    }

    searchResults.classList.remove("hidden");
  }

  function navigateToUserProfile(username: string) {
    // Hide search results
    searchResults.classList.add("hidden");
    // Clear search input
    searchInput.value = "";

    // Navigate to user profile with username parameter
    navigateTo(`/profile/${username}`);
  }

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
  qs("#headerAvatar").addEventListener("click", toggleQuickActionsMenu);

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
    const options = qs("#languageOptions");
    const arrow = qs("#languageArrow");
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
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title;
    qsa("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });
  }
  window.changeLanguage = (code: string) => {
    window.currentLanguage = code;
    updateLanguageDisplay();
    window.showNotification &&
      window.showNotification("🌐", window.languages![code].languageOptions);
    window.toggleLanguageSelector && window.toggleLanguageSelector();
  };
  // Header language options
  qsa("#languageOptionsHeader button[data-langcode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      window.changeLanguage!(btn.getAttribute("data-langcode")!);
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
  document.addEventListener("click", (e) => {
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

    // Friends button
    if (
      target.id === "btn-friends-header" ||
      target.closest("#btn-friends-header")
    ) {
      console.log("Friends button clicked via delegation!");
      e.preventDefault();
      e.stopPropagation();
      navigateTo("/friends");
      toggleQuickActionsMenu();
      return;
    }

    // Help button
    if (target.id === "btn-help-header" || target.closest("#btn-help-header")) {
      console.log("Help button clicked via delegation!");
      e.preventDefault();
      e.stopPropagation();
      navigateTo("/help");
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
      sessionStorage.removeItem("accessToken");
      navigateTo("/login");
      return;
    }
  });

  // Initialize
  updateLanguageDisplay();
}
