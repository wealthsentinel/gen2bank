import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthFormField } from "@/components/auth/AuthFormField";
import { useAuth } from "@/contexts/AuthContext";
import { loginFormSchema } from "@/lib/validation";
import type { LoginFormValues } from "@/lib/validation";

type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { refresh } = useAuth();

  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field: keyof LoginFormValues) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      setFieldErrors((fe) => ({ ...fe, [field]: undefined }));
      setServerError(null);
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Client-side validation
    const result = loginFormSchema.safeParse(values);
    if (!result.success) {
      const errors: FieldErrors = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof LoginFormValues;
        if (!errors[key]) errors[key] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(result.data),
      });

      const body = await res.json();

      if (!res.ok) {
        // Use server error message — deliberately generic from server
        setServerError(body.error ?? "Invalid credentials.");
        return;
      }

      // Refresh auth context then redirect
      await refresh();
      navigate("/app");
    } catch {
      setServerError("Unable to connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Access your Sentinel account."
    >
      <AuthCard>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <AuthFormField
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            autoFocus
            value={values.email}
            onChange={handleChange("email")}
            error={fieldErrors.email}
            placeholder="you@example.com"
          />

          <div className="space-y-1.5">
            <AuthFormField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange("password")}
              error={fieldErrors.password}
              placeholder="••••••••••"
            />
            {/* Password reset placeholder — Sprint 3 */}
            <div className="text-right">
              <span className="text-xs text-muted-foreground/60 cursor-not-allowed select-none">
                {/* TODO Sprint 3: Forgot password link */}
                Forgot password?
              </span>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </AuthCard>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
        >
          Request access
        </Link>
      </p>
    </AuthLayout>
  );
}
