
export type SupportedLanguage = 'tr' | 'en' | 'ru';

export interface TranslationKeys {
  // Common
  loading: string;
  error: string;
  success: string;
  cancel: string;
  confirm: string;
  save: string;
  edit: string;
  delete: string;
  close: string;
  back: string;
  next: string;
  previous: string;
  
  // Navigation
  home: string;
  dashboard: string;
  profile: string;
  chat: string;
  game: string;
  settings: string;
  logout: string;
  login: string;
  register: string;
  
  // Dashboard
  title: string;
  welcome: string;
  online: string;
  quickActions: string;
  friends: string;
  help: string;
  languageOptions: string;
  gameCenter: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  classicPong: string;
  classicPongDesc: string;
  startGame: string;
  multiplayer: string;
  multiplayerDesc: string;
  joinRoom: string;
  tournament: string;
  tournamentDesc: string;
  joinTournament: string;
  chatDesc: string;
  openChat: string;
  myStats: string;
  totalGames: string;
  won: string;
  lost: string;
  winRate: string;
  leaderboard: string;
  recentGames: string;
  showMore: string;
  showLess: string;
  won_status: string;
  lost_status: string;
  vsComputer: string;
  vsPongMaster: string;
  vsQuickHit: string;
  theme: string;
  themeOptions: string;
  defaultTheme: string;
  nightTheme: string;
  dayTheme: string;
  
  // Chat
  welcomeToChat: string;
  selectConversation: string;
  noConversations: string;
  startConversation: string;
  requests: string;
  blockedTab: string;
  noFriendRequests: string;
  newRequestsAppear: string;
  noBlockedUsers: string;
  blockedUsersAppear: string;
  typing: string;
  typeMessage: string;
  inviteToGame: string;
  blockUser: string;
  
  // Profile
  editProfile: string;
  changeAvatar: string;
  displayName: string;
  username: string;
  email: string;
  twoFactorAuth: string;
  enable2FA: string;
  disable2FA: string;
  gameStats: string;
  matchHistory: string;
  achievements: string;
  
  // Auth
  loginTitle: string;
  loginButton: string;
  registerTitle: string;
  registerButton: string;
  password: string;
  confirmPassword: string;
  forgotPassword: string;
  rememberMe: string;
  alreadyHaveAccount: string;
  dontHaveAccount: string;
  createAccount: string;
  
  // Forgot Password
  forgotPasswordTitle: string;
  forgotPasswordSubtitle: string;
  forgotPasswordInfo: string;
  emailAddress: string;
  emailPlaceholder: string;
  continueButton: string;
  backToLogin: string;
  newPassword: string;
  newPasswordPlaceholder: string;
  verificationCode: string;
  verificationCodePlaceholder: string;
  resetPassword: string;
  resetPasswordInfo: string;
  resetPasswordSuccess: string;
  checkEmailCode: string;
  emptyServerResponse: string;
  unexpectedError: string;
  
  // Game
  gameTitle: string;
  gameModeSelection: string;
  localGameMode: string;
  localGameDesc: string;
  onlineGameMode: string;
  onlineGameDesc: string;
  tournamentMode: string;
  tournamentModeDesc: string;
  waitingForPlayer: string;
  gameStarting: string;
  gameOver: string;
  winner: string;
  score: string;
  
  // Search
  searchUsers: string;
  noResults: string;
  
  // Notifications
  friendRequestSent: string;
  friendRequestAccepted: string;
  userBlocked: string;
  userUnblocked: string;
  messageSent: string;
  
  // Status
  offline: string;
  away: string;
  busy: string;
  
  // Errors
  networkError: string;
  authError: string;
  validationError: string;
  serverError: string;
}

class I18nManager {
  private currentLanguage: SupportedLanguage = 'tr';
  private translations: Record<SupportedLanguage, TranslationKeys>;
  private fallbackLanguage: SupportedLanguage = 'en';

