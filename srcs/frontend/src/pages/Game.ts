import { navigateTo } from "../router";
import '../styles/Game.css';
import '../game/gameClient';
import tokenClass from "../utils/token";

declare global {
  interface Window {
    updateDebugInfo?: (info: any) => void;
    __authToken?: string; // add global token for game clients
  }
}

export async function GamePage() {
  const Token = new tokenClass();
  // Token kontrolü
  const token = Token.getToken();
  if (!token) {
    const result = await Token.refreshToken();
    if (!result.success) {
      window.location.href = '/login';
      return;
    }
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;

  app.innerHTML = `
    <!-- Debug Info -->
    <div class="debug-info" id="debugInfo">
      <div>WebSocket Status: <span id="wsStatus">Disconnected</span></div>
      <div>Connection ID: <span id="connectionId">None</span></div>
      <div>Game ID: <span id="gameId">None</span></div>
      <div>Player ID: <span id="playerId">None</span></div>
    </div>

    <!-- Header
    <div class="relative top-0 left-0 right-0 p-4 z-10">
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
    </div>  -->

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
  `;

  // Event listeners
  const backBtn = document.getElementById('backToDashboard');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      navigateTo('/');
    });
  }

  // Debug info güncelleme fonksiyonları
  window.updateDebugInfo = function(info: any) {
    Object.keys(info).forEach(key => {
      const element = document.getElementById(key);
      if (element) element.textContent = info[key];
    });
  };

  // After ensuring/refreshing token, set a global and keep a local reference
  const finalToken = Token.getToken();
  if (finalToken) {
    window.__authToken = finalToken;
  }

  // Game.js yüklendikten sonra PongGameClient'ı başlat
  // DOM element'leri oluşturulduktan sonra çalıştır
  let attempts = 0;
  const initGame = () => {
    console.log('initGame çağrıldı, window.PongGameClient:', (window as any).PongGameClient);
    console.log('window objesi:', Object.keys(window).filter(key => key.includes('Pong')));
    
    if (typeof window !== 'undefined' && (window as any).PongGameClient) {
      console.log('PongGameClient bulundu, oyun başlatılıyor...');
      // Pass token to client explicitly
      new (window as any).PongGameClient({ token: window.__authToken });
    } else {
      console.log('PongGameClient henüz yüklenmedi, tekrar deneniyor...');
      // Maksimum 10 deneme yap
      if (attempts > 10) {
        console.error('PongGameClient 10 deneme sonra bulunamadı!');
        return;
      }
      attempts++;
      setTimeout(initGame, 200);
    }
  };
  
  // Game.js dosyasını manuel olarak yükle
  const loadGameJS = () => {
    console.log('Game.js manuel olarak yükleniyor...');
    const script = document.createElement('script');
    // Cache busting: immutable cache'i delmek için versiyon parametresi ekle
    script.src = `/game.js?v=${Date.now()}`;
    script.onload = () => {
      console.log('Game.js yüklendi, PongGameClient başlatılıyor...');
      setTimeout(initGame, 100);
    };
    script.onerror = () => {
      console.error('Game.js yüklenemedi!');
    };
    document.head.appendChild(script);
  };
  
  // Manuel yükleme
  loadGameJS();
}
