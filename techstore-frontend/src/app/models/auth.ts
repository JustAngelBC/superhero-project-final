export interface AuthUser {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
}
