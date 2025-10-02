import token from "./token";
import user from "./user";
import { navigateTo } from "../router";

const Token = new token();
const User = new user();

export default async function fetchWithAuth(
  input: RequestInfo,
  init?: RequestInit,
  timeoutMs: number = 10000,
): Promise<Response> {
  console.log("FetchWithAuth called with URL:", input);
  let accessToken = Token.getToken();
  if (!accessToken) {
    const refreshResult = await Token.refreshToken();
    if (!refreshResult.success) {
      console.log(refreshResult.error);
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Session expired. Please log in again.");
    }
    accessToken = Token.getToken();
    if (!accessToken) {
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Missing token after refresh.");
    }
  }

  const doFetch = async (token: string) => {
    const headers = new Headers(init?.headers || {});
    headers.set("Authorization", `Bearer ${token}`);
    if (init?.body && !(init?.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(input, {
        method: init?.method ?? "GET",
        body: init?.body,
        headers,
        signal: controller.signal,
      });
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new Error("Request timed out");
      }
      throw new Error("Network error. Please try again.");
    } finally {
      clearTimeout(timeout);
    }
  };

  let response: Response;
  try {
    response = await doFetch(accessToken!);
  } catch (err) {
    throw err;
  }

  if (response.status === 401) {
    const refreshResult = await Token.refreshToken();
    if (!refreshResult.success) {
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Session expired. Please log in again.");
    }
    if (refreshResult.user) {
      User.setUserId(refreshResult.user.user_id);
      User.setId(refreshResult.user.id);
    }
    accessToken = Token.getToken();
    if (!accessToken) {
      Token.removeToken();
      navigateTo("/login");
      throw new Error("Missing token after refresh.");
    }
    response = await doFetch(accessToken);
  }

  if (response.status === 401 || response.status === 403) {
    try {
      const data = await response.clone().json();
      if (data.error && typeof data.error === "string" && data.error.includes("token")) {
        Token.removeToken();
        navigateTo("/login");
        throw new Error("Unauthorized. Please log in again.");
      }
    } catch {
      return response;
    }
    return response;
  }

  return response;
}