
export default class user {
  setUserId(user_id: string) {
    sessionStorage.setItem("user_id", user_id);
  }
  setId(id: string) {
    sessionStorage.setItem("id", id);
  }
  getId() {
    return sessionStorage.getItem("id");
  }
  getUserId() {
    return sessionStorage.getItem("user_id");
  }
}