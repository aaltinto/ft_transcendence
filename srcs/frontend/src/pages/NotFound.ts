export function NotFoundPage() {
    // NotFound sayfası için dil desteği
    if (!window.languages) {
      window.languages = {
        tr: {},
        en: {},
        ru: {}
      };
    }
  
    // NotFound sayfası çevirileri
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
    app.innerHTML = `<div class="flex flex-col items-center justify-center min-h-screen bg-white/10 backdrop-blur-lg text-white">
      <h1 class="text-6xl font-bold mb-4">404</h1>
      <p class="text-2xl mb-6">Sayfa Bulunamadı</p>
    </div>`;

    // Dil güncelleme fonksiyonu
    function updateLanguageDisplay() {
      const lang = window.languages![window.currentLanguage!];
      document.title = lang.title || "Transcendence - 404";
      
      // data-lang attribute'lu elementleri güncelle
      document.querySelectorAll("[data-lang]").forEach((el) => {
        const key = el.getAttribute("data-lang")!;
        if (lang[key]) el.textContent = lang[key];
      });
    }

    // Dil güncelleme fonksiyonunu çalıştır
    updateLanguageDisplay();
  }