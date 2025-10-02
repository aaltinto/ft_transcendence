import { navigateTo } from "../router";
import fetchWithAuth from "../utils/fetch";
import { qs } from "../utils/qs";

declare global {
  interface Window {
    languages?: any;
    currentLanguage?: string;
  }
}

interface SearchResult {
  id: number;
  username: string;
  status: string;
  avatar_url?: string;
}

class Searchbar {
  private searchResultsList: HTMLElement;
  private searchInput: HTMLInputElement;
  private searchResults: HTMLElement;

  constructor(
    searchInput: HTMLInputElement,
    searchResultsList: HTMLElement,
    searchResults: HTMLElement
  ) {
    this.searchInput = searchInput;
    this.searchResultsList = searchResultsList;
    this.searchResults = searchResults;
    
    // Searchbar için çeviri sistemi
    this.initializeLanguages();
  }

  private initializeLanguages() {
    if (!window.languages) {
      window.languages = {
        tr: {},
        en: {},
        ru: {}
      };
    }

    // Searchbar için çevirileri ekle/güncelle
    Object.assign(window.languages.tr, {
      userNotFound: "Kullanıcı bulunamadı",
      tryDifferentSearch: "Farklı bir arama terimi deneyin",
      searchError: "Arama sırasında hata oluştu",
      online: "Çevrimiçi",
      offline: "Çevrimdışı"
    });

    Object.assign(window.languages.en, {
      userNotFound: "User not found",
      tryDifferentSearch: "Try a different search term",
      searchError: "An error occurred during search",
      online: "Online",
      offline: "Offline"
    });

    Object.assign(window.languages.ru, {
      userNotFound: "Пользователь не найден",
      tryDifferentSearch: "Попробуйте другой поисковый запрос",
      searchError: "Произошла ошибка во время поиска",
      online: "Онлайн",
      offline: "Оффлайн"
    });

    // Varsayılan dil ayarı
    if (!window.currentLanguage) {
      window.currentLanguage = localStorage.getItem('language') || "tr";
    }
  }

  close() {
    this.searchResults.classList.add("hidden");
    this.searchInput.value = "";
  }

  displaySearchResults(results: SearchResult[]) {
    if (!this.searchResultsList || !this.searchResults) return;

    const lang = window.languages![window.currentLanguage!];

    if (results.length === 0) {
      this.searchResultsList.innerHTML = `
            <div class="p-4 text-center text-gray-400">
            <div class="text-3xl mb-2">🔍</div>
            <p data-lang="userNotFound">${lang.userNotFound || "Kullanıcı bulunamadı"}</p>
            <p class="text-xs mt-1 text-gray-500" data-lang="tryDifferentSearch">${lang.tryDifferentSearch || "Farklı bir arama terimi deneyin"}</p>
            </div>
            `;
    } else {
      this.searchResultsList.innerHTML = results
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
                    }" data-lang="${user.status === "online" ? "online" : "offline"}">${
            user.status === "online" ? 
            (lang.online || "Çevrimiçi") : 
            (lang.offline || "Çevrimdışı")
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
      this.searchResultsList
        .querySelectorAll(".user-search-result")
        .forEach((result) => {
          result.addEventListener("click", () => {
            const username = result.getAttribute("data-username");
            if (username) {
              this.close();
              navigateTo(`profile/${username}`);
            }
          });
        });
    }

    this.searchResults.classList.remove("hidden");
  }

  async performUserSearch(query: string) {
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

      this.displaySearchResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
      const lang = window.languages![window.currentLanguage!];
      this.searchResultsList.innerHTML = `
                    <div class="p-4 text-center text-red-400" data-lang="searchError">
                    ${lang.searchError || "Arama sırasında hata oluştu"}
                    </div>
                    `;
    }
  }
  
  // Dil güncelleme fonksiyonu
  updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    
    // data-lang attribute'lu elementleri güncelle
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });
    
    console.log('Searchbar dil güncellendi:', window.currentLanguage);
  }
}

export function searchbar() {
  const searchInput = qs("#userSearchInput") as HTMLInputElement;
  const searchResultsList = qs("#searchResultsList");
  const searchResults = qs("#searchResults");
  let searchTimeout: ReturnType<typeof setTimeout> | undefined = undefined;

  const searchAction = new Searchbar(
    searchInput,
    searchResultsList,
    searchResults
  );

  if (searchInput && searchResults && searchResultsList) {
    // Search input handler
    searchInput.addEventListener("input", (e) => {
      const query = (e.target as HTMLInputElement).value.trim();

      // Clear previous timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      // Debounce search requests
      searchTimeout = setTimeout(() => {
        searchAction.performUserSearch(query);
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
      } else {
        searchResults.classList.add("hidden");
      }
    });

    // Global updateLanguageDisplay fonksiyonunu export et
    (window as any).updateSearchbarLanguageDisplay = searchAction.updateLanguageDisplay.bind(searchAction);
  }
}
