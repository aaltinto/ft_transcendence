import token from "./token";
import user from "./user";
import { navigateTo } from "../router";

const Token = new token();
const User = new user();

export default async function fetchWithAuth(
  input: RequestInfo,
  init?: RequestInit
): Promise<Response> {
  let accessToken = Token.getToken();
  if (!accessToken) {
    const refreshResult = await Token.refreshToken();

    if (!refreshResult.success) {
      // Refresh failed → force logout
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Session expired. Please log in again.");
    }
  }
  console.log('method:', init?.method);
  console.log('body:', init?.body);
  const doFetch = async (token: string) => {
    const headers = new Headers(init?.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    if (init?.body && !(init?.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(input, {
      method: init?.method ?? "GET", // keep method if provided
      body: init?.body, // keep body if provided
      headers,
    });
  };
  // 1. First attempt
  let response = await doFetch(accessToken!);

  // 2. If token expired → try refresh
  if (response.status === 401) {
    console.log("refresh token called")
    const refreshResult = await Token.refreshToken();

    if (!refreshResult.success) {
      // Refresh failed → force logout
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Session expired. Please log in again.");
    }

    // Update user info if returned
    if (refreshResult.user) {
      User.setUsername(refreshResult.user.username);
      User.setId(refreshResult.user.id);
    }

    // Retry request with new token
    accessToken = Token.getToken();
    if (!accessToken) {
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Missing token after refresh.");
    }

    response = await doFetch(accessToken);
  }

  // 3. If still unauthorized or forbidden → logout
  if (response.status === 401 || response.status === 403) {
    try {
      const data = await response.json();
      // Only logout if the error is token-related
      if (data.error && data.error.includes('token')) {
        Token.removeToken();
        navigateTo("/login");
        throw new Error("Unauthorized. Please log in again.");
      }
    } catch (jsonError) {
      return response;
    }
    return response;
  }
  return response;
}
