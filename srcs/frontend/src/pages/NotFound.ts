export function NotFoundPage() {
    const app = document.querySelector<HTMLDivElement>('#app')!;
    app.innerHTML = `<h1>404 - Sayfa Bulunamadı</h1>`;
  }