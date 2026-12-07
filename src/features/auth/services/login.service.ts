import type {
  LoginFormValues,
  LoginRequestOptions,
  LoginResult,
  LoginService,
  LoginTransportResult,
} from "../types/auth.types";
import { validateLoginInput } from "../schemas/login.schema";
import { resolveSafeRedirectPath } from "../utils/redirect";

export type LoginTransport = (
  credentials: LoginFormValues,
  options?: { signal?: AbortSignal }
) => Promise<LoginTransportResult>;

/**
 * Creates an authentication service decoupled from UI and validation internals.
 * Never fabricates a successful login when no backend transport is configured.
 */
export function createLoginService(transport?: LoginTransport): LoginService {
  return {
    async login(
      credentials: LoginFormValues,
      options?: LoginRequestOptions
    ): Promise<LoginResult> {
      const validation = validateLoginInput(credentials);
      if (!validation.success || !validation.data) {
        return {
          ok: false,
          code: "VALIDATION_ERROR",
          message: "Please check your credentials and try again.",
          fieldErrors: validation.fieldErrors,
        };
      }

      if (!transport) {
        return {
          ok: false,
          code: "AUTH_NOT_CONFIGURED",
          message:
            "Authentication service is not connected to a backend endpoint yet.",
        };
      }

      const response = await transport(validation.data, {
        signal: options?.signal,
      });

      if (!response.ok) {
        return response;
      }

      return {
        ok: true,
        user: response.user,
        redirectTo: resolveSafeRedirectPath(
          response.redirectTo ?? options?.redirectTo,
          options?.redirectTo ?? undefined
        ),
      };
    },
  };
}

export const defaultLoginService = createLoginService();
