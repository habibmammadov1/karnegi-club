"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "./actions";

// Admin panelin kiçik ümumi komponentləri

export function Submit({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "Gözləyin…" : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (state?.error)
    return (
      <p className="msg msg--error" role="alert">
        {state.error}
      </p>
    );
  if (state?.ok)
    return (
      <p className="msg msg--ok" role="status">
        {state.ok}
      </p>
    );
  return null;
}

// Server action ilə işləyən forma: xəta və ya uğur mesajını göstərir.
// resetOnOk: uğurdan sonra sahələr təmizlənsin (yeni istifadəçi formu kimi).
export function ActionForm({
  action,
  children,
  submit,
  className = "form",
  resetOnOk,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  className?: string;
  resetOnOk?: boolean;
}) {
  const [state, run] = useActionState(action, undefined);
  return (
    <form action={run} className={className} key={resetOnOk && state?.ok ? state.ok : undefined}>
      {children}
      <Message state={state} />
      <div>
        <Submit>{submit}</Submit>
      </div>
    </form>
  );
}

export function ConfirmButton({
  action,
  question,
  children,
  className = "btn btn--danger btn--sm",
}: {
  action: () => Promise<void>;
  question: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(question)) e.preventDefault();
      }}
    >
      <Submit className={className}>{children}</Submit>
    </form>
  );
}