  constructor() {
    this.translations = {
      tr: {
        // Common
        loading: 'Yükleniyor...',
        error: 'Hata',
        success: 'Başarılı',
        cancel: 'İptal',
        confirm: 'Onayla',
        save: 'Kaydet',
        edit: 'Düzenle',
        delete: 'Sil',
        close: 'Kapat',
        back: 'Geri',
        next: 'İleri',
        previous: 'Önceki',
        
        // Navigation
        home: 'Ana Sayfa',
        dashboard: 'Dashboard',
        profile: 'Profil',
        chat: 'Sohbet',
        game: 'Oyun',
        settings: 'Ayarlar',
        logout: 'Çıkış Yap',
        login: 'Giriş Yap',
        register: 'Kayıt Ol',
        
        // Dashboard
        title: 'Transcendence - Gösterge Paneli',
        welcome: 'HOŞ GELDİN',
        online: 'Çevrimiçi',
        quickActions: 'Hızlı İşlemler',
        friends: 'Arkadaşlar',
        help: 'Yardım',
        languageOptions: 'Dil Seçenekleri',
        gameCenter: 'Oyun Merkezi',
        welcomeTitle: 'Oyun Merkezine Hoş Geldin!',
        welcomeSubtitle: 'En eğlenceli pinpon deneyimi için hazır mısın?',
        classicPong: 'Klasik Pong',
        classicPongDesc: 'Nostaljik pinpon oyununu oyna',
        startGame: 'Oyuna Başla',
        multiplayer: 'Çok Oyunculu',
        multiplayerDesc: 'Arkadaşlarınla pinpon oyna',
        joinRoom: 'Odaya Katıl',
        tournament: 'Turnuva',
        tournamentDesc: 'Şampiyonluk için yarış',
        joinTournament: 'Turnuvaya Katıl',
        chatDesc: 'Diğer oyuncularla sohbet et',
        openChat: 'Sohbeti Aç',
        myStats: 'İstatistiklerim',
        totalGames: 'Toplam Oyun',
        won: 'Kazanılan',
        lost: 'Kaybedilen',
        winRate: 'Kazanma Oranı',
        leaderboard: 'Lider Tablosu',
        recentGames: 'Son Oyunlar',
        showMore: 'Daha Fazla Göster',
        showLess: 'Daha Az Göster',
        won_status: 'Kazandın!',
        lost_status: 'Kaybettin',
        vsComputer: 'vs. ComputerAI',
        vsPongMaster: 'vs. PongMaster',
        vsQuickHit: 'vs. QuickHit',
        theme: 'Tema',
        themeOptions: 'Tema Seçenekleri',
        defaultTheme: 'Varsayılan',
        nightTheme: 'Gece',
        dayTheme: 'Gündüz',
        
        // Chat
        welcomeToChat: 'Sohbete Hoş Geldin',
        selectConversation: 'Mesajlaşmaya başlamak için bir konuşma seçin',
        noConversations: 'Henüz konuşma yok',
        startConversation: 'Arkadaşlarınızla sohbet başlatın',
        requests: 'İstekler',
        blockedTab: 'Engellenmiş',
        noFriendRequests: 'Arkadaşlık isteği yok',
        newRequestsAppear: 'Yeni istekler burada görünecek',
        noBlockedUsers: 'Engellenmiş kullanıcı yok',
        blockedUsersAppear: 'Engellenmiş kullanıcılar burada görünecek',
        typing: 'yazıyor...',
        typeMessage: 'Bir mesaj yazın...',
        inviteToGame: 'Oyuna Davet Et',
        blockUser: 'Kullanıcıyı Engelle',
        
        // Profile
        editProfile: 'Profili Düzenle',
        changeAvatar: 'Avatar Değiştir',
        displayName: 'Görünen Ad',
        username: 'Kullanıcı Adı',
        email: 'E-posta',
        twoFactorAuth: 'İki Faktörlü Doğrulama',
        enable2FA: '2FA Etkinleştir',
        disable2FA: '2FA Devre Dışı Bırak',
        gameStats: 'Oyun İstatistikleri',
        matchHistory: 'Maç Geçmişi',
        achievements: 'Başarımlar',
        
        // Auth
        loginTitle: 'Transcendence - Giriş',
        loginButton: 'Giriş Yap',
        registerTitle: 'Transcendence - Kayıt',
        registerButton: 'Kayıt Ol',
        password: 'Şifre',
        confirmPassword: 'Şifreyi Onayla',
        forgotPassword: 'Şifreni mi unuttun?',
        rememberMe: 'Beni Hatırla',
        alreadyHaveAccount: 'Zaten hesabın var mı?',
        dontHaveAccount: 'Hesabın yok mu?',
        createAccount: 'Hesap Oluştur',
        
        // Forgot Password
        forgotPasswordTitle: 'Şifremi Unuttum',
        forgotPasswordSubtitle: 'Hesabınızla ilişkili e-posta adresini girin',
        forgotPasswordInfo: 'Şifrenizi sıfırlamak için e-posta adresinizi girin.',
        emailAddress: 'E-posta Adresi',
        emailPlaceholder: 'ornek@email.com',
        continueButton: 'Devam Et',
        backToLogin: 'Giriş Sayfasına Dön',
        newPassword: 'Yeni Şifre',
        newPasswordPlaceholder: 'Yeni şifrenizi girin',
        verificationCode: 'Doğrulama Kodu',
        verificationCodePlaceholder: 'E-posta kodunuzu girin',
        resetPassword: 'Şifreyi Sıfırla',
        resetPasswordInfo: 'E-posta adresinize gönderilen kod ile yeni şifrenizi girin.',
        resetPasswordSuccess: 'Şifre başarıyla sıfırlandı!',
        checkEmailCode: 'Kodu kontrol edin ve aşağıdaki alanları doldurun.',
        emptyServerResponse: 'Sunucudan boş yanıt. Lütfen daha sonra tekrar deneyin',
        unexpectedError: 'Beklenmeyen hata! Lütfen daha sonra tekrar deneyin',
        
        // Game
        gameTitle: 'Pong Oyunu',
        gameModeSelection: '🎮 Oyun Modu Seçin',
        localGameMode: '🏠 Yerel Oyun (2 Kişi)',
        localGameDesc: 'Aynı bilgisayarda arkadaşınla oyna',
        onlineGameMode: '🌐 Online Oyun',
        onlineGameDesc: 'İnternette rastgele rakiple oyna',
        tournamentMode: '🏆 Turnuva Modu',
        tournamentModeDesc: '4 veya 8 kişilik tek eleme turnuva',
        waitingForPlayer: 'Oyuncu bekleniyor...',
        gameStarting: 'Oyun başlıyor...',
        gameOver: 'Oyun Bitti',
        winner: 'Kazanan',
        score: 'Skor',
        
        // Search
        searchUsers: 'Kullanıcı ara...',
        noResults: 'Sonuç bulunamadı',
        
        // Notifications
        friendRequestSent: 'Arkadaşlık isteği gönderildi',
        friendRequestAccepted: 'Arkadaşlık isteği kabul edildi',
        userBlocked: 'Kullanıcı engellendi',
        userUnblocked: 'Kullanıcının engeli kaldırıldı',
        messageSent: 'Mesaj gönderildi',
        
        // Status
        offline: 'Çevrimdışı',
        away: 'Uzakta',
        busy: 'Meşgul',
        
        // Errors
        networkError: 'Ağ hatası',
        authError: 'Kimlik doğrulama hatası',
        validationError: 'Doğrulama hatası',
        serverError: 'Sunucu hatası'
      },
      
      en: {
        // Common
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
        cancel: 'Cancel',
        confirm: 'Confirm',
        save: 'Save',
        edit: 'Edit',
        delete: 'Delete',
        close: 'Close',
        back: 'Back',
        next: 'Next',
        previous: 'Previous',
        
        // Navigation
        home: 'Home',
        dashboard: 'Dashboard',
        profile: 'Profile',
        chat: 'Chat',
        game: 'Game',
        settings: 'Settings',
        logout: 'Logout',
        login: 'Login',
        register: 'Register',
        
        // Dashboard
        title: 'Transcendence - Dashboard',
        welcome: 'WELCOME',
        online: 'Online',
        quickActions: 'Quick Actions',
        friends: 'Friends',
        help: 'Help',
        languageOptions: 'Language Options',
        gameCenter: 'Game Center',
        welcomeTitle: 'Welcome to Game Center!',
        welcomeSubtitle: 'Ready for the most fun ping pong experience?',
        classicPong: 'Classic Pong',
        classicPongDesc: 'Play the nostalgic ping pong game',
        startGame: 'Start Game',
        multiplayer: 'Multiplayer',
        multiplayerDesc: 'Play ping pong with friends',
        joinRoom: 'Join Room',
        tournament: 'Tournament',
        tournamentDesc: 'Compete for championship',
        joinTournament: 'Join Tournament',
        chatDesc: 'Chat with other players',
        openChat: 'Open Chat',
        myStats: 'My Stats',
        totalGames: 'Total Games',
        won: 'Won',
        lost: 'Lost',
        winRate: 'Win Rate',
        leaderboard: 'Leaderboard',
        recentGames: 'Recent Games',
        showMore: 'Show More',
        showLess: 'Show Less',
        won_status: 'You Won!',
        lost_status: 'You Lost',
        vsComputer: 'vs. ComputerAI',
        vsPongMaster: 'vs. PongMaster',
        vsQuickHit: 'vs. QuickHit',
        theme: 'Theme',
        themeOptions: 'Theme Options',
        defaultTheme: 'Default',
        nightTheme: 'Night',
        dayTheme: 'Day',
        
        // Chat
        welcomeToChat: 'Welcome to Chat',
        selectConversation: 'Select a conversation to start messaging',
        noConversations: 'No conversations yet',
        startConversation: 'Start chatting with your friends',
        requests: 'Requests',
        blockedTab: 'Blocked',
        noFriendRequests: 'No friend requests',
        newRequestsAppear: 'New requests will appear here',
        noBlockedUsers: 'No blocked users',
        blockedUsersAppear: 'Blocked users will appear here',
        typing: 'typing...',
        typeMessage: 'Type a message...',
        inviteToGame: 'Invite to Game',
        blockUser: 'Block User',
        
        // Profile
        editProfile: 'Edit Profile',
        changeAvatar: 'Change Avatar',
        displayName: 'Display Name',
        username: 'Username',
        email: 'Email',
        twoFactorAuth: 'Two-Factor Authentication',
        enable2FA: 'Enable 2FA',
        disable2FA: 'Disable 2FA',
        gameStats: 'Game Statistics',
        matchHistory: 'Match History',
        achievements: 'Achievements',
        
        // Auth
        loginTitle: 'Transcendence - Login',
        loginButton: 'Login',
        registerTitle: 'Transcendence - Register',
        registerButton: 'Register',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        forgotPassword: 'Forgot your password?',
        rememberMe: 'Remember Me',
        alreadyHaveAccount: 'Already have an account?',
        dontHaveAccount: "Don't have an account?",
        createAccount: 'Create Account',
        
        // Forgot Password
        forgotPasswordTitle: 'Forgot Password',
        forgotPasswordSubtitle: 'Enter the email address associated with your account',
        forgotPasswordInfo: 'Enter your email address to reset your password.',
        emailAddress: 'Email Address',
        emailPlaceholder: 'example@email.com',
        continueButton: 'Continue',
        backToLogin: 'Back to Login',
        newPassword: 'New Password',
        newPasswordPlaceholder: 'Enter your new password',
        verificationCode: 'Verification Code',
        verificationCodePlaceholder: 'Enter your email code',
        resetPassword: 'Reset Password',
        resetPasswordInfo: 'Enter your new password with the code sent to your email address.',
        resetPasswordSuccess: 'Password reset successful!',
        checkEmailCode: 'Check the code and fill in the fields below.',
        emptyServerResponse: 'Empty answer from server. Please try again later',
        unexpectedError: 'Unexpected error! Please try again later',
        
        // Game
        gameTitle: 'Pong Game',
        gameModeSelection: '🎮 Select Game Mode',
        localGameMode: '🏠 Local Game (2 Players)',
        localGameDesc: 'Play with your friend on same computer',
        onlineGameMode: '🌐 Online Game',
        onlineGameDesc: 'Play with random opponent online',
        tournamentMode: '🏆 Tournament Mode',
        tournamentModeDesc: '4 or 8 player single elimination tournament',
        waitingForPlayer: 'Waiting for player...',
        gameStarting: 'Game starting...',
        gameOver: 'Game Over',
        winner: 'Winner',
        score: 'Score',
        
        // Search
        searchUsers: 'Search users...',
        noResults: 'No results found',
        
        // Notifications
        friendRequestSent: 'Friend request sent',
        friendRequestAccepted: 'Friend request accepted',
        userBlocked: 'User blocked',
        userUnblocked: 'User unblocked',
        messageSent: 'Message sent',
        
        // Status
        offline: 'Offline',
        away: 'Away',
        busy: 'Busy',
        
        // Errors
        networkError: 'Network error',
        authError: 'Authentication error',
        validationError: 'Validation error',
        serverError: 'Server error'
      },
      
      ru: {
        // Common
        loading: 'Загрузка...',
        error: 'Ошибка',
        success: 'Успешно',
        cancel: 'Отмена',
        confirm: 'Подтвердить',
        save: 'Сохранить',
        edit: 'Редактировать',
        delete: 'Удалить',
        close: 'Закрыть',
        back: 'Назад',
        next: 'Далее',
        previous: 'Предыдущий',
        
        // Navigation
        home: 'Главная',
        dashboard: 'Панель управления',
        profile: 'Профиль',
        chat: 'Чат',
        game: 'Игра',
        settings: 'Настройки',
        logout: 'Выйти',
        login: 'Войти',
        register: 'Регистрация',
        
        // Dashboard
        title: 'Transcendence - Панель управления',
        welcome: 'ДОБРО ПОЖАЛОВАТЬ',
        online: 'В сети',
        quickActions: 'Быстрые действия',
        friends: 'Друзья',
        help: 'Помощь',
        languageOptions: 'Языковые параметры',
        gameCenter: 'Игровой центр',
        welcomeTitle: 'Добро пожаловать в игровой центр!',
        welcomeSubtitle: 'Готовы к самому веселому опыту пинг-понга?',
        classicPong: 'Классический понг',
        classicPongDesc: 'Играйте в ностальгическую игру пинг-понг',
        startGame: 'Начать игру',
        multiplayer: 'Мультиплеер',
        multiplayerDesc: 'Играйте в пинг-понг с друзьями',
        joinRoom: 'Присоединиться к комнате',
        tournament: 'Турнир',
        tournamentDesc: 'Соревнуйтесь за чемпионство',
        joinTournament: 'Присоединиться к турниру',
        chatDesc: 'Общайтесь с другими игроками',
        openChat: 'Открыть чат',
        myStats: 'Моя статистика',
        totalGames: 'Всего игр',
        won: 'Выиграно',
        lost: 'Проиграно',
        winRate: 'Процент побед',
        leaderboard: 'Таблица лидеров',
        recentGames: 'Недавние игры',
        showMore: 'Показать больше',
        showLess: 'Показать меньше',
        won_status: 'Вы выиграли!',
        lost_status: 'Вы проиграли',
        vsComputer: 'против КомпьютерИИ',
        vsPongMaster: 'против ПонгМастер',
        vsQuickHit: 'против БыстрыйУдар',
        theme: 'Тема',
        themeOptions: 'Параметры темы',
        defaultTheme: 'По умолчанию',
        nightTheme: 'Ночная',
        dayTheme: 'Дневная',
        
        // Chat
        welcomeToChat: 'Добро пожаловать в чат',
        selectConversation: 'Выберите разговор, чтобы начать обмен сообщениями',
        noConversations: 'Пока нет разговоров',
        startConversation: 'Начните общаться с друзьями',
        requests: 'Запросы',
        blockedTab: 'Заблокированные',
        noFriendRequests: 'Нет запросов в друзья',
        newRequestsAppear: 'Новые запросы появятся здесь',
        noBlockedUsers: 'Нет заблокированных пользователей',
        blockedUsersAppear: 'Заблокированные пользователи появятся здесь',
        typing: 'печатает...',
        typeMessage: 'Введите сообщение...',
        inviteToGame: 'Пригласить в игру',
        blockUser: 'Заблокировать пользователя',
        
        // Profile
        editProfile: 'Редактировать профиль',
        changeAvatar: 'Изменить аватар',
        displayName: 'Отображаемое имя',
        username: 'Имя пользователя',
        email: 'Электронная почта',
        twoFactorAuth: 'Двухфакторная аутентификация',
        enable2FA: 'Включить 2FA',
        disable2FA: 'Отключить 2FA',
        gameStats: 'Игровая статистика',
        matchHistory: 'История матчей',
        achievements: 'Достижения',
        
        // Auth
        loginTitle: 'Transcendence - Вход',
        loginButton: 'Войти',
        registerTitle: 'Transcendence - Регистрация',
        registerButton: 'Регистрация',
        password: 'Пароль',
        confirmPassword: 'Подтвердить пароль',
        forgotPassword: 'Забыли пароль?',
        rememberMe: 'Запомнить меня',
        alreadyHaveAccount: 'Уже есть аккаунт?',
        dontHaveAccount: 'Нет аккаунта?',
        createAccount: 'Создать аккаунт',
        
        // Forgot Password
        forgotPasswordTitle: 'Забыли пароль',
        forgotPasswordSubtitle: 'Введите адрес электронной почты, связанный с вашим аккаунтом',
        forgotPasswordInfo: 'Введите ваш адрес электронной почты для сброса пароля.',
        emailAddress: 'Адрес электронной почты',
        emailPlaceholder: 'example@email.com',
        continueButton: 'Продолжить',
        backToLogin: 'Назад к входу',
        newPassword: 'Новый пароль',
        newPasswordPlaceholder: 'Введите новый пароль',
        verificationCode: 'Код подтверждения',
        verificationCodePlaceholder: 'Введите код из email',
        resetPassword: 'Сбросить пароль',
        resetPasswordInfo: 'Введите новый пароль с кодом, отправленным на ваш адрес электронной почты.',
        resetPasswordSuccess: 'Пароль успешно сброшен!',
        checkEmailCode: 'Проверьте код и заполните поля ниже.',
        emptyServerResponse: 'Пустой ответ от сервера. Пожалуйста, попробуйте позже',
        unexpectedError: 'Неожиданная ошибка! Пожалуйста, попробуйте позже',
        
        // Game
        gameTitle: 'Игра Понг',
        gameModeSelection: '🎮 Выберите режим игры',
        localGameMode: '🏠 Локальная игра (2 игрока)',
        localGameDesc: 'Играйте с другом на одном компьютере',
        onlineGameMode: '🌐 Онлайн игра',
        onlineGameDesc: 'Играйте со случайным соперником онлайн',
        tournamentMode: '🏆 Режим турнира',
        tournamentModeDesc: 'Турнир на выбывание на 4 или 8 игроков',
        waitingForPlayer: 'Ожидание игрока...',
        gameStarting: 'Игра начинается...',
        gameOver: 'Игра окончена',
        winner: 'Победитель',
        score: 'Счет',
        
        // Search
        searchUsers: 'Поиск пользователей...',
        noResults: 'Результаты не найдены',
        
        // Notifications
        friendRequestSent: 'Запрос в друзья отправлен',
        friendRequestAccepted: 'Запрос в друзья принят',
        userBlocked: 'Пользователь заблокирован',
        userUnblocked: 'Пользователь разблокирован',
        messageSent: 'Сообщение отправлено',
        
        // Status
        offline: 'Не в сети',
        away: 'Отошел',
        busy: 'Занят',
        
        // Errors
        networkError: 'Ошибка сети',
        authError: 'Ошибка аутентификации',
        validationError: 'Ошибка валидации',
        serverError: 'Ошибка сервера'
      }
    };

    // Load saved language or default
    this.currentLanguage = (localStorage.getItem('language') as SupportedLanguage) || 'tr';
  }

