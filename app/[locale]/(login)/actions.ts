"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { type User } from "@/lib/api/auth";
import { getCurrentUser } from "@/lib/api/server";
import { type ActionState } from "@/lib/api/types";
import { createCheckoutSession } from "@/lib/payments/stripe";
import { getTranslations } from "next-intl/server";
import { z } from "zod";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

// Validation helper
function validatedAction<S extends z.ZodType<unknown, unknown>, T extends ActionState>(
  schema: S,
  action: (data: z.infer<S>, formData: FormData) => Promise<T>,
) {
  return async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.issues[0].message };
    }
    return action(result.data, formData);
  };
}

// Validation helper with user
function validatedActionWithUser<S extends z.ZodType<unknown, unknown>, T extends ActionState>(
  schema: S,
  action: (data: z.infer<S>, formData: FormData, user: User) => Promise<T>,
) {
  return async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
    const user = await getCurrentUser();
    if (!user) {
      const t = await getTranslations("auth.errors");
      return { error: t("authRequired") };
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.issues[0].message };
    }

    return action(result.data, formData, user);
  };
}

// getCurrentUser is now imported from @/lib/api/server

// Helper to make authenticated API calls
async function apiRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const token = (await cookies()).get("accessToken")?.value;

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
}

// Sign In Action
const signInSchema = z.object({
  email: z.string().email().min(3).max(255),
  password: z.string().min(8).max(100),
});

export const signIn = validatedAction(
  signInSchema,
  async (data, formData): Promise<ActionState> => {
    const { email, password } = data;
    const t = await getTranslations("auth.errors");

    try {
      const response = await fetch(`${API_URL}/api/v1/auth/email/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || t("invalidCredentials"),
        };
      }

      const loginData = await response.json();

      // Store tokens in httpOnly cookies
      const cookieStore = await cookies();
      cookieStore.set("accessToken", loginData.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 1 day
      });

      cookieStore.set("refreshToken", loginData.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      // Handle redirect to checkout if needed
      const redirectTo = formData.get("redirect") as string | null;
      if (redirectTo === "checkout") {
        const priceId = formData.get("priceId") as string;
        await createCheckoutSession({ user: loginData.user, priceId });
      }

      redirect("/dashboard");
    } catch (error) {
      console.error("Sign in error:", error);
      return {
        error: t("generic"),
      };
    }
  },
);

// Sign Up Action
const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const signUp = validatedAction(
  signUpSchema,
  async (data, formData): Promise<ActionState> => {
    const { email, password, firstName, lastName } = data;
    const t = await getTranslations("auth.errors");

    try {
      const response = await fetch(`${API_URL}/api/v1/auth/email/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || t("signUpFailed"),
        };
      }

      // Check if redirect to checkout is needed
      const redirectTo = formData.get("redirect") as string | null;
      if (redirectTo === "checkout") {
        // After registration, automatically sign in
        const loginResponse = await fetch(`${API_URL}/api/v1/auth/email/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          const cookieStore = await cookies();
          cookieStore.set("accessToken", loginData.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24,
          });

          const priceId = formData.get("priceId") as string;
          await createCheckoutSession({ user: loginData.user, priceId });
        }
      }

      // Registration successful, redirect to sign-in
      redirect("/sign-in?registered=true");
    } catch (error) {
      console.error("Sign up error:", error);
      return {
        error: t("generic"),
      };
    }
  },
);

// Google Sign In Action
const googleSignInSchema = z.object({
  idToken: z.string(),
});

export const googleSignIn = validatedAction(
  googleSignInSchema,
  async (data, formData): Promise<ActionState> => {
    const { idToken } = data;
    const t = await getTranslations("auth.errors");

    try {
      const response = await fetch(`${API_URL}/api/v1/auth/google/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || t("googleSignInFailed"),
        };
      }

      const loginData = await response.json();

      // Store tokens in httpOnly cookies
      const cookieStore = await cookies();
      cookieStore.set("accessToken", loginData.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 1 day
      });

      cookieStore.set("refreshToken", loginData.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      // Handle redirect to checkout if needed
      const redirectTo = formData.get("redirect") as string | null;
      if (redirectTo === "checkout") {
        const priceId = formData.get("priceId") as string;
        await createCheckoutSession({ user: loginData.user, priceId });
      }

      redirect("/dashboard");
    } catch (error) {
      console.error("Google sign in error:", error);
      return {
        error: t("generic"),
      };
    }
  },
);

// Sign Out Action
export async function signOut() {
  try {
    // Call backend logout endpoint
    await apiRequest("/api/v1/auth/logout", {
      method: "POST",
    });
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    // Clear cookies regardless of API response
    const cookieStore = await cookies();
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");
    redirect("/sign-in");
  }
}

// Update Password Action
const updatePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(100),
  newPassword: z.string().min(8).max(100),
  confirmPassword: z.string().min(8).max(100),
});

export const updatePassword = validatedActionWithUser(
  updatePasswordSchema,
  async (data, _, _user) => {
    const { currentPassword, newPassword, confirmPassword } = data;
    const t = await getTranslations("auth");

    if (currentPassword === newPassword) {
      return {
        error: t("errors.passwordSameAsCurrent"),
      };
    }

    if (confirmPassword !== newPassword) {
      return {
        error: t("errors.passwordMismatch"),
      };
    }

    try {
      const response = await apiRequest("/api/v1/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          password: newPassword,
          oldPassword: currentPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || t("errors.updatePasswordFailed"),
        };
      }

      return {
        success: t("success.passwordUpdated"),
      };
    } catch (error) {
      console.error("Update password error:", error);
      return {
        error: t("errors.generic"),
      };
    }
  },
);

// Delete Account Action
const deleteAccountSchema = z.object({
  password: z.string().min(8).max(100),
});

export const deleteAccount = validatedActionWithUser(deleteAccountSchema, async (data, _, user) => {
  const { password } = data;
  const t = await getTranslations("auth.errors");

  try {
    // Verify password by attempting login
    const verifyResponse = await fetch(`${API_URL}/api/v1/auth/email/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: user.email, password }),
    });

    if (!verifyResponse.ok) {
      return {
        error: t("incorrectPasswordDelete"),
      };
    }

    // Delete account
    const response = await apiRequest("/api/v1/auth/me", {
      method: "DELETE",
    });

    if (!response.ok) {
      return {
        error: t("deleteAccountFailed"),
      };
    }

    // Clear cookies and redirect
    const cookieStore = await cookies();
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");
    redirect("/sign-in");
  } catch (error) {
    console.error("Delete account error:", error);
    return {
      error: t("generic"),
    };
  }
});

// Update Account Action
const updateAccountSchema = z.object({
  name: z.string().min(1, "Name is required").max(100).optional(),
  email: z.string().email("Invalid email address").optional(),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
});

export const updateAccount = validatedActionWithUser(
  updateAccountSchema,
  async (data, _, _user) => {
    const t = await getTranslations("auth");
    try {
      const response = await apiRequest("/api/v1/auth/me", {
        method: "PATCH",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || t("errors.updateAccountFailed"),
        };
      }

      return {
        success: t("success.accountUpdated"),
        ...data,
      };
    } catch (error) {
      console.error("Update account error:", error);
      return {
        error: t("errors.generic"),
      };
    }
  },
);
