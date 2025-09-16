// import { navigateTo } from "../router";
import user from "../utils/user";
import fetchWithAuth from "../utils/fetch";
import "../styles/Dashboard.css"; // Mevcut stil dosyasını kullanıyoruz
import  { chatAPI } from '../utils/chatApi.js';

const qs = (selector: string) => document.querySelector(selector);
declare global {
  interface Window {
    editProfile?: () => void;
    saveProfile?: () => void;
    changeProfileAvatar?: () => void;
    uploadProfilePhoto?: () => void;
    toggleRecentMatches?: () => void;
  }

  interface userProfile {
    id: number;
    avatar_url: string;
    username: string;
    status: string;
    matches_played: number;
    matches_won: number;
    last_active: Date;
    created_at: Date;
  }
}
const User = new user();
export async function ProfilePage(
  username: string | null = User.getUsername()
) {
  const app = document.querySelector<HTMLDivElement>("#app")!;

  if (!username) {
    username = User.getUsername();
  }
  const response = await fetchWithAuth(
    `https://localhost:8443/user/profile?username=${username}`,
    { method: "GET" }
  );
  if (!response.ok) {
    throw new Error(`Unexpected status: ${response.status}`);
  }

  const userProfile = (await response.json()) as userProfile;
  console.log("avatar url:", userProfile.avatar_url);
  const createdDate = new Date(userProfile.created_at);
  const formattedCreatedDate = createdDate.toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  app.innerHTML = `
    
    <!-- <div class="relative z-10 min-h-screen"> -->
      <!-- Header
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
      </nav> -->

      <!-- Profile Content -->
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Sol Panel - Profil Bilgileri -->
          <div class="lg:col-span-1">
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <!-- Avatar ve Temel Bilgiler -->
              <div class="text-center mb-6">
                <div id="profileAvatar" class="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-4xl cursor-pointer hover:scale-110 transition-transform duration-200 border-4 border-white/30">
                  <img src="https://localhost:8443${
                    userProfile.avatar_url || "/uploads/default.jpeg"
                  }" alt="Avatar" class="w-full h-full object-cover rounded-full"/>
                </div>
                <h2 class="text-2xl font-bold text-white mt-4">${
                  userProfile.username
                }</h2>
                <div class="flex items-center justify-center space-x-2 mt-2">
                  <span class="w-3 h-3 ${
                    userProfile.status == "online"
                      ? "bg-green-500"
                      : "bg-gray-500"
                  } rounded-full"></span>
                  <span class="${
                    userProfile.status == "online"
                      ? "text-green-400"
                      : "text-gray-400"
                  } font-medium">${userProfile.status}</span>
                </div>
                <div class="mt-3 text-gray-300">
                  <p class="text-sm">${userProfile.id}</p>
                  <p class="text-sm">Katılım: ${formattedCreatedDate}</p>
                </div>
                
                <!-- Buton Alanı -->
                <div class="mt-4 space-y-2">
                  ${User.getUsername() === userProfile.username ? `
                    <button id="editProfileBtn" class="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-purple-500/30">
                      ✏️ Düzenle
                    </button>
                    <button id="friendsBtn" class="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-blue-500/30">
                      👥 Arkadaşlar
                    </button>
                  ` : `
                    <button id="addFriendBtn" class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-green-500/30">
                      ➕ Arkadaş Ekle
                    </button>
                  `}
                </div>
              </div>

              <div class="space-y-4">
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Sıralama</span>
                    <span class="text-2xl font-bold text-yellow-500">#${
                      userProfile.id
                    }</span>
                  </div>
                </div>
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Toplam Puan</span>
                    <span class="text-2xl font-bold text-purple-400">${
                      userProfile.id
                    }</span>
                  </div>
                </div>
                <div class="bg-white/5 rounded-xl p-4">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300">Kazanma Oranı</span>
                    <span class="text-2xl font-bold text-green-400">${
                      userProfile.id
                    }%</span>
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
                  <div class="text-3xl font-bold text-blue-400">${
                    userProfile.matches_played
                  }</div>
                  <div class="text-gray-300 text-sm">Toplam Oyun</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-green-400">${
                    userProfile.matches_won
                  }</div>
                  <div class="text-gray-300 text-sm">Galibiyet</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-red-400">${
                    userProfile.matches_played - userProfile.matches_won
                  }</div>
                  <div class="text-gray-300 text-sm">Mağlubiyet</div>
                </div>
                <div class="bg-white/5 rounded-xl p-4 text-center">
                  <div class="text-3xl font-bold text-purple-400">${
                    userProfile.matches_played == 0
                      ? 0
                      : (userProfile.matches_won / userProfile.matches_played) *
                        100
                  }%</div>
                  <div class="text-gray-300 text-sm">Başarı Oranı</div>
                </div>
              </div>
            </div>

          <!-- Son Maçlar -->
            <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">🎮</span>
                Son Maçlar
              </h3>
              <div class="space-y-3" id="recentMatchesList">
                ${`
                  <div class="bg-white/5 rounded-xl p-4 flex justify-between items-center hover:bg-white/10 transition-colors duration-200">
                    <div class="flex items-center space-x-4">
                      <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-xl">
                        🏓
                      </div>
                      <div>
                        <div class="font-bold text-white">vs ${userProfile.id}</div>
                        <div class="text-gray-300 text-sm">${userProfile.id}</div>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="font-bold ${'win' === 'win' ? 'text-green-400' : 'text-red-400'}">
                        ${'win' === 'win' ? 'GALİBİYET' : 'MAĞLUBİYET'}
                      </div>
                      <div class="text-gray-300 text-sm">${userProfile.id}</div>
                    </div>
                  </div>
                `}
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
    </div>

    <!-- Edit Profile Modal -->
    <div id="editProfileModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
      <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-md w-full">
        <h3 class="text-xl font-bold text-white mb-6">Profili Düzenle</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-gray-300 text-sm mb-2">Kullanıcı Adı</label>
            <input id="editUsername" type="text" value="${
              userProfile.username
            }" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div>
            <label class="block text-gray-300 text-sm mb-2">Şifre</label>
            <input id="editPassword" type="password" placeholder="Yeni şifre girin" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div class="flex space-x-3 pt-4">
            <button id="saveProfileBtn" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl transition-colors duration-200">
              Kaydet
            </button>
            <button id="deleteAccountBtn" class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl transition-colors duration-200">
              Hesabı Sil
            </button>
            <button id="cancelEditBtn" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-xl transition-colors duration-200">
              İptal
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Friends Modal -->
    <div id="friendsModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
      <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-lg w-full max-h-[80vh] overflow-hidden">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-white flex items-center">
            <span class="text-2xl mr-3">👥</span>
            Arkadaşlar
          </h3>
          <button id="closeFriendsBtn" class="text-gray-400 hover:text-white transition-colors duration-200 text-2xl">
            ×
          </button>
        </div>
        
        <div class="overflow-y-auto max-h-[60vh]">
          <!-- Arkadaş listesi - backend'den gelecek -->
          <div class="space-y-3 hidden" id="friendsList">
            <!-- Gerçek arkadaşlar buraya yüklenecek -->
          </div>
          
          <!-- Arkadaş yoksa gösterilecek mesaj -->
          <div id="noFriendsMessage" class="text-center py-12 text-gray-400">
            <div class="text-6xl mb-4">👥</div>
            <p class="text-xl font-medium mb-3 text-white">Henüz arkadaşınız yok</p>
            <p class="text-sm text-gray-300 mb-4">Diğer kullanıcıları keşfedin ve arkadaş ekleyerek sohbet etmeye başlayın!</p>
            <div class="flex items-center justify-center space-x-2 text-purple-400">
              <span class="text-sm">💡</span>
              <span class="text-sm">İpucu: Profil sayfalarından arkadaş ekleyebilirsiniz</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Helper function
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;

  // Event Listeners

  // Edit profile button
  window.editProfile = () => {
    const modal = qs("#editProfileModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };

  qs("#editProfileBtn")?.addEventListener("click", () => {
    window.editProfile && window.editProfile();
  });

  // Add friend button
  qs("#addFriendBtn")?.addEventListener("click", async () => {
    console.log("📤 Arkadaş ekleme butonuna tıklandı:", userProfile.username, "ID:", userProfile.id);
    
    try {
      console.log("🔄 Sending friend request...");
      const result = await chatAPI.sendFriendRequest(userProfile.id);
      console.log("📊 Friend request result:", result);
      
      if (result.success) {
        console.log("✅ Friend request sent successfully");
        if (window.showNotification) {
          window.showNotification("✅", `${userProfile.username} kullanıcısına arkadaşlık isteği gönderildi!`);
        }
        
        const addFriendBtn = qs("#addFriendBtn");
        if (addFriendBtn) {
          addFriendBtn.textContent = "📤 İstek Gönderildi";
          addFriendBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
          addFriendBtn.classList.add('bg-yellow-600', 'hover:bg-yellow-700');
          (addFriendBtn as HTMLButtonElement).disabled = true;
        }
      } else {
        console.log("❌ Friend request failed:", result.error);
        if (window.showNotification) {
          window.showNotification("❌", result.error || "Arkadaşlık isteği gönderilemedi");
        }
      }
    } catch (error) {
      console.error("Arkadaş ekleme hatası:", error);
      if (window.showNotification) {
        window.showNotification("❌", "Bir hata oluştu");
      }
    }
  });

  // Friends button
  qs("#friendsBtn")?.addEventListener("click", () => {
    const modal = qs("#friendsModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  });
  // Save profile
  window.saveProfile = () => {
    const modal = qs("#editProfileModal");
    const newUsername = (qs("#editUsername") as HTMLInputElement).value;
    const newPassword = (qs("#editPassword") as HTMLInputElement).value;

    // Burada gerçek uygulamada API çağrısı yapılacak
    console.log("Profil güncellendi:", {
      username: newUsername,
      password: newPassword ? "***" : "değiştirilmedi",
    });

    modal.classList.add("hidden");
    modal.classList.remove("flex");

    // Show notification (Dashboard'dan gelen global function)
    if (window.showNotification) {
      window.showNotification("✅", "Profil başarıyla güncellendi!");
    }
  };

  qs("#saveProfileBtn").addEventListener("click", () => {
    window.saveProfile && window.saveProfile();
  });

  // Delete account button
  qs("#deleteAccountBtn")?.addEventListener("click", () => {
    // Sadece tasarım - backend bağlantısı yok
    const confirmDelete = confirm("Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!");
    
    if (confirmDelete) {
      console.log("Hesap silme onaylandı - sadece frontend demo");
      if (window.showNotification) {
        window.showNotification("⚠️", "Hesap silme işlemi (demo) - Backend bağlantısı yok!");
      }
    }
  });

  // Cancel edit
  qs("#cancelEditBtn").addEventListener("click", () => {
    const modal = qs("#editProfileModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  });

  // Change avatar
  window.changeProfileAvatar = async () => {
    console.log("Clicked");
    if (User.getUsername() != userProfile.username) {
      console.log("Different names than profile");
      return;
    }
    // Create a file input element
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*"; // Only accept image files
    fileInput.style.display = "none";

    // Add change event listener
    fileInput.addEventListener("change", async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          // Create FormData to send the file
          const formData = new FormData();
          formData.append("avatar", file);

          // Upload the file to your backend
          const response = await fetchWithAuth(
            `https://localhost:8443/image?username=${User.getUsername()}`,
            {
              method: "POST",
              body: formData,
            }
          );

          if (response.ok) {
            console.log("response ok");
            const result = await response.json();
            console.log("url:", result.url);
            // Update the avatar image in the DOM
            const avatarImg = document.querySelector(
              "#profileAvatar img"
            ) as HTMLImageElement;
            if (avatarImg && result.url) {
              avatarImg.src = `https://localhost:8443${result.url}`;
            }

            if (window.showNotification) {
              window.showNotification(
                "✅",
                "Profil fotoğrafı başarıyla güncellendi!"
              );
            }
          } else {
            throw new Error("Upload failed");
          }
        } catch (error) {
          console.error("Error uploading avatar:", error);
          if (window.showNotification) {
            window.showNotification(
              "❌",
              "Profil fotoğrafı yüklenirken hata oluştu!"
            );
          }
        }
      }
    });

    // Trigger the file selection dialog
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
  };

  // qs("#profileAvatar").addEventListener("click", () => {
  //   console.log("profile avatar");
  //   window.changeProfileAvatar && window.changeProfileAvatar();
  // });
  setTimeout(() => {
    const profileAvatar = document.querySelector("#profileAvatar");
    if (profileAvatar) {
      console.log("Found profile avatar element, attaching event listener");
      profileAvatar.addEventListener("click", () => {
        console.log("profile avatar clicked");
        window.changeProfileAvatar && window.changeProfileAvatar();
      });
    } else {
      console.error("Profile avatar element not found!");
    }
  }, 100);

  // Recent matches toggle
  let recentMatchesExpanded = false;
  window.toggleRecentMatches = () => {
    const extendedMatches = qs("#extendedRecentMatches");
    const toggleBtn = qs("#recentMatchesToggle");

    recentMatchesExpanded = !recentMatchesExpanded;

    if (recentMatchesExpanded) {
      extendedMatches.classList.remove("hidden");
      toggleBtn.textContent = "Daha Az Göster";
    } else {
      extendedMatches.classList.add("hidden");
      toggleBtn.textContent = "Daha Fazla Göster";
    }
  };

  qs("#recentMatchesToggle").addEventListener("click", () => {
    window.toggleRecentMatches && window.toggleRecentMatches();
  });

  // Modal close on outside click
  qs("#editProfileModal").addEventListener("click", (e) => {
    if (e.target === qs("#editProfileModal")) {
      const modal = qs("#editProfileModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  });

  // Friends modal close events
  qs("#closeFriendsBtn")?.addEventListener("click", () => {
    const modal = qs("#friendsModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  });

  qs("#friendsModal")?.addEventListener("click", (e) => {
    if (e.target === qs("#friendsModal")) {
      const modal = qs("#friendsModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  });

  // ESC key to close modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const editModal = qs("#editProfileModal");
      if (editModal && !editModal.classList.contains("hidden")) {
        editModal.classList.add("hidden");
        editModal.classList.remove("flex");
      }
      const friendsModal = qs("#friendsModal");
      if (friendsModal && !friendsModal.classList.contains("hidden")) {
        friendsModal.classList.add("hidden");
        friendsModal.classList.remove("flex");
      }
    }
  });

  // Check friendship status for other users
  if (User.getUsername() !== userProfile.username) {
    await checkFriendshipStatus(userProfile.id);
  }
}

async function checkFriendshipStatus(friendId: number) {
  try {
    const result = await chatAPI.getFriendshipStatus(friendId);
    const addFriendBtn = qs("#addFriendBtn");
    
    if (addFriendBtn && result.success) {
      const status = result.data?.status;
      
      switch (status) {
        case 'pending':
          addFriendBtn.textContent = "📤 İstek Gönderildi";
          addFriendBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
          addFriendBtn.classList.add('bg-yellow-600', 'hover:bg-yellow-700');
          (addFriendBtn as HTMLButtonElement).disabled = true;
          break;
        case 'accepted':
          addFriendBtn.textContent = "✅ Arkadaş";
          addFriendBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
          addFriendBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
          (addFriendBtn as HTMLButtonElement).disabled = true;
          break;
        case 'blocked':
          addFriendBtn.textContent = "🚫 Engellenmiş";
          addFriendBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
          addFriendBtn.classList.add('bg-red-600', 'hover:bg-red-700');
          (addFriendBtn as HTMLButtonElement).disabled = true;
          break;
        case 'rejected':
          addFriendBtn.textContent = "🔄 Tekrar İstek Gönder";
          addFriendBtn.classList.remove('bg-yellow-600', 'hover:bg-yellow-700', 'bg-blue-600', 'hover:bg-blue-700', 'bg-red-600', 'hover:bg-red-700');
          addFriendBtn.classList.add('bg-green-600', 'hover:bg-green-700');
          (addFriendBtn as HTMLButtonElement).disabled = false;
          break;
        default:
          // No relationship, keep default state
          break;
      }
    }
  } catch (error) {
    console.error('Failed to check friendship status:', error);
  }
}
