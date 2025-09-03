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

  // Get username from URL parameter or use current user
  const urlParams = new URLSearchParams(window.location.search);
  const targetUsername = urlParams.get('user');
  const isViewingOtherUser = !!targetUsername;

  // Initialize with loading state
  app.innerHTML = `
    <div class="fixed inset-0 z-0">
      <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
    </div>
    
    <div class="relative z-10 min-h-screen">
      <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
        <div class="flex justify-between items-center">
          <button id="backBtn" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2 border border-white/20">
            <span>←</span>
            <span>Geri Dön</span>
          </button>
          <h1 class="text-2xl font-bold text-white">👤 Profil</h1>
          <div class="w-20"></div>
        </div>
      </nav>
      
      <div class="container mx-auto px-4 py-8">
        <div class="flex items-center justify-center min-h-[400px]">
          <div class="text-center text-white">
            <div class="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Profil yükleniyor...</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Back button functionality
  const backBtn = document.querySelector('#backBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      navigateTo('/dashboard');
    });
  }

  // Load user profile data
  loadUserProfile(targetUsername || undefined);

  async function loadUserProfile(username?: string) {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigateTo('/login');
        return;
      }

      let url = '/api/user/profile';
      if (username) {
        url += `?username=${encodeURIComponent(username)}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          renderUserNotFound();
          return;
        }
        throw new Error(`Profile request failed: ${response.statusText}`);
      }

      const userProfile = await response.json();
      renderProfile(userProfile, isViewingOtherUser);

    } catch (error) {
      console.error('Profile loading error:', error);
      renderProfileError();
    }
  }

  function renderProfile(userProfile: any, isOtherUser: boolean) {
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
            <h1 class="text-2xl font-bold text-white">👤 ${isOtherUser ? userProfile.username + ' - Profil' : 'Profil'}</h1>
            ${!isOtherUser ? `
              <button id="editProfileBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-purple-500/30">
                ✏️ Düzenle
              </button>
            ` : '<div class="w-20"></div>'}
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
                  <div id="profileAvatar" class="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-4xl ${!isOtherUser ? 'cursor-pointer hover:scale-110' : ''} transition-transform duration-200 border-4 border-white/30">
                    ${userProfile.avatar_url ? 
                      `<img src="${userProfile.avatar_url}" alt="${userProfile.username}" class="w-24 h-24 rounded-full object-cover">` : 
                      '👤'
                    }
                  </div>
                  <h2 class="text-2xl font-bold text-white mt-4">${userProfile.username || userProfile.display_name || 'Bilinmeyen Kullanıcı'}</h2>
                  <div class="flex items-center justify-center space-x-2 mt-2">
                    <span class="w-3 h-3 ${userProfile.status === 'online' ? 'bg-green-500' : 'bg-gray-500'} rounded-full ${userProfile.status === 'online' ? 'animate-pulse' : ''}"></span>
                    <span class="${userProfile.status === 'online' ? 'text-green-400' : 'text-gray-400'} font-medium">${userProfile.status === 'online' ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
                  </div>
                  ${userProfile.email && !isOtherUser ? `
                    <div class="mt-3 text-gray-300">
                      <p class="text-sm">${userProfile.email}</p>
                    </div>
                  ` : ''}
                  ${userProfile.created_at ? `
                    <div class="mt-2 text-gray-300">
                      <p class="text-sm">Katılım: ${new Date(userProfile.created_at).toLocaleDateString('tr-TR')}</p>
                    </div>
                  ` : ''}
                </div>

                <!-- İstatistikler -->
                <div class="space-y-4">
                  <div class="bg-white/5 rounded-xl p-4">
                    <div class="flex justify-between items-center">
                      <span class="text-gray-300">Seviye</span>
                      <span class="text-white font-bold">${userProfile.level || 1}</span>
                    </div>
                  </div>
                  
                  <div class="bg-white/5 rounded-xl p-4">
                    <div class="flex justify-between items-center">
                      <span class="text-gray-300">Toplam Puan</span>
                      <span class="text-white font-bold">${userProfile.total_score || 0}</span>
                    </div>
                  </div>
                  
                  <div class="bg-white/5 rounded-xl p-4">
                    <div class="flex justify-between items-center">
                      <span class="text-gray-300">Ülke</span>
                      <span class="text-white font-bold">${userProfile.country || 'Bilinmiyor'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Sağ Panel - Aktiviteler ve Detaylar -->
            <div class="lg:col-span-2">
              <div class="space-y-6">
                <!-- Oyun Geçmişi -->
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
                  <h3 class="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                    <span>🎮</span>
                    <span>Oyun Geçmişi</span>
                  </h3>
                  <div class="space-y-3">
                    <div class="bg-white/5 rounded-xl p-4 flex justify-between items-center">
                      <div>
                        <p class="text-white font-medium">Son Aktif</p>
                        <p class="text-gray-400 text-sm">${userProfile.last_active ? new Date(userProfile.last_active).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-green-400 font-bold text-lg">Aktif Oyuncu</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Hakkında -->
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
                  <h3 class="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                    <span>📝</span>
                    <span>Hakkında</span>
                  </h3>
                  <div class="text-gray-300">
                    <p>${userProfile.bio || 'Bu kullanıcı henüz bir biyografi eklememiş.'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    setupEventListeners(isOtherUser);
  }

  function renderUserNotFound() {
    app.innerHTML = `
      <div class="fixed inset-0 z-0">
        <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      </div>
      
      <div class="relative z-10 min-h-screen">
        <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
          <div class="flex justify-between items-center">
            <button id="backBtn" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2 border border-white/20">
              <span>←</span>
              <span>Geri Dön</span>
            </button>
            <h1 class="text-2xl font-bold text-white">👤 Profil</h1>
            <div class="w-20"></div>
          </div>
        </nav>
        
        <div class="container mx-auto px-4 py-8">
          <div class="flex items-center justify-center min-h-[400px]">
            <div class="text-center text-white bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <div class="text-6xl mb-4">🚫</div>
              <h2 class="text-2xl font-bold mb-2">Kullanıcı Bulunamadı</h2>
              <p class="text-gray-300 mb-4">Aradığınız kullanıcı mevcut değil veya silinmiş olabilir.</p>
              <button id="backToDashboard" class="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl transition-all duration-200">
                Dashboard'a Dön
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.querySelector('#backBtn')?.addEventListener('click', () => navigateTo('/dashboard'));
    document.querySelector('#backToDashboard')?.addEventListener('click', () => navigateTo('/dashboard'));
  }

  function renderProfileError() {
    app.innerHTML = `
      <div class="fixed inset-0 z-0">
        <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      </div>
      
      <div class="relative z-10 min-h-screen">
        <nav class="bg-black/20 backdrop-blur-lg border-b border-white/10 px-8 py-4">
          <div class="flex justify-between items-center">
            <button id="backBtn" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all duration-200 flex items-center space-x-2 border border-white/20">
              <span>←</span>
              <span>Geri Dön</span>
            </button>
            <h1 class="text-2xl font-bold text-white">👤 Profil</h1>
            <div class="w-20"></div>
          </div>
        </nav>
        
        <div class="container mx-auto px-4 py-8">
          <div class="flex items-center justify-center min-h-[400px]">
            <div class="text-center text-white bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <div class="text-6xl mb-4">⚠️</div>
              <h2 class="text-2xl font-bold mb-2">Hata Oluştu</h2>
              <p class="text-gray-300 mb-4">Profil yüklenirken bir hata oluştu.</p>
              <button id="retryBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl transition-all duration-200 mr-2">
                Tekrar Dene
              </button>
              <button id="backToDashboard" class="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-xl transition-all duration-200">
                Dashboard'a Dön
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.querySelector('#backBtn')?.addEventListener('click', () => navigateTo('/dashboard'));
    document.querySelector('#retryBtn')?.addEventListener('click', () => loadUserProfile(targetUsername || undefined));
    document.querySelector('#backToDashboard')?.addEventListener('click', () => navigateTo('/dashboard'));
  }

  function setupEventListeners(isOtherUser: boolean) {
    // Back button
    document.querySelector('#backBtn')?.addEventListener('click', () => {
      navigateTo('/dashboard');
    });

    if (!isOtherUser) {
      // Edit profile button
      document.querySelector('#editProfileBtn')?.addEventListener('click', () => {
        // TODO: Implement profile editing functionality
        console.log('Edit profile clicked');
      });

      // Avatar click for current user
      document.querySelector('#profileAvatar')?.addEventListener('click', () => {
        // TODO: Implement avatar change functionality
        console.log('Avatar clicked');
      });
    }
  }
}
