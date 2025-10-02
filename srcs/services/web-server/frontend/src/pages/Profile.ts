import user from "../utils/user";
import fetchWithAuth from "../utils/fetch";
import { chatAPI } from "../utils/chatApi.js";
import friendsActions from "../utils/friends";
import { navigateTo } from "../router";
import { qs } from "../utils/qs";
import token from "../utils/token";
import { Navbar } from "../components/Navbar";

declare global {
  interface Window {
    editProfile?: () => void;
    saveProfile?: () => void;
    changeProfileAvatar?: () => void;
    uploadProfilePhoto?: () => void;
    toggleRecentMatches?: () => void;
  }

  interface friendsProfile {
    id: number;
    status: string;
    username: string;
    display_name: string | null;
    avatar_url: string;
    created_at: Date;
  }

  interface friendsListSchema {
    friendsCount: number;
    friends: friendsProfile[];
    pendingRequests: friendsProfile[];
    friendsRequests: friendsProfile[];
  }

  interface userProfile {
    id: number;
    avatar_url: string;
    username: string;
    user_id: string;
    display_name: string;
    status: string;
    matches_played: number;
    matches_won: number;
    last_active: Date;
    created_at: Date;
  }

  interface matches {
    type: 'pvp';
    player1: {
      id: string;
      username: string;
    } | null;
    player2: {
      id: string;
      username: string;
    } | null;
    gameId: number;
    player_id_1: string;
    player_id_2: string;
    score_p_1: number;
    score_p_2: number;
    played_at: Date;
    tournament_id?: string;
    tournament_point_p_1?: number;
    tournament_point_p_2?: number;
  }

  interface Tournament {
  type: 'tournament';
  tournament_id: string;
  played_at: Date;
  winner_id?: string;
  p1: string,
  p2: string,
  p3: string,
  p4: string,
  p5?: string,
  p6?: string,
  p7?: string,
  p8?: string,
  players: {
    id: string,
    username: string
  }[];
}

type RecentMatch = matches | Tournament;
}
const User = new user();
const Token = new token();
const friends = new friendsActions();
export async function ProfilePage(
  username: string | null = User.getUserId()
) {
  const app = document.querySelector<HTMLDivElement>("#app")!;
  
  // Render navbar
  Navbar();

  if (!username) {
    username = User.getUserId();
  }

  console.log("User Id:", username);

  // Profile sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {},
    };
  }

  // Profile sayfası çevirileri
  Object.assign(window.languages.tr, {
    //* burada Object.assign sayesınde her seferınde window.languages.tr.editProfile: "✏️ Düzenle", gıbı uzun uzun yazmak yerıne cok daha duzenlı ve okunabılır kılıyor kodu.
    title: "Transcendence - Profil",
    editProfile: "Düzenle",
    friends: "Arkadaşlar",
    addFriend: "Arkadaş Ekle",
    removeFriend: "Arkadaşlıktan Çıkar",
    waiting: "Bekliyor",
    ranking: "Sıralama",
    totalScore: "Toplam Puan",
    gameStatistics: "Oyun İstatistikleri",
    totalGames: "Toplam Oyun",
    wins: "Galibiyet",
    losses: "Mağlubiyet",
    successRate: "Başarı Oranı",
    recentMatches: "Son Maçlar",
    editProfileTitle: "Profili Düzenle",
    username: "Kullanıcı Adı",
    password: "Şifre",
    save: "Kaydet",
    deleteAccount: "Hesabı Sil",
    cancel: "İptal",
    friendsTitle: "Arkadaşlar",
    friendshipRequests: "Arkadaşlık İstekleri",
    offline: "çevrimdışı",
    online: "çevrimiçi",
    joinDate: "Katılım",
    noRecentMatch: "Son maç yok",
    noFriendsYet: "Henüz arkadaşınız yok",
    noFriendsDescription: "Diğer kullanıcıları keşfedin ve arkadaş ekleyerek sohbet etmeye başlayın!",
    friendsTipText: "İpucu: Profil sayfalarından arkadaş ekleyebilirsiniz",
    friendsLabel: "Arkadaşlar",
    noFriendRequests: "Hiç arkadaşlık isteğiniz yok.",
    noRecentMatchTitle: "Hiç Son Maç Yok",
    noRecentMatchDesc: "Henüz hiç maç oynamadınız veya son maçlarınız burada görüntülenemiyor.",
    noRecentMatchTip: "Yeni bir oyun oynayarak ilk maçınızı kaydedin!",
    displayName: "Görünen İsim",
    victory: "GALİBİYET",
    defeat: "MAĞLUBİYET",
    deleteAccountTitle: "Hesabı Sil",
    deleteAccountConfirm: "Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!",
    confirmDelete: "Evet, Sil",
    cancelDelete: "İptal",
  });

  Object.assign(window.languages.en, {
    title: "Transcendence - Profile",
    editProfile: "Edit",
    friends: "Friends",
    addFriend: "Add Friend",
    removeFriend: "Remove Friend",
    waiting: "Pending",
    ranking: "Ranking",
    totalScore: "Total Score",
    gameStatistics: "Game Statistics",
    totalGames: "Total Games",
    wins: "Wins",
    losses: "Losses",
    successRate: "Success Rate",
    recentMatches: "Recent Matches",
    editProfileTitle: "Edit Profile",
    username: "Username",
    password: "Password",
    save: "Save",
    deleteAccount: "Delete Account",
    cancel: "Cancel",
    friendsTitle: "Friends",
    friendshipRequests: "Friendship Requests",
    offline: "offline",
    online: "online",
    joinDate: "Joined",
    noRecentMatch: "No recent match",
    noFriendsYet: "No friends yet",
    noFriendsDescription: "Discover other users and start chatting by adding friends!",
    friendsTipText: "Tip: You can add friends from profile pages",
    friendsLabel: "Friends",
    noFriendRequests: "No friend requests.",
    noRecentMatchTitle: "No Recent Matches",
    noRecentMatchDesc: "You haven't played any matches yet or your recent matches cannot be displayed here.",
    noRecentMatchTip: "Record your first match by playing a new game!",
    displayName: "Display Name",
    victory: "VICTORY",
    defeat: "DEFEAT",
    deleteAccountTitle: "Delete Account",
    deleteAccountConfirm: "Are you sure you want to delete your account? This action cannot be undone!",
    confirmDelete: "Yes, Delete",
    cancelDelete: "Cancel",
  });

  Object.assign(window.languages.ru, {
    title: "Transcendence - Профиль",
    editProfile: "Редактировать",
    friends: "Друзья",
    addFriend: "Добавить в друзья",
    removeFriend: "Удалить из друзей",
    waiting: "Ожидание",
    ranking: "Рейтинг",
    totalScore: "Общий счет",
    gameStatistics: "Статистика игр",
    totalGames: "Всего игр",
    wins: "Побед",
    losses: "Поражений",
    successRate: "Процент успеха",
    recentMatches: "Последние матчи",
    editProfileTitle: "Редактировать профиль",
    username: "Имя пользователя",
    password: "Пароль",
    save: "Сохранить",
    deleteAccount: "Удалить аккаунт",
    cancel: "Отмена",
    friendsTitle: "Друзья",
    friendshipRequests: "Запросы дружбы",
    offline: "не в сети",
    online: "в сети",
    joinDate: "Присоединился",
    noRecentMatch: "Нет недавних матчей",
    noFriendsYet: "Пока нет друзей",
    noFriendsDescription: "Откройте для себя других пользователей и начните общаться, добавив друзей!",
    friendsTipText: "Совет: Вы можете добавлять друзей со страниц профилей",
    friendsLabel: "Друзья",
    noFriendRequests: "Нет запросов дружбы.",
    noRecentMatchTitle: "Нет недавних матчей",
    noRecentMatchDesc: "Вы еще не играли в матчи или ваши недавние матчи не могут быть отображены здесь.",
    noRecentMatchTip: "Запишите свой первый матч, сыграв новую игру!",
    displayName: "Отображаемое имя",
    victory: "ПОБЕДА",
    defeat: "ПОРАЖЕНИЕ",
    deleteAccountTitle: "Удалить аккаунт",
    deleteAccountConfirm: "Вы уверены, что хотите удалить свой аккаунт? Это действие нельзя отменить!",
    confirmDelete: "Да, удалить",
    cancelDelete: "Отмена",
  });

  if (!window.currentLanguage) {
    window.currentLanguage = localStorage.getItem('language') || "tr";
  }
  let friend_status = "none";
  const response = await fetchWithAuth(`/user/profile?username=${username}`, {
    method: "GET",
  });
  if (!response.ok) {
    app.innerHTML = `
      <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden flex items-center justify-center pt-24">
        <div class="relative z-10 bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 shadow-2xl max-w-lg w-full text-center">
          <div class="flex flex-col items-center">
            <div class="text-6xl mb-4 text-red-400">⚠️</div>
            <h2 class="text-2xl font-bold text-white mb-2">${
              response.status == 404
                ? "Kullanıcı bulunamadı"
                : "Profil Bilgileri Yüklenemedi"
            }</h2>
            <p class="text-gray-300 mb-4">
              Profil bilgileri alınırken bir hata oluştu. Lütfen daha sonra tekrar deneyin veya sayfayı yenileyin.
            </p>
            <button onclick="location.reload()" class="mt-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-xl transition-all duration-200 border border-blue-500/30">
              Sayfayı Yenile
            </button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  let offset = 0;
  let count = 0;
  const data = await response.json();
  const userProfile = data.user as userProfile;
  const rank = data.rank as { score: number; rank: number };
  const createdDate = new Date(userProfile.created_at);
  const locale = window.currentLanguage === 'tr' ? 'tr-TR' : window.currentLanguage === 'en' ? 'en-US' : 'ru-RU';
  const formattedCreatedDate = createdDate.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  if (User.getUserId() != userProfile.user_id) {
    const userId = User.getId();
    if (userId) {
      friend_status = await friends.getFriendshipStatus(
        Number(userId),
        String(userProfile.id)
      );
    }
  }
  console.log("Friends status:", friend_status);
  let friendsList = (await friends.getFriendsList(
    userProfile.id
  )) as friendsListSchema;
  console.log(friendsList);

  app.innerHTML = `
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden">
      <!-- Profile Container -->
      <div class="relative z-10 container mx-auto px-4 py-8 pt-24">
        <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Sol Panel - Profil Bilgileri -->
          <div class="lg:col-span-1">
            <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-2xl">
              <!-- Avatar ve Temel Bilgiler -->
              <div class="text-center mb-6">
                <div id="profileAvatar" class="w-24 h-24 mx-auto bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-4xl cursor-pointer hover:scale-110 transition-transform duration-200 border-4 border-blue-500/30">
                  <img src="${
                    userProfile.avatar_url || "/uploads/default.jpeg"
                  }" alt="Avatar" class="w-full h-full object-cover rounded-full"/>
                </div>
                <h2 class="text-2xl font-bold text-white mt-4">${
                  userProfile.display_name || userProfile.username
                }</h2>
                <div class="text-gray-400 text-sm mt-1">@${
                  userProfile.username
                }</div>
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
                  } font-medium"><span data-lang="${userProfile.status}">${
    userProfile.status
  }</span></span>
                </div>
                <div class="mt-3 text-gray-300">
                  <p class="text-sm"><span data-lang="joinDate">Katılım</span>: ${formattedCreatedDate}</p>
                </div>
                
                <!-- Buton Alanı -->
                <div class="mt-4 space-y-2">
                  ${
                    User.getUserId() === userProfile.user_id
                      ? `
                    <button id="editProfileBtn" class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-blue-500/30" data-lang="editProfile">
                      ✏️ Düzenle
                    </button>
                    <button id="friendsBtn" class="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-green-500/30">
                      <span data-lang="friends">👥 Arkadaşlar</span> ${friendsList?.friendsCount}
                    </button>
                  `
                      : `
                    ${
                      friend_status === "none"
                        ? `<button id="addFriendBtn" class="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-green-500/30" data-lang="addFriend">
                            Arkadaş Ekle
                          </button>`
                        : friend_status === "pending"
                        ? `<button class="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-yellow-500/30" disabled data-lang="waiting">
                            Bekliyor
                          </button>`
                        : friend_status === "accepted"
                        ? `<button id="removeFriendBtn" class="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-red-500/30" data-lang="removeFriend">
                            Arkadaşlıktan Çıkar
                          </button>`
                        : ""
                    }
                  `
                  }
                </div>
              </div>

              <div class="space-y-4">
                <div class="bg-gray-700/50 rounded-xl p-4 border border-gray-600">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300" data-lang="ranking">Sıralama</span>
                    <span class="text-2xl font-bold text-yellow-400">#${
                      rank.rank
                    }</span>
                  </div>
                </div>
                <div class="bg-gray-700/50 rounded-xl p-4 border border-gray-600">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-300" data-lang="totalScore">Toplam Puan</span>
                    <span class="text-2xl font-bold text-purple-400">${
                      rank.score
                    }</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sağ Panel - Detaylı Bilgiler -->
          <div class="lg:col-span-2 space-y-8">
            
            <!-- Oyun İstatistikleri -->
            <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-2xl">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">📊</span>
                <span data-lang="gameStatistics">Oyun İstatistikleri</span>
              </h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="bg-gray-700/50 rounded-xl p-4 text-center border border-gray-600">
                  <div class="text-3xl font-bold text-blue-400">${
                    userProfile.matches_played
                  }</div>
                  <div class="text-gray-300 text-sm" data-lang="totalGames">Toplam Oyun</div>
                </div>
                <div class="bg-gray-700/50 rounded-xl p-4 text-center border border-gray-600">
                  <div class="text-3xl font-bold text-green-400">${
                    userProfile.matches_won
                  }</div>
                  <div class="text-gray-300 text-sm" data-lang="wins">Galibiyet</div>
                </div>
                <div class="bg-gray-700/50 rounded-xl p-4 text-center border border-gray-600">
                  <div class="text-3xl font-bold text-red-400">${
                    userProfile.matches_played - userProfile.matches_won
                  }</div>
                  <div class="text-gray-300 text-sm" data-lang="losses">Mağlubiyet</div>
                </div>
                <div class="bg-gray-700/50 rounded-xl p-4 text-center border border-gray-600">
                  <div class="text-3xl font-bold text-purple-400">${
                    userProfile.matches_played == 0
                      ? 0
                      : Math.round(
                          (userProfile.matches_won /
                            userProfile.matches_played) *
                            100
                        )
                  }%</div>
                  <div class="text-gray-300 text-sm" data-lang="successRate">Başarı Oranı</div>
                </div>
              </div>
            </div>

          <!-- Son Maçlar -->
            <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-2xl">
              <h3 class="text-xl font-bold text-white mb-6 flex items-center">
                <span class="text-2xl mr-3">🎮</span>
                <span data-lang="recentMatches">Son Maçlar</span>
              </h3>
              <div class="space-y-3" id="recentMatchesList">
                
              </div>
              <div class="mt-4 text-center" id="showMore">
                
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>

    <!-- Edit Profile Modal -->
    <div id="editProfileModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
    </div>

    <!-- Friends Modal -->
    <div id="friendsModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
      <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 max-w-lg w-full max-h-[80vh] overflow-hidden shadow-2xl">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-white flex items-center">
            <span class="text-2xl mr-3">👥</span>
            <span data-lang="friendsTitle">Arkadaşlar</span>
          </h3>
          <button id="closeFriendsBtn" class="text-gray-400 hover:text-white transition-colors duration-200 text-2xl">
            ×
          </button>
          </div>
          <div class="flex justify-end mb-4">
            <button id="friendRequestsBtn" class="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-3 py-1 rounded-xl transition-all duration-200 border border-blue-500/30" data-lang="friendshipRequests">
              Arkadaşlık İstekleri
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
            <p class="text-xl font-medium mb-3 text-white" data-lang="noFriendsYet">Henüz arkadaşınız yok</p>
            <p class="text-sm text-gray-300 mb-4" data-lang="noFriendsDescription">Diğer kullanıcıları keşfedin ve arkadaş ekleyerek sohbet etmeye başlayın!</p>
            <div class="flex items-center justify-center space-x-2 text-blue-400">
              <span class="text-sm">💡</span>
              <span class="text-sm" data-lang="friendsTipText">İpucu: Profil sayfalarından arkadaş ekleyebilirsiniz</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  async function renderRecentMatches(
    userId: string,
    offset = 0,
    append = false
  ) {
    const errorMsg = `      <div class="flex flex-col items-center justify-center py-12 bg-gray-700/50 rounded-xl border border-gray-600">
      <h4 class="text-xl font-semibold text-white mb-2" data-lang="noRecentMatchTitle">Hiç Son Maç Yok</h4>
      <p class="text-gray-300 mb-3 text-center max-w-xs" data-lang="noRecentMatchDesc">
      Henüz hiç maç oynamadınız veya son maçlarınız burada görüntülenemiyor.
      </p>
      <div class="flex items-center space-x-2 text-blue-300">
      <span class="text-lg">💡</span>
      <span class="text-sm" data-lang="noRecentMatchTip">Yeni bir oyun oynayarak ilk maçınızı kaydedin!</span>
      </div>
      </div>`;
    try {
      const response = await fetchWithAuth(
        `/user/statistics/${userId}/recent-matches?limit=5&offset=${offset}`
      );

      if (!response.ok) {
        console.error(response.status, "Error fetching recent matches");
        recentMatchesList.innerHTML = errorMsg;
        return;
      }
      const recentMatches = (await response.json()) as {
        matches: RecentMatch[];
        count: number;
      };

      console.log(recentMatches);

      if (!append) {
        recentMatchesList.innerHTML = "";
      }
      if (recentMatches.count === 0 && !append) {
        recentMatchesList.innerHTML = errorMsg;
        return;
      }

      recentMatchesList.innerHTML += recentMatches.matches
        .map((match) => {
          if (match.type === "pvp") {
            return `
              <div class="bg-gray-700/50 rounded-xl p-4 flex justify-between items-center hover:bg-gray-600/50 transition-colors duration-200 border border-gray-600">
                <div class="flex items-center space-x-4">
                  <div class="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-xl">
                    🏓
                  </div>
                  <div>
                    <div class="font-bold text-white"> ${
                      match.player1 ? match.player1.username : "unknown"
                    } vs ${match.player2 ? match.player2.username : "unknown"}</div>
                    <div class="text-gray-300 text-sm">
                    ${match.score_p_1} - ${match.score_p_2}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="font-bold ${
                    (match.player_id_1 == userId &&
                      match.score_p_1 > match.score_p_2) ||
                    (match.player_id_2 == userId && match.score_p_2 > match.score_p_1)
                      ? "text-green-400"
                      : "text-red-400"
                  }">
                    ${
                      (match.player_id_1 == userId &&
                        match.score_p_1 > match.score_p_2) ||
                      (match.player_id_2 == userId && match.score_p_2 > match.score_p_1)
                        ? (window.languages?.[window.currentLanguage!]?.victory || "GALİBİYET")
                        : (window.languages?.[window.currentLanguage!]?.defeat || "MAĞLUBİYET")
                    }
                  </div>
                  <div class="text-gray-300 text-sm">${new Date(
                    match.played_at
                  ).toLocaleDateString(locale, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}</div>
                </div>
              </div>`;
          } else if (match.type === "tournament") {
            // Tournament row
            const participants = match.players
              .filter(Boolean)
              .map((p: any) => p?.username)
              .join(", ");
            return `
              <div class="bg-white/5 rounded-xl p-4 flex justify-between items-center hover:bg-purple-900/20 transition-colors duration-200 cursor-pointer tournament-row" data-tournament-id="${match.tournament_id}">
                <div class="flex items-center space-x-4">
                  <div class="w-12 h-12 bg-gradient-to-br from-yellow-500 to-purple-600 rounded-full flex items-center justify-center text-xl">
                    🏆
                  </div>
                  <div>
                    <div class="font-bold text-white">Turnuva: ${participants}</div>
                    <div class="text-gray-300 text-sm">
                      ${match.winner_id 
                        ? (() => {
                            const winner = match.players.find((p: any) => p.id === match.winner_id);
                            return `Kazanan: <span class="text-green-400">${winner ? winner.username : match.winner_id}</span>`;
                          })()
                        : "Kazanan yok"}
                    </div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-gray-300 text-sm">${new Date(
                    match.played_at
                  ).toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}</div>
                </div>
              </div>
              <div class="tournament-matches hidden" id="tournament-matches-${match.tournament_id}"></div>
            `;
          }
          return "";
        })
        .join("");

      count += recentMatches.matches.length;
      const recentMatchesShowMore = qs("#showMore");
      if (recentMatchesShowMore) {
        recentMatchesShowMore.innerHTML = "";
        if (recentMatches.count > count) {
          recentMatchesShowMore.innerHTML = `
      <button id="recentMatchesToggle" class="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-blue-500/30">
        Daha Fazla Göster
      </button>`;
        }
      }

      // Add click event for tournament rows
      document.querySelectorAll(".tournament-row").forEach((row) => {
        row.addEventListener("click", async () => {
          const tournamentId = (row as HTMLElement).getAttribute("data-tournament-id");
          const matchesDiv = document.getElementById(`tournament-matches-${tournamentId}`);
          if (!matchesDiv) return;
          if (!matchesDiv.classList.contains("hidden")) {
            matchesDiv.classList.add("hidden");
            matchesDiv.innerHTML = "";
            return;
          }
          matchesDiv.classList.remove("hidden");
          matchesDiv.innerHTML = `<div class="text-center text-gray-400 py-4">Yükleniyor...</div>`;
          try {
            const resp = await fetchWithAuth(`/user/statistics/${tournamentId}/matches`);
            if (!resp.ok) {
              matchesDiv.innerHTML = `<div class="text-center text-red-400 py-4">Turnuva maçları yüklenemedi.</div>`;
              return;
            }
            const data = await resp.json();
            if (!data.matches || data.matches.length === 0) {
              matchesDiv.innerHTML = `<div class="text-center text-gray-400 py-4">Bu turnuvada hiç maç oynanmadı.</div>`;
              return;
            }
            matchesDiv.innerHTML = data.matches
              .map(
                (m: any) => `
                <div class="bg-white/10 rounded-xl p-3 flex justify-between items-center mt-2">
                  <div>
                    <span class="font-bold text-white">${m.player1 ? m.player1.username : "unknown"}</span>
                    vs
                    <span class="font-bold text-white">${m.player2 ? m.player2.username : "unknown"}</span>
                  </div>
                  <div class="text-gray-300 text-sm">${m.score_p_1} - ${m.score_p_2}</div>
                  <div class="text-gray-400 text-xs">${new Date(m.played_at).toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}</div>
                </div>
              `
              )
              .join("");
          } catch (err) {
            matchesDiv.innerHTML = `<div class="text-center text-red-400 py-4">Bir hata oluştu.</div>`;
          }
        });
      });
    } catch (err) {
      recentMatchesList.innerHTML = errorMsg;
    }
  }
  
  const recentMatchesList = qs("#recentMatchesList");
  if (recentMatchesList) {
    await renderRecentMatches(userProfile.user_id, offset);
  }

  const recentMatchesToggle = qs("#recentMatchesToggle");
  if (recentMatchesToggle) {
    recentMatchesToggle.addEventListener("click", async () => {
      offset += count;
      renderRecentMatches(userProfile.user_id, offset, true);
    });
  }

  // Edit profile button
  window.editProfile = () => {
    const modal = qs("#editProfileModal");
    if (!modal) {
      return;
    }
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    modal.innerHTML = `
    <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-md w-full">
        <h3 class="text-xl font-bold text-white mb-6">${window.languages?.[window.currentLanguage!]?.editProfileTitle || "Profili Düzenle"}</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-gray-300 text-sm mb-2">${window.languages?.[window.currentLanguage!]?.username || "Kullanıcı Adı"}</label>
            <input id="editUsername" type="text" value="${userProfile.username}" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div>
            <label class="block text-gray-300 text-sm mb-2">${window.languages?.[window.currentLanguage!]?.displayName || "Görünen İsim"}</label>
            <input id="editDisplayName" type="name" value="${userProfile.display_name}" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
          </div>
          <div id="editMessage" class="text-center text-sm text-red-400 my-3" ></div>
          <div class="flex space-x-3 pt-4">
            <button id="saveProfileBtn" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl transition-colors duration-200">
              ${window.languages?.[window.currentLanguage!]?.save || "Kaydet"}
            </button>
            <button id="deleteAccountBtn" class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl transition-colors duration-200">
              ${window.languages?.[window.currentLanguage!]?.deleteAccount || "Hesabı Sil"}
            </button>
            <button id="cancelEditBtn" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-xl transition-colors duration-200">
              ${window.languages?.[window.currentLanguage!]?.cancel || "İptal"}
            </button>
          </div>
        </div>
      </div>`;

    const message = qs("#editMessage") as HTMLElement;

    qs("#saveProfileBtn")?.addEventListener("click", async () => {
      try {
        const usernameValue = (qs('#editUsername') as HTMLInputElement).value;
        const displayNameValue = (qs('#editDisplayName') as HTMLInputElement).value;
        if (!usernameValue || !displayNameValue) {
          message.innerHTML = '⚠️ Please enter both a username and a display name to update your profile. You can keep the old ones';
          return;
        }
        const response = await fetchWithAuth('/user/profile/edit', {
          method: "PATCH",
          body: JSON.stringify({username: usernameValue, display_name: displayNameValue}),
        });
        const data = await response.json();
        if (!data) {
          message.innerHTML = 'Empty answer from server';
        }
        message.innerHTML = data.message;
      } catch (err) {
        message.innerHTML = 'Error. Please try again later';
      }
    });

    qs("#deleteAccountBtn")?.addEventListener("click", () => {
      // Create confirmation modal
      const confirmModal = document.createElement("div");
      confirmModal.className =
        "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4";
      confirmModal.innerHTML = `
    <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-sm w-full text-center">
      <div class="text-4xl mb-3 text-red-400">⚠️</div>
      <h4 class="text-xl font-bold text-white mb-2">${window.languages?.[window.currentLanguage!]?.deleteAccountTitle || "Hesabı Sil"}</h4>
      <p class="text-gray-300 mb-4">${window.languages?.[window.currentLanguage!]?.deleteAccountConfirm || "Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!"}</p>
      <div class="flex flex-col sm:flex-row gap-3 pt-2">
        <button id="confirmDeleteBtn" class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl transition-colors duration-200">${window.languages?.[window.currentLanguage!]?.confirmDelete || "Evet, Sil"}</button>
        <button id="cancelDeleteBtn" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-xl transition-colors duration-200">${window.languages?.[window.currentLanguage!]?.cancelDelete || "İptal"}</button>
      </div>
    </div>
  `;
      document.body.appendChild(confirmModal);

      // Cancel button
      confirmModal
        .querySelector("#cancelDeleteBtn")
        ?.addEventListener("click", () => {
          document.body.removeChild(confirmModal);
        });

      // Confirm delete button
      confirmModal
        .querySelector("#confirmDeleteBtn")
        ?.addEventListener("click", async () => {
          document.body.removeChild(confirmModal);
          try {
            const response = await fetchWithAuth('/user/profile/delete', {
              method: "DELETE"
            });
            const data = await response.json();
            if (!response.ok) {
              message.innerHTML = data.error;
              return;
            }
          } catch (err) {
            console.log(err);
            message.innerHTML = "Server error"
          }
          const modal = qs("#editProfileModal");
          modal.classList.add("hidden");
          modal.classList.remove("flex");
          Token.removeToken();
          navigateTo("/login");
        });
    });

    // Cancel edit
    qs("#cancelEditBtn")?.addEventListener("click", () => {
      const modal = qs("#editProfileModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    });
  };

  qs("#editProfileBtn")?.addEventListener("click", () => {
    window.editProfile && window.editProfile();
  });

  qs("#removeFriendBtn")?.addEventListener("click", async () => {
    try {
      const userId = User.getId();
      if (userId) {
        const success = await friends.removeFriend(
          Number(userId),
          String(userProfile.id)
        );
        if (success && window.showNotification) {
          window.showNotification("✅", "Arkadaşlıktan çıkarıldı!");
          ProfilePage(userProfile.username);
        }
      }
    } catch (error) {
      if (window.showNotification) {
        window.showNotification("❌", "Arkadaşlıktan çıkarılamadı!");
      }
    }
  });

  // Add friend button
  qs("#addFriendBtn")?.addEventListener("click", async () => {
    console.log("Arkadaş ekleme butonuna tıklandı:", userProfile.username);

    try {
      const result = await chatAPI.sendFriendRequest(userProfile.id);

      if (result.success) {
        if (window.showNotification) {
          window.showNotification(
            "✅",
            `${userProfile.username} kullanıcısına arkadaşlık isteği gönderildi!`
          );
        }

        const addFriendBtn = qs("#addFriendBtn");
        if (addFriendBtn) {
          addFriendBtn.textContent = "📤 İstek Gönderildi";
          addFriendBtn.classList.remove("bg-green-600", "hover:bg-green-700");
          addFriendBtn.classList.add("bg-yellow-600", "hover:bg-yellow-700");
          (addFriendBtn as HTMLButtonElement).disabled = true;
        }
      } else {
        if (window.showNotification) {
          window.showNotification(
            "❌",
            result.error || "Arkadaşlık isteği gönderilemedi"
          );
        }
      }
    } catch (error) {
      console.error("Arkadaş ekleme hatası:", error);
      if (window.showNotification) {
        window.showNotification("❌", "Bir hata oluştu");
      }
    }
  });

  let friendshipRequests = false;
  // Friends button
  qs("#friendsBtn")?.addEventListener("click", () => {
    const modal = qs("#friendsModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    const friendListDiv = document.getElementById("friendsList");
    const noFriendsMessage = document.getElementById("noFriendsMessage");
    const friendRequestsBtn = document.getElementById("friendRequestsBtn");

    // Helper to render friends
    const renderFriends = () => {
      if (friendListDiv && noFriendsMessage) {
        if (
          (friendsList.friends && friendsList.friends.length > 0) ||
          (friendsList.pendingRequests &&
            friendsList.pendingRequests.length > 0)
        ) {
          noFriendsMessage.style.display = "none";
          friendListDiv.classList.remove("hidden");
          friendListDiv.innerHTML = "";
          if (friendsList.pendingRequests) {
            friendListDiv.innerHTML += friendsList.pendingRequests
              .map((friend) => friends.renderFriendRow(friend, "pending"))
              .join("");
          }
          if (friendsList.friends) {
            friendListDiv.innerHTML += friendsList.friends
              .map((friend) => friends.renderFriendRow(friend, "accepted"))
              .join("");
          }
          setTimeout(() => {
            // Line click (except button)
            document
              .querySelectorAll("#friendsList > div[data-friend-id]")
              .forEach((el) => {
                el.addEventListener("click", (e) => {
                  if (
                    (e.target as HTMLElement).classList.contains(
                      "remove-friend-btn"
                    )
                  )
                    return;
                  const friendUsername = (el as HTMLElement).getAttribute(
                    "data-friend-username"
                  );
                  navigateTo(`/profile/${friendUsername}`);
                });
              });
            // Remove button click
            document.querySelectorAll(".remove-friend-btn").forEach((btn) => {
              btn.addEventListener("click", async (e) => {
                e.stopPropagation();
                const friendId = (btn as HTMLElement).getAttribute(
                  "data-friend-id"
                );
                if (friendId) {
                  const success = await friends.removeFriend(
                    userProfile.id,
                    friendId
                  );
                  if (success) {
                    const updateList = await friends.getFriendsList(
                      userProfile.id
                    );
                    if (updateList) {
                      friendsList = updateList;
                      renderFriends();
                    }
                  }
                } else {
                  console.error("Error: friend id couldn't found");
                }
                // TODO: Remove friend logic
                console.log("Remove clicked, friend id:", friendId);
              });
            });
          }, 0);
        } else {
          noFriendsMessage.style.display = "";
          friendListDiv.classList.add("hidden");
          friendListDiv.innerHTML = "";
        }
      }
    };

    // Helper to render friendship requests
    const renderFriendRequests = () => {
      if (friendListDiv && noFriendsMessage) {
        if (
          friendsList.friendsRequests &&
          friendsList.friendsRequests.length > 0
        ) {
          noFriendsMessage.style.display = "none";
          friendListDiv.classList.remove("hidden");
          friendListDiv.innerHTML = friendsList.friendsRequests
            .map((friend) => friends.renderFriendRow(friend, "requests"))
            .join("");
          setTimeout(() => {
            // Accept/Decline button events
            document.querySelectorAll(".accept-friend-btn").forEach((btn) => {
              btn.addEventListener("click", async (e) => {
                e.stopPropagation();
                // TODO: Accept friend logic
                const friendId = (btn as HTMLElement).getAttribute(
                  "data-friend-id"
                );
                console.log("Accept clicked, friend id:", friendId);
                if (friendId) {
                  const success = await friends.acceptFriendship(
                    userProfile.id,
                    friendId
                  );
                  if (success) {
                    const updateList = await friends.getFriendsList(
                      userProfile.id
                    );
                    if (updateList) {
                      friendsList = updateList;
                      renderFriendRequests();
                    }
                  }
                } else {
                  console.log("Error: Couldn't find friend id");
                }
              });
            });
            document.querySelectorAll(".decline-friend-btn").forEach((btn) => {
              btn.addEventListener("click", async (e) => {
                e.stopPropagation();
                // TODO: Decline friend logic
                const friendId = (btn as HTMLElement).getAttribute(
                  "data-friend-id"
                );
                console.log("Decline clicked, friend id:", friendId);
                if (friendId) {
                  const success = await friends.removeFriend(
                    userProfile.id,
                    friendId
                  );
                  if (success) {
                    const updateList = await friends.getFriendsList(
                      userProfile.id
                    );
                    if (updateList) {
                      friendsList = updateList;
                      renderFriendRequests();
                    }
                  }
                } else {
                  console.log("Error: Couldn't find friend id");
                }
              });
            });
          }, 0);
        } else {
          noFriendsMessage.style.display = "none";
          friendListDiv.classList.remove("hidden");
          friendListDiv.innerHTML =
            `<div class='text-center text-gray-400 py-8'>${window.languages?.[window.currentLanguage!]?.noFriendRequests || "Hiç arkadaşlık isteğiniz yok."}</div>`;
        }
      }
    };

    // Default: show friends
    if (!friendshipRequests) {
      renderFriends();
    }

    // Toggle between friends and requests
    friendRequestsBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      if (!friendshipRequests) {
        friendshipRequests = true;
        friendRequestsBtn.textContent =
          window.languages?.[window.currentLanguage!]?.friendsLabel ||
          "Friends";
        renderFriendRequests();
      } else {
        friendshipRequests = false;
        friendRequestsBtn.textContent =
          window.languages?.[window.currentLanguage!]?.friendshipRequests ||
          "Friendship Requests";
        renderFriends();
      }
    });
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

  // Change avatar
  window.changeProfileAvatar = async () => {
    console.log("Clicked");
    if (User.getUserId() != userProfile.user_id) {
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
            `/image?user_id=${userProfile.user_id}`,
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
              avatarImg.src = `${result.url}`;
            }
          } else {
            throw new Error("Upload failed");
          }
        } catch (error) {
          console.error("Error uploading avatar:", error);
        }
      }
    });

    // Trigger the file selection dialog
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
  };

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

  // Modal close on outside click
  qs("#editProfileModal")?.addEventListener("click", (e) => {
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

  // Dil güncelleme fonksiyonu - Chat sayfasındaki gibi
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title || "Transcendence - Profile";

    // data-lang attribute'lu elementleri güncelle
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });

    // Title attribute'lerini güncelle
    document.querySelectorAll("[data-title-lang]").forEach((el) => {
      const key = el.getAttribute("data-title-lang")!;
      if (lang[key]) el.setAttribute("title", lang[key]);
    });

    // Placeholder'ları güncelle
    document.querySelectorAll("[data-placeholder-lang]").forEach((el) => {
      const key = el.getAttribute("data-placeholder-lang")!;
      if (lang[key]) (el as HTMLInputElement).placeholder = lang[key];
    });

    // Tarih formatını güncelle (sayfa yeniden yüklenmesi gerekiyor için sadece log)
    console.log('Profil sayfası dil güncellendi:', window.currentLanguage);
    
    // Son maçlar listesi varsa ve error mesajı içeriyorsa yeniden render et
    const recentMatchesList = document.getElementById('recentMatchesList');
    if (recentMatchesList && recentMatchesList.innerHTML.includes('data-lang="noRecentMatchTitle"')) {
      // Error mesajını yeniden render et
      const errorMsg = `      <div class="flex flex-col items-center justify-center py-12 bg-gray-700/50 rounded-xl border border-gray-600">
      <h4 class="text-xl font-semibold text-white mb-2" data-lang="noRecentMatchTitle">${lang.noRecentMatchTitle || "Hiç Son Maç Yok"}</h4>
      <p class="text-gray-300 mb-3 text-center max-w-xs" data-lang="noRecentMatchDesc">
      ${lang.noRecentMatchDesc || "Henüz hiç maç oynamadınız veya son maçlarınız burada görüntülenemiyor."}
      </p>
      <div class="flex items-center space-x-2 text-blue-300">
      <span class="text-lg">💡</span>
      <span class="text-sm" data-lang="noRecentMatchTip">${lang.noRecentMatchTip || "Yeni bir oyun oynayarak ilk maçınızı kaydedin!"}</span>
      </div>
      </div>`;
      recentMatchesList.innerHTML = errorMsg;
    }
  }

  // Register this function globally for navbar to call
  (window as any).updateProfileLanguageDisplay = updateLanguageDisplay;

  // Dil güncelleme fonksiyonunu çalıştır - Chat sayfasındaki gibi mevcut dili uygula
  updateLanguageDisplay();
}
