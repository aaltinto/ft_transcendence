import fetchWithAuth from "./fetch";

export default class friendsActions {

  async getFriends(userId: number) {
    const response = await fetchWithAuth(
        `/user/profile/${userId}/friends`
      );
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      if (!data.success) {
        console.log("error", data.error);
        return null;
      }
      console.log("Friends count:", data.data.count);
      console.log("Friends:", data.data.friends);
      return data.data;
  }

  async getPendingRequests(userId: number) {
    const response = await fetchWithAuth(
        `/user/profile/${userId}/sent-requests`
      );
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      if (!data.success) {
        console.log("error", data.error);
        return null;
      }
      console.log("Friends requests:", data.data);
      return data.data;
  }

  async getFriendshipRequests(userId: number) {
    const response = await fetchWithAuth(`/user/profile/${userId}/friend-requests`);
    if (!response.ok) {
        return null;
      }
      const data = await response.json();
      if (!data.success) {
        console.log("error", data.error);
        return null;
      }
      return data.data;
  }

  async getFriendsList(userId: number) {
    try {
      
      const friends = await this.getFriends(userId);
      const pendingRequests = await this.getPendingRequests(userId);
      const friendRequests = await this.getFriendshipRequests(userId);
      return {
        friendsCount: friends.count,
        friends: friends.friends,
        pendingRequests: pendingRequests,
        friendsRequests: friendRequests
      }
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  async removeFriend(userId: number, friendId: string) {
    try {
      const response = await fetchWithAuth(`/user/profile/${userId}/friends/${friendId}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Error", data.error);
        return false;
      }
      console.log(data.message);
      return true

    } catch (err) {
      console.error(err);
      return false;
    }
  }

  async sendFriendRequest(userId: number, friendId: string) {
    const response = await fetchWithAuth(`/user/profile/${userId}/friend-request`, {
      method: "POST",
      body: friendId,
    });
    const data = await response.json();
    if (!response.ok) {
      console.error(data.error);
      return false;
    }
    return true;
  }

  async acceptFriendship(userId: number, friendId: string) {
    const response = await fetchWithAuth(`/user/profile/${userId}/friends/${friendId}/accept`,{
      method: "PATCH"
    });
    const data = await response.json()
    if (!response.ok) {
      console.error(data.error);
      return false;
    }
    console.log(data.message);
    return true;
  }

  async getFriendshipStatus(userId: number, friendId: string) {
    const response = await fetchWithAuth(`/user/profile/${userId}/friends/${friendId}/status`);
    const data = await response.json()
    if (!response.ok) {
      console.error(data.error);
      return "none";
    }
    console.log(data.data.status);
    return data.data.status;
  }

  renderFriendRow(friend: friendsProfile, status: string) {
    return `
          <div 
            class="flex items-center py-2 border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors duration-150 cursor-pointer group"
            data-friend-id="${friend.id}"
            data-friend-username="${friend.username}"
            style="position: relative;"
          >
            <img src="https://localhost:8443${friend.avatar_url}" alt="${
                    friend.username
                  }" class="w-8 h-8 rounded-full object-cover mr-3 border border-purple-400" />
            <div class="flex-1 min-w-0">
              <div class="font-medium text-white truncate">${
                friend.display_name || friend.username
              }</div>
              <div class="text-gray-400 text-xs truncate">@${friend.username}</div>
            </div>
            ${
              status === "accepted"
                ? `<button class="remove-friend-btn bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition ml-2" data-friend-id="${friend.id}">Kaldır</button>`
                : status === "pending"
                ? `<span class="text-blue-400 font-medium ml-2">Beklemede</span>`
                : status === "requests"
                ? `<button class="accept-friend-btn bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition ml-2" data-friend-id="${friend.id}">Kabul Et</button>
                   <button class="decline-friend-btn bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition ml-2" data-friend-id="${friend.id}">Reddet</button>`
                : ""
            }
          </div>
          `;
  }
}
