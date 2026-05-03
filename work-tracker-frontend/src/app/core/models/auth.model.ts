export interface MeResponse {
  authenticated: boolean;
  username: string | null;
  userId: number | null;
}

export interface AuthUserResponse {
  username: string;
}

export interface LoginErrorBody {
  error?: string;
}
