import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

interface AuthFormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  id: string;
}

export const AuthFormField = forwardRef<HTMLInputElement, AuthFormFieldProps>(
  ({ label, error, id, className = "", ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={id}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={!!error}
          className={[
            "block w-full rounded-md border px-3 py-2.5 text-sm",
            "bg-background text-foreground placeholder:text-muted-foreground/50",
            "transition-colors outline-none",
            "focus:ring-2 focus:ring-primary/50 focus:border-primary/60",
            error
              ? "border-destructive/60 focus:ring-destructive/30"
              : "border-border/60 hover:border-border",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
        {error && (
          <p id={`${id}-error`} className="text-xs text-destructive/90" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

AuthFormField.displayName = "AuthFormField";