  /**
   * Get translation for a key
   */
  t(key: keyof TranslationKeys): string {
    const translation = this.translations[this.currentLanguage]?.[key];
    
    if (translation) {
      return translation;
    }
    
    // Fallback to fallback language
    const fallbackTranslation = this.translations[this.fallbackLanguage]?.[key];
    if (fallbackTranslation) {
      console.warn(`Translation missing for key "${key}" in language "${this.currentLanguage}", using fallback`);
      return fallbackTranslation;
    }
    
    // Return key if no translation found
    console.error(`Translation missing for key "${key}" in all languages`);
    return key;
  }

  /**
   * Change current language
   */
  setLanguage(language: SupportedLanguage): void {
    if (!this.translations[language]) {
      console.error(`Language "${language}" is not supported`);
      return;
    }

    this.currentLanguage = language;
    localStorage.setItem('language', language);
    
    // Update DOM elements
    this.updateDOM();
    
    // Dispatch event for components to listen
    window.dispatchEvent(new CustomEvent('languageChanged', { 
      detail: { language } 
    }));
  }

  /**
   * Get current language
   */
  getCurrentLanguage(): SupportedLanguage {
    return this.currentLanguage;
  }

  /**
   * Get all supported languages
   */
  getSupportedLanguages(): SupportedLanguage[] {
    return Object.keys(this.translations) as SupportedLanguage[];
  }

