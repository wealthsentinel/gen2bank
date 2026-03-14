import type { ZodError } from "zod";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export function extractFieldErrors<T extends string>(
  error: ZodError
): FieldErrors<T> {
  const errors: FieldErrors<T> = {};
  error.issues.forEach((issue) => {
    const key = issue.path[0] as T;
    if (!errors[key]) errors[key] = issue.message;
  });
  return errors;
}

export function createHandleChange<T extends string>(
  setValues: React.Dispatch<React.SetStateAction<Record<T, string>>>,
  setFieldErrors: React.Dispatch<React.SetStateAction<FieldErrors<T>>>,
  setServerError: React.Dispatch<React.SetStateAction<string | null>>
) {
  return (field: T) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [field]: undefined }));
    setServerError(null);
  };
}
