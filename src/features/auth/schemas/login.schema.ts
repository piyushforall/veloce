import { z } from "zod";
import type { LoginFieldErrors, LoginFormValues } from "../types/auth.types";

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Email or username is required.")
    .max(254, "Email or username is too long.")
    .superRefine((value, ctx) => {
      if (value.includes("@")) {
        const emailCheck = z.string().email().safeParse(value);
        if (!emailCheck.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter a valid email address.",
          });
        }
        return;
      }

      if (value.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Username must be at least 3 characters.",
        });
        return;
      }

      if (!USERNAME_PATTERN.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Username may only contain letters, numbers, dots, underscores, or hyphens.",
        });
      }
    }),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  rememberMe: z.boolean(),
});

export type LoginSchemaInput = z.input<typeof loginSchema>;
export type LoginSchemaOutput = z.output<typeof loginSchema>;

export interface LoginValidationOutcome {
  success: boolean;
  data?: LoginFormValues;
  fieldErrors: LoginFieldErrors;
}

/**
 * Validates raw login form values against the Zod schema without throwing.
 */
export function validateLoginInput(input: unknown): LoginValidationOutcome {
  const parsed = loginSchema.safeParse(input);
  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
      fieldErrors: {},
    };
  }

  const fieldErrors: LoginFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (
      (key === "identifier" || key === "password" || key === "rememberMe") &&
      !fieldErrors[key]
    ) {
      fieldErrors[key] = issue.message;
    }
  }

  return {
    success: false,
    fieldErrors,
  };
}
