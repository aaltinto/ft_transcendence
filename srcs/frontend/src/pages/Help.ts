import { navigateTo } from "../router";
import '../styles/Dashboard.css';

declare global {
  interface Window {
    currentStep?: number;
    showStep?: (step: number) => void;
    nextStep?: () => void;
    prevStep?: () => void;
  }
}

export function HelpPage() {
  const app = document.querySelector<HTMLDivElement>('#app')!;

  const tutorials = [
    {
      title: "🎮 Oyun Oynama",
      icon: "🏓",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Klasik Pong Oynama</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• Dashboard'da "Klasik Pong" kartına tıklayın</li>
          <li>• "Oyuna Başla" butonuna basın</li>
          <li>• W/S tuşları ile sol racketi kontrol edin</li>
          <li>• Yukarı/Aşağı ok tuşları ile sağ racketi kontrol edin</li>
          <li>• İlk 7 sayıya ulaşan oyunu kazanır</li>
        </ul>
        <div class="mt-4 p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
          <p class="text-blue-200 text-sm">💡 İpucu: Topu köşe açısından vurmaya çalışın!</p>
        </div>
      `
    },
    {
      title: "👥 Çok Oyunculu Oyun",
      icon: "🤝",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Arkadaşlarınızla Oynayın</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• "Çok Oyunculu" kartına tıklayın</li>
          <li>• "Odaya Katıl" butonuna basın</li>
          <li>• Oda kodu oluşturun veya mevcut bir odaya katılın</li>
          <li>• Arkadaşınızın katılmasını bekleyin</li>
          <li>• Oyun otomatik olarak başlayacak</li>
        </ul>
        <div class="mt-4 p-3 bg-green-500/20 rounded-lg border border-green-500/30">
          <p class="text-green-200 text-sm">💡 İpucu: Oda kodunu arkadaşlarınızla paylaşın!</p>
        </div>
      `
    },
    {
      title: "🏆 Turnuva Sistemi",
      icon: "👑",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Şampiyonluk İçin Yarışın</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• "Turnuva" kartına tıklayın</li>
          <li>• "Turnuvaya Katıl" butonuna basın</li>
          <li>• Turnuva başlamasını bekleyin (minimum 4 oyuncu)</li>
          <li>• Eleme turlarında rakiplerinizi yenin</li>
          <li>• Finale çıkarak şampiyon olun</li>
        </ul>
        <div class="mt-4 p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
          <p class="text-yellow-200 text-sm">🏆 Kazanç: Turnuva birincisi +500 puan alır!</p>
        </div>
      `
    },
    {
      title: "💬 Sohbet Sistemi",
      icon: "💭",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Diğer Oyuncularla İletişim</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• "Sohbet" kartına tıklayın</li>
          <li>• Genel sohbet odasına katılın</li>
          <li>• Özel mesaj göndermek için kullanıcı adına tıklayın</li>
          <li>• Emoji ve sticker kullanabilirsiniz</li>
          <li>• Uygunsuz davranışları bildirebilirsiniz</li>
        </ul>
        <div class="mt-4 p-3 bg-pink-500/20 rounded-lg border border-pink-500/30">
          <p class="text-pink-200 text-sm">⚠️ Uyarı: Saygılı iletişim kurallarına uyun!</p>
        </div>
      `
    },
    {
      title: "👤 Profil Yönetimi",
      icon: "⚙️",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Profilinizi Özelleştirin</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• Sağ üstteki profil fotoğrafına tıklayın</li>
          <li>• "Düzenle" butonu ile bilgilerinizi güncelleyin</li>
          <li>• Avatar'ınızı değiştirmek için üzerine tıklayın</li>
          <li>• İstatistiklerinizi ve başarılarınızı görüntüleyin</li>
          <li>• Son maçlarınızı takip edin</li>
        </ul>
        <div class="mt-4 p-3 bg-purple-500/20 rounded-lg border border-purple-500/30">
          <p class="text-purple-200 text-sm">✨ İpucu: Profil fotoğrafınızı sık sık değiştirin!</p>
        </div>
      `
    },
    {
      title: "📊 Sıralama Sistemi",
      icon: "📈",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Nasıl Sıralamada Yükselirim?</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• Her kazandığınız oyun +10 puan</li>
          <li>• Kaybettiğiniz oyun -5 puan</li>
          <li>• Turnuva birinciliği +500 puan</li>
          <li>• Günlük giriş bonusu +5 puan</li>
          <li>• Kazanma oranınız da önemli!</li>
        </ul>
        <div class="mt-4 p-3 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
          <p class="text-indigo-200 text-sm">🎯 Hedef: 3000+ puan ile efsane ligine çıkın!</p>
        </div>
      `
    },
    {
      title: "🎨 Tema ve Ayarlar",
      icon: "🌙",
      content: `
        <h4 class="text-lg font-bold text-white mb-3">Arayüzü Özelleştirin</h4>
        <ul class="space-y-2 text-gray-300">
          <li>• Sol menüden "Ayarlar"a tıklayın</li>
          <li>• "Tema" seçeneğinden gece/gündüz modu seçin</li>
          <li>• "Dil Seçenekleri"nden Türkçe/İngilizce arası geçiş yapın</li>
          <li>• Bildirim ayarlarınızı düzenleyin</li>
          <li>• Ses efektlerini açıp kapatabilirsiniz</li>
        </ul>
        <div class="mt-4 p-3 bg-gray-500/20 rounded-lg border border-gray-500/30">
          <p class="text-gray-200 text-sm">🎭 Tema tercihiniz kaydedilir ve hatırlanır!</p>
        </div>
      `
    }
  ];

  app.innerHTML = `
    <div class="fixed inset-0 z-0">
      <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
      <div class="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full animate-float"></div>
      <div class="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-lg rotate-45 animate-bounce-slow"></div>
      <div class="absolute bottom-20 left-1/3 w-12 h-12 bg-pink-500/20 rounded-full animate-float delay-1000"></div>
    </div>
    
    <div class="relative z-10 min-h-screen">
      <!-- Header -->
      <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
        <div class="flex justify-between items-center">
          <button id="backBtn" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2 border border-white/20">
            <span>←</span>
            <span>Geri Dön</span>
          </button>
          <h1 class="text-2xl font-bold text-white">❓ Yardım & Rehber</h1>
          <div class="w-24"></div> <!-- Spacer for centering -->
        </div>
      </nav>

      <!-- Help Content -->
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-4xl mx-auto">
          
          <!-- Welcome Section -->
          <div class="text-center mb-8">
            <div class="text-6xl mb-4">🎮</div>
            <h2 class="text-3xl font-bold text-white mb-4">Transcendence Oyun Rehberi</h2>
            <p class="text-xl text-gray-300">En eğlenceli ping pong deneyimi için her şeyi öğrenin!</p>
          </div>

          <!-- Tutorial Navigation -->
          <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg mb-8">
            <h3 class="text-xl font-bold text-white mb-6 flex items-center">
              <span class="text-2xl mr-3">📚</span>
              Rehber Konuları
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${tutorials.map((tutorial, index) => `
                <button onclick="window.showStep && window.showStep(${index})" class="tutorial-card bg-white/5 hover:bg-white/10 p-4 rounded-xl transition-all duration-200 border border-white/10 hover:border-white/20 text-left">
                  <div class="text-3xl mb-2">${tutorial.icon}</div>
                  <div class="font-bold text-white text-sm">${tutorial.title}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Tutorial Content -->
          <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
            <div id="tutorialContent">
              <div class="text-center py-12">
                <div class="text-6xl mb-4">👆</div>
                <h3 class="text-xl font-bold text-white mb-4">Bir Konu Seçin</h3>
                <p class="text-gray-300">Yukarıdaki konulardan birine tıklayarak detaylı rehberi görüntüleyin.</p>
              </div>
            </div>
            
            <!-- Navigation Buttons -->
            <div id="tutorialNavigation" class="hidden mt-6 flex justify-between items-center">
              <button id="prevBtn" class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2">
                <span>←</span>
                <span>Önceki</span>
              </button>
              
              <div id="stepIndicator" class="flex space-x-2">
                ${tutorials.map((_, index) => `
                  <div class="step-dot w-3 h-3 rounded-full bg-white/30" data-step="${index}"></div>
                `).join('')}
              </div>
              
              <button id="nextBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2">
                <span>Sonraki</span>
                <span>→</span>
              </button>
            </div>
          </div>

          <!-- Quick Tips -->
          <div class="mt-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
            <h3 class="text-xl font-bold text-white mb-6 flex items-center">
              <span class="text-2xl mr-3">💡</span>
              Hızlı İpuçları
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="bg-white/5 rounded-xl p-4">
                <div class="text-2xl mb-2">⌨️</div>
                <h4 class="font-bold text-white mb-2">Klavye Kısayolları</h4>
                <ul class="text-gray-300 text-sm space-y-1">
                  <li>• ESC: Menüyü kapat</li>
                  <li>• P: Oyunu duraklat</li>
                  <li>• Enter: Mesaj gönder</li>
                </ul>
              </div>
              <div class="bg-white/5 rounded-xl p-4">
                <div class="text-2xl mb-2">🏅</div>
                <h4 class="font-bold text-white mb-2">Başarılar</h4>
                <ul class="text-gray-300 text-sm space-y-1">
                  <li>• İlk galibiyet: +50 bonus puan</li>
                  <li>• 10 maç kazanma: Özel badge</li>
                  <li>• Turnuva şampiyonu: Unvan</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Helper function
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;
  const qsa = (sel: string) => Array.from(document.querySelectorAll(sel)) as HTMLElement[];

  // Initialize step tracking
  window.currentStep = -1;

  // Show specific tutorial step
  window.showStep = (step: number) => {
    window.currentStep = step;
    const tutorial = tutorials[step];
    const content = qs('#tutorialContent');
    const navigation = qs('#tutorialNavigation');
    
    content.innerHTML = `
      <div class="tutorial-step">
        <div class="flex items-center mb-6">
          <div class="text-4xl mr-4">${tutorial.icon}</div>
          <h3 class="text-2xl font-bold text-white">${tutorial.title}</h3>
        </div>
        <div class="tutorial-body">
          ${tutorial.content}
        </div>
      </div>
    `;
    
    navigation.classList.remove('hidden');
    
    // Update step indicators
    qsa('.step-dot').forEach((dot, index) => {
      if (index === step) {
        dot.className = 'step-dot w-3 h-3 rounded-full bg-purple-500';
      } else {
        dot.className = 'step-dot w-3 h-3 rounded-full bg-white/30';
      }
    });
    
    // Update navigation buttons
    const prevBtn = qs('#prevBtn') as HTMLButtonElement;
    const nextBtn = qs('#nextBtn') as HTMLButtonElement;
    
    prevBtn.disabled = step === 0;
    nextBtn.disabled = step === tutorials.length - 1;
    
    if (step === 0) {
      prevBtn.style.opacity = '0.5';
      prevBtn.style.cursor = 'not-allowed';
    } else {
      prevBtn.style.opacity = '1';
      prevBtn.style.cursor = 'pointer';
    }
    
    if (step === tutorials.length - 1) {
      nextBtn.innerHTML = '<span>Tamamlandı</span> <span>✓</span>';
      nextBtn.style.opacity = '0.5';
      nextBtn.style.cursor = 'not-allowed';
    } else {
      nextBtn.innerHTML = '<span>Sonraki</span> <span>→</span>';
      nextBtn.style.opacity = '1';
      nextBtn.style.cursor = 'pointer';
    }
  };

  // Next step function
  window.nextStep = () => {
    if (window.currentStep! < tutorials.length - 1) {
      window.showStep!(window.currentStep! + 1);
    }
  };

  // Previous step function
  window.prevStep = () => {
    if (window.currentStep! > 0) {
      window.showStep!(window.currentStep! - 1);
    }
  };

  // Event Listeners
  
  // Back button
  qs('#backBtn').addEventListener('click', () => {
    navigateTo('/');
  });

  // Navigation buttons
  qs('#nextBtn').addEventListener('click', () => {
    window.nextStep && window.nextStep();
  });
  
  qs('#prevBtn').addEventListener('click', () => {
    window.prevStep && window.prevStep();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (window.currentStep !== -1) {
      if (e.key === 'ArrowRight' && window.currentStep! < tutorials.length - 1) {
        window.nextStep && window.nextStep();
      } else if (e.key === 'ArrowLeft' && window.currentStep! > 0) {
        window.prevStep && window.prevStep();
      } else if (e.key === 'Escape') {
        navigateTo('/');
      }
    }
  });
}
