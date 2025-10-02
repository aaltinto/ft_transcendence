import { navigateTo } from "../router";
import { qs } from "../utils/qs";

export function GoogleErrorPage() {
  const app = qs('#app')!;

  // Parse error from query string
  const params = new URLSearchParams(window.location.search);
  const errorMsg = params.get("error") || "Google ile giriş sırasında bir hata oluştu.";

  app.innerHTML = `
    <div class="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      <div class="bg-gray-900 rounded-xl shadow-lg p-8 w-full max-w-md border border-gray-700">
        <h2 class="text-2xl font-bold text-white mb-4 text-center">Google ile Giriş Başarısız</h2>
        <div class="bg-red-100 text-red-700 rounded p-4 mb-6 text-center border border-red-300">
          ${errorMsg}
        </div>
        <button id="otherMethodsBtn" class="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition">
          Diğer Yöntemlerle Giriş Yap
        </button>
      </div>
    </div>
  `;

  document.body.className = ''; // Remove any previous page-specific classes

  document.getElementById("otherMethodsBtn")?.addEventListener("click", () => {
    navigateTo("/login");
  });
}