  /**
   * Update DOM elements with data-i18n attributes
   */
  updateDOM(): void {
    // Update elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n') as keyof TranslationKeys;
      if (key) {
        element.textContent = this.t(key);
      }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      const key = element.getAttribute('data-i18n-placeholder') as keyof TranslationKeys;
      if (key && element instanceof HTMLInputElement) {
        element.placeholder = this.t(key);
      }
    });

    // Update titles
    document.querySelectorAll('[data-i18n-title]').forEach((element) => {
      const key = element.getAttribute('data-i18n-title') as keyof TranslationKeys;
      if (key) {
        element.setAttribute('title', this.t(key));
      }
    });

    // Update page title
    document.title = this.t('title');
  }

  /**
   * Add translations dynamically
   */
  addTranslations(language: SupportedLanguage, translations: Partial<TranslationKeys>): void {
    if (!this.translations[language]) {
      console.error(`Language "${language}" is not supported`);
      return;
    }

    Object.assign(this.translations[language], translations);
  }
}

// Create global instance
export const i18n = new I18nManager();

// Make it available globally
declare global {
  interface Window {
    i18n: I18nManager;
  }
}

window.i18n = i18n;

// Backward compatibility with existing system
window.languages = i18n['translations'];
window.currentLanguage = i18n.getCurrentLanguage();
window.changeLanguage = (lang: string) => {
  i18n.setLanguage(lang as SupportedLanguage);
  window.currentLanguage = lang;
};

export default i18n;
