import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthFormField } from "@/components/auth/AuthFormField";
import { FormErrorAlert } from "@/components/auth/FormErrorAlert";
import { Button } from "@/components/ui/primitives/Button";
import { useAuth } from "@/contexts/AuthContext";
import { loginFormSchema } from "@/lib/validation";
import type { LoginFormValues } from "@/lib/validation";
import { extractFieldErrors, createHandleChange } from "@/lib/form";
import type { FieldErrors } from "@/lib/form";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { refresh } = useAuth();

  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<keyof LoginFormValues>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = createHandleChange<keyof LoginFormValues>(
    setValues as React.Dispatch<React.SetStateAction<Record<keyof LoginFormValues, string>>>,
    setFieldErrors,
    setServerError
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = loginFormSchema.safeParse(values);
    if (!result.success) {
      setFieldErrors(extractFieldErrors<keyof LoginFormValues>(result.error));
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
        setServerError(body.error ?? "Invalid credentials.");
        return;
      }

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

          {serverError && <FormErrorAlert message={serverError} />}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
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
