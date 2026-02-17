export type Role = "USER" | "ADMIN";

export type ThemeCode = "CONQUISTADORES" | "AVENTUREROS" | "GUIAS_MAYORES" | "DEFAULT";

export type Me = {
  id: number;
  email: string;
  name: string;
  role: Role;
  theme: ThemeCode;
  clubName?: string;
};

export type AuthResponse = {
  accessToken: string;
  me: Me;
};

export type RegisterRequest = {
  email: string;
  name: string;
  password: string;
  theme: ThemeCode;
  clubName?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};
