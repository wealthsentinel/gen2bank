import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthFormField } from "@/components/auth/AuthFormField";
import { useAuth } from "@/contexts/AuthContext";
import { registerFormSchema } from "@/lib/validation";
import type { RegisterFormValues } from "@/lib/validation";

type FieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

const EMPTY_FORM: RegisterFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const { refresh } = useAuth();

  const [values, setValues] = useState<RegisterFormValues>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field: keyof RegisterFormValues) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      setFieldErrors((fe) => ({ ...fe, [field]: undefined }));
      setServerError(null);
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = registerFormSchema.safeParse(values);
    if (!result.success) {
      const errors: FieldErrors = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof RegisterFormValues;
        if (!errors[key]) errors[key] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const { confirmPassword: _omit, ...payload } = result.data;

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const body = await res.json();

      if (!res.ok) {
        setServerError(body.error ?? "Unable to create account.");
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
      title="Create an account"
      subtitle="Set up your Sentinel access."
    >
      <AuthCard>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <AuthFormField
              id="firstName"
              label="First name"
              type="text"
              autoComplete="given-name"
              autoFocus
              value={values.firstName}
              onChange={handleChange("firstName")}
              error={fieldErrors.firstName}
              placeholder="Jane"
            />
            <AuthFormField
              id="lastName"
              label="Last name"
              type="text"
              autoComplete="family-name"
              value={values.lastName}
              onChange={handleChange("lastName")}
              error={fieldErrors.lastName}
              placeholder="Smith"
            />
          </div>

          <AuthFormField
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange("email")}
            error={fieldErrors.email}
            placeholder="you@example.com"
          />

          <AuthFormField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange("password")}
            error={fieldErrors.password}
            placeholder="••••••••••"
          />

          <div className="space-y-1">
            <AuthFormField
              id="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange("confirmPassword")}
              error={fieldErrors.confirmPassword}
              placeholder="••••••••••"
            />
            <p className="text-xs text-muted-foreground/70">
              At least 10 characters with uppercase, lowercase, and a number.
            </p>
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
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      </AuthCard>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
