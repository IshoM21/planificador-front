import { http } from "../app/http";
import type { AuthResponse, LoginRequest, RegisterRequest, Me } from "../shared/types/auth";

export const authApi = {
  login: async (payload: LoginRequest) => {
    const { data } = await http.post<AuthResponse>("/api/auth/login", payload);
    return data;
  },
  register: async (payload: RegisterRequest) => {
    const { data } = await http.post<AuthResponse>("/api/auth/register", payload);
    return data;
  },
  me: async () => {
    const { data } = await http.get<Me>("/api/auth/me");
    return data;
  },
  refresh: async () => {
    const { data } = await http.post<{ accessToken: string }>("/api/auth/refresh", {});
    return data;
  },
  logout: async () => {
    await http.post("/api/auth/logout", {});
  },
};
