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
    app.innerHTML = `<h1 data-lang="notFoundTitle">404 - Sayfa Bulunamadı</h1>`;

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