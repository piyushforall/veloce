export interface LoginFormValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export type LoginFieldName = keyof LoginFormValues;

export type LoginFieldErrors = Partial<Record<LoginFieldName, string>>;

export interface AuthSessionUser {
  id: string;
  username: string;
  email: string;
  displayName?: string;
}

export type LoginErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_CREDENTIALS"
  | "RATE_LIMITED"
  | "NETWORK_ERROR"
  | "AUTH_NOT_CONFIGURED"
  | "UNKNOWN_ERROR";

export interface LoginSuccessResult {
  ok: true;
  user: AuthSessionUser;
  redirectTo: string;
}

export interface LoginFailureResult {
  ok: false;
  code: LoginErrorCode;
  message: string;
  fieldErrors?: LoginFieldErrors;
}

export type LoginResult = LoginSuccessResult | LoginFailureResult;

export type LoginTransportResult =
  | (Omit<LoginSuccessResult, "redirectTo"> & { redirectTo?: string })
  | LoginFailureResult;

export interface LoginRequestOptions {
  signal?: AbortSignal;
  redirectTo?: string | null;
}

export interface LoginService {
  login(
    credentials: LoginFormValues,
    options?: LoginRequestOptions
  ): Promise<LoginResult>;
}
