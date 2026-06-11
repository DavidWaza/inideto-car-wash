"use client";

import { useId } from "react";

interface FieldProps {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  /** Render-prop receives ids to wire htmlFor / aria-describedby / aria-invalid. */
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
}

/** Accessible field wrapper: associates label, hint and error with the control. */
export function Field({ label, error, required, hint, children }: FieldProps) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [hint ? hintId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="type-overline">
        {label} {required && <span className="text-[var(--color-danger)]">*</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && (
        <p id={hintId} className="type-caption">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className="type-caption text-[var(--color-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  "w-full bg-white border-[1.5px] border-black/10 rounded-[10px] px-4 py-3 text-[15px] text-ink outline-none transition-colors focus:border-accent placeholder:text-soft/60 aria-[invalid=true]:border-[var(--color-danger)]";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className || ""}`} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`${inputBase} appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2212%22%20height=%228%22%20viewBox=%220%200%2012%208%22%3E%3Cpath%20d=%22M1%201l5%205%205-5%22%20stroke=%22%235a5750%22%20stroke-width=%221.5%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_14px_center] pr-9 ${props.className || ""}`}
    >
      {props.children}
    </select>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputBase} h-20 resize-none ${props.className || ""}`} />;
}
