import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function FormField({ label, hint, error, required, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-foreground/90">
        {label}
        {required && <span className="text-muted-foreground ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export function FormSelect({ error, className, ...props }: SelectProps) {
  return (
    <select
      className={`w-full rounded-md border ${
        error ? "border-destructive/50" : "border-border/50"
      } bg-secondary/20 px-3 py-2 text-sm text-foreground focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 appearance-none ${className ?? ""}`}
      {...props}
    />
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function FormInput({ error, className, ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-md border ${
        error ? "border-destructive/50" : "border-border/50"
      } bg-secondary/20 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 ${className ?? ""}`}
      {...props}
    />
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export function FormTextarea({ error, className, ...props }: TextareaProps) {
  return (
    <textarea
      rows={3}
      className={`w-full rounded-md border ${
        error ? "border-destructive/50" : "border-border/50"
      } bg-secondary/20 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 resize-none ${className ?? ""}`}
      {...props}
    />
  );
}

interface CheckboxProps {
  label: string | ReactNode;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}

export function DeclarationCheckbox({ label, description, checked, onChange, error }: CheckboxProps) {
  return (
    <div className={`rounded-lg border p-4 ${error ? "border-destructive/30" : "border-border/40"} bg-secondary/10`}>
      <label className="flex items-start gap-3 cursor-pointer">
        <div className="relative mt-0.5 flex-shrink-0">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="sr-only"
          />
          <div
            className={`h-4 w-4 rounded border ${
              checked ? "bg-foreground border-foreground" : "border-border/60 bg-secondary/20"
            } flex items-center justify-center transition-all`}
          >
            {checked && (
              <svg className="h-2.5 w-2.5 text-background" fill="none" viewBox="0 0 12 12">
                <path
                  d="M2 6l3 3 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>
        <div className="flex-1">
          <span className="text-sm font-medium text-foreground leading-snug">{label}</span>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{description}</p>
          )}
        </div>
      </label>
      {error && <p className="mt-2 ml-7 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
