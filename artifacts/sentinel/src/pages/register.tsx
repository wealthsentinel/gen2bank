import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthFormField } from "@/components/auth/AuthFormField";
import { FormErrorAlert } from "@/components/auth/FormErrorAlert";
import { Button } from "@/components/ui/primitives/Button";
import { useAuth } from "@/contexts/AuthContext";
import { registerFormSchema } from "@/lib/validation";
import type { RegisterFormValues } from "@/lib/validation";
import { extractFieldErrors, createHandleChange } from "@/lib/form";
import type { FieldErrors } from "@/lib/form";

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<keyof RegisterFormValues>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = createHandleChange<keyof RegisterFormValues>(
    setValues as React.Dispatch<React.SetStateAction<Record<keyof RegisterFormValues, string>>>,
    setFieldErrors,
    setServerError
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = registerFormSchema.safeParse(values);
    if (!result.success) {
      setFieldErrors(extractFieldErrors<keyof RegisterFormValues>(result.error));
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

          {serverError && <FormErrorAlert message={serverError} />}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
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
