export function NotFoundPage() {
    if (!window.languages) {
      window.languages = {
        tr: {},
        en: {},
        ru: {}
      };
    }
  
    Object.assign(window.languages.tr, {
      notFoundTitle: "404 - Sayfa Bulunamadı"
    });
  
    Object.assign(window.languages.en, {
      notFoundTitle: "404 - Page Not Found"
    });
  
    Object.assign(window.languages.ru, {
      notFoundTitle: "404 - Страница не найдена"
    });
  
    if (!window.currentLanguage) {
      window.currentLanguage = "tr";
    }
    const app = document.querySelector<HTMLDivElement>('#app')!;
    app.innerHTML = `<div class="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <h1 class="text-6xl font-bold mb-4">404</h1>
      <p class></p>
    </div>`;

    function updateLanguageDisplay() {
      const lang = window.languages![window.currentLanguage!];
      document.title = lang.title || "Transcendence - 404";
      
      document.querySelectorAll("[data-lang]").forEach((el) => {
        const key = el.getAttribute("data-lang")!;
        if (lang[key]) el.textContent = lang[key];
      });
    }

    updateLanguageDisplay();
  }