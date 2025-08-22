import '../styles/Chat.css'; 

export function ChatPage() {
  const conversations = [
    { id: 1, username: 'Oyuncu1', avatar: '/default-avatar.png' },
    { id: 2, username: 'Oyuncu2', avatar: '/default-avatar.png' },
    { id: 3, username: 'Oyuncu3', avatar: '/default-avatar.png' },
  ];

  return `
    <h1>Sohbet</h1>
    <div class="chat-container">

      <div class="conversations-list">
        <h2>Sohbetler</h2>
        <div id="conversation-list-items">
          ${conversations.map(conv => `
            <div class="conversation-item" data-id="${conv.id}">
              <img src="${conv.avatar}" alt="${conv.username}">
              <span class="username">${conv.username}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="message-view">
        <div class="message-view-header">
          <span>Bir sohbet seçin</span>
        </div>
        <div class="messages-area">
          </div>
        <div class="message-input-area">
          <input type="text" placeholder="Bir mesaj yaz...">
        </div>
      </div>

    </div>
  `;
}