import { navigateTo } from "../router";
import '../styles/Dashboard.css'; // Mevcut stil dosyasını kullanıyoruz

declare global {
  interface Window {
    editProfile?: () => void;
    saveProfile?: () => void;
    changeProfileAvatar?: () => void;
    uploadProfilePhoto?: () => void;
    toggleRecentMatches?: () => void;
  }
}

export function ProfilePage() {
  const app = document.querySelector<HTMLDivElement>('#app')!;

  // Mock kullanıcı verisi
  const userProfile = {
    username: "baba taşıdı",
    email: "babatasidi@transcendence.com",
    joinDate: "15 Ağustos 2024",
    totalGames: 156,
    wins: 139,
    losses: 17,
    winRate: 89,
    rank: 1,
    points: 2847,
    avatar: "🎮",
    status: "online",
    favoriteGame: "Classic Pong",
    achievements: [
      { name: "İlk Galibiet", icon: "🏆", description: "İlk oyununu kazan" },
      { name: "Seri Galibiyet", icon: "🔥", description: "Arka arkaya 10 oyun kazan" },
      { name: "Pong Ustası", icon: "🎯", description: "100 oyun kazan" },
      { name: "Efsane", icon: "⭐", description: "Lider tablosunda 1. ol" }
    ],
    recentMatches: [
      { opponent: "ADTOP", result: "win", score: "7-3", date: "30 Ağustos 2024" },
      { opponent: "ProGamer42", result: "win", score: "7-5", date: "29 Ağustos 2024" },
      { opponent: "GameMaster99", result: "win", score: "7-2", date: "28 Ağustos 2024" },
      { opponent: "PingPongPro", result: "loss", score: "5-7", date: "27 Ağustos 2024" },
      { opponent: "SpeedyPlayer", result: "win", score: "7-4", date: "26 Ağustos 2024" },
      { opponent: "TableTennis", result: "win", score: "7-1", date: "25 Ağustos 2024" },
      { opponent: "Champion2024", result: "loss", score: "4-7", date: "24 Ağustos 2024" },
      { opponent: "RocketPong", result: "win", score: "7-6", date: "23 Ağustos 2024" }
    ]
  };

  app.innerHTML = `
    <div class="fixed inset-0 z-0">
      <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
      <div class="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full animate-float"></div>
      <div class="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-lg rotate-45 animate-bounce-slow"></div>
      <div class="absolute bottom-20 left-1/3 w-12 h-12 bg-pink-500/20 rounded-full animate-float delay-1000"></div>
      <div class="absolute top-1/3 right-10 w-14 h-14 bg-yellow-500/20 rounded-lg rotate-12 animate-bounce-slow delay-500"></div>
    </div>
    
    <div class="relative z-10 min-h-screen">
      <!-- Header -->
      <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
        <div class="flex justify-between items-center">
          <button id="backBtn" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2 border border-white/20">
            <span>←</span>
            <span>Geri Dön</span>
          </button>
          <h1 class="text-2xl font-bold text-white">👤 Profil</h1>
          <button id="editProfileBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-purple-500/30">
            ✏️ Düzenle
          </button>
        </div>
      </nav>

      <!-- Profile Content -->
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Sol Panel - Profil Bilgileri -->
          <div class="lg:col-span-1">
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <!-- Avatar ve Temel Bilgiler -->
              <div class="text-center mb-6">
                <div id="profileAvatar" class="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-4xl cursor-pointer hover:scale-110 transition-transform duration-200 border-4 border-white/30">
                  ${userProfile.avatar}
                </div>
                <h2 class="text-2xl font-bold text-white mt-4">${userProfile.username}</h2>
                <div class="flex items-center justify-center space-x-2 mt-2">
                  <span class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                  <span class="text-green-400 font-medium">${userProfile.status}</span>
                </div>
                <div class="mt-3 text-gray-300">
                  <p class="text-sm">${userProfile.email}</p>
                  <p class="text-sm">Katılım: ${userProfile.joinDate}</p>
                </div>
              </div>

              <!-- İstatistikler -->
              <div class="space-y-4">
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Sıralama</span>
                    <span class="text-2xl font-bold text-yellow-500">#${userProfile.rank}</span>
                  </div>
                </div>
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Toplam Puan</span>
                    <span class="text-2xl font-bold text-purple-400">${userProfile.points}</span>
                  </div>
                </div>
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Kazanma Oranı</span>
                    <span class="text-2xl font-bold text-green-400">${userProfile.winRate}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sağ Panel - Detaylı Bilgiler -->
          <div class="lg:col-span-2 space-y-8">
            
            <!-- Oyun İstatistikleri -->
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">📊</span>
                Oyun İstatistikleri
              </h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-blue-400">${userProfile.totalGames}</div>
                  <div class="text-gray-300 text-sm">Toplam Oyun</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-green-400">${userProfile.wins}</div>
                  <div class="text-gray-300 text-sm">Galibiyet</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-red-400">${userProfile.losses}</div>
                  <div class="text-gray-300 text-sm">Mağlubiyet</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-purple-400">${userProfile.winRate}%</div>
                  <div class="text-gray-300 text-sm">Başarı Oranı</div>
                </div>
              </div>
            </div>

            <!-- Başarılar -->
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">🏆</span>
                Başarılar
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${userProfile.achievements.map(achievement => `
                  <div class="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors duration-200">
                    <div class="flex items-start space-x-3">
                      <div class="text-3xl">${achievement.icon}</div>
                      <div>
                        <h4 class="font-bold text-white">${achievement.name}</h4>
                        <p class="text-gray-300 text-sm">${achievement.description}</p>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Son Maçlar -->
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">🎮</span>
                Son Maçlar
              </h3>
              <div class="space-y-3" id="recentMatchesList">
                ${userProfile.recentMatches.slice(0, 3).map(match => `
                  <div class="bg-white/5 rounded-xl p-4 flex justify-between items-center hover:bg-white/10 transition-colors duration-200">
                    <div class="flex items-center space-x-4">
                      <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-xl">
                        🏓
                      </div>
                      <div>
                        <div class="font-bold text-white">vs ${match.opponent}</div>
                        <div class="text-gray-300 text-sm">${match.date}</div>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="font-bold ${match.result === 'win' ? 'text-green-400' : 'text-red-400'}">
                        ${match.result === 'win' ? 'GALİBİYET' : 'MAĞLUBİYET'}
                      </div>
                      <div class="text-gray-300 text-sm">${match.score}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div id="extendedRecentMatches" class="hidden space-y-3 mt-3">
                ${userProfile.recentMatches.slice(3).map(match => `
                  <div class="bg-white/5 rounded-xl p-4 flex justify-between items-center hover:bg-white/10 transition-colors duration-200">
                    <div class="flex items-center space-x-4">
                      <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-xl">
                        🏓
                      </div>
                      <div>
                        <div class="font-bold text-white">vs ${match.opponent}</div>
                        <div class="text-gray-300 text-sm">${match.date}</div>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="font-bold ${match.result === 'win' ? 'text-green-400' : 'text-red-400'}">
                        ${match.result === 'win' ? 'GALİBİYET' : 'MAĞLUBİYET'}
                      </div>
                      <div class="text-gray-300 text-sm">${match.score}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="mt-4 text-center">
                <button id="recentMatchesToggle" class="btn bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-xl transition-all duration-200">
                  Daha Fazla Göster
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Profile Modal -->
    <div id="editProfileModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
      <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-md w-full">
        <h3 class="text-xl font-bold text-white mb-6">Profili Düzenle</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-gray-300 text-sm mb-2">Kullanıcı Adı</label>
            <input id="editUsername" type="text" value="${userProfile.username}" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div>
            <label class="block text-gray-300 text-sm mb-2">E-posta</label>
            <input id="editEmail" type="email" value="${userProfile.email}" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div class="flex space-x-3 pt-4">
            <button id="saveProfileBtn" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl transition-colors duration-200">
              Kaydet
            </button>
            <button id="cancelEditBtn" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-xl transition-colors duration-200">
              İptal
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Helper function
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;

  // Event Listeners
  
  // Back button
  qs('#backBtn').addEventListener('click', () => {
    navigateTo('/');
  });

  // Edit profile button
  window.editProfile = () => {
    const modal = qs('#editProfileModal');
    modal.classList.remove('hidden');
  };
  
  qs('#editProfileBtn').addEventListener('click', () => {
    window.editProfile && window.editProfile();
  });

  // Save profile
  window.saveProfile = () => {
    const modal = qs('#editProfileModal');
    const newUsername = (qs('#editUsername') as HTMLInputElement).value;
    const newEmail = (qs('#editEmail') as HTMLInputElement).value;
    
    // Burada gerçek uygulamada API çağrısı yapılacak
    console.log('Profil güncellendi:', { username: newUsername, email: newEmail });
    
    modal.classList.add('hidden');
    
    // Show notification (Dashboard'dan gelen global function)
    if (window.showNotification) {
      window.showNotification('✅', 'Profil başarıyla güncellendi!');
    }
  };
  
  qs('#saveProfileBtn').addEventListener('click', () => {
    window.saveProfile && window.saveProfile();
  });

  // Cancel edit
  qs('#cancelEditBtn').addEventListener('click', () => {
    qs('#editProfileModal').classList.add('hidden');
  });

  // Change avatar
  window.changeProfileAvatar = () => {
    const avatars = ['👤','🎮','🏓','🎯','🚀','⭐','💎','🔥','🎲','🌟','👑','🦄','🐉','⚡','🌈'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    qs('#profileAvatar').textContent = randomAvatar;
    
    if (window.showNotification) {
      window.showNotification('✨', 'Avatar değiştirildi!');
    }
  };
  
  qs('#profileAvatar').addEventListener('click', () => {
    window.changeProfileAvatar && window.changeProfileAvatar();
  });

  // Recent matches toggle
  let recentMatchesExpanded = false;
  window.toggleRecentMatches = () => {
    const extendedMatches = qs('#extendedRecentMatches');
    const toggleBtn = qs('#recentMatchesToggle');
    
    recentMatchesExpanded = !recentMatchesExpanded;
    
    if (recentMatchesExpanded) {
      extendedMatches.classList.remove('hidden');
      toggleBtn.textContent = 'Daha Az Göster';
    } else {
      extendedMatches.classList.add('hidden');
      toggleBtn.textContent = 'Daha Fazla Göster';
    }
  };
  
  qs('#recentMatchesToggle').addEventListener('click', () => {
    window.toggleRecentMatches && window.toggleRecentMatches();
  });

  // Modal close on outside click
  qs('#editProfileModal').addEventListener('click', (e) => {
    if (e.target === qs('#editProfileModal')) {
      qs('#editProfileModal').classList.add('hidden');
    }
  });

  // ESC key to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      qs('#editProfileModal').classList.add('hidden');
    }
  });
}
