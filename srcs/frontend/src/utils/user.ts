
export default class user {
  setUsername(username: string) {
    sessionStorage.setItem("username", username);
  }
  setId(id: string) {
    sessionStorage.setItem("id", id);
  }
  getId() {
    return sessionStorage.getItem("id");
  }
  getUsername() {
    return sessionStorage.getItem("username");
  }
}
