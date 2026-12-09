"use client";

import { useState } from "react";
import { AccountFields } from "@/components/auth/account-fields";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useApiForm } from "@/hooks/use-api-form";
import { auth, type PublicUser, type RegisterInput } from "@/lib/api";

/** Signs in, or creates an account and books, without leaving the page. */
export function SignInModal({
  open,
  onOpenChange,
  onSignedIn,
  onRegister,
  summary,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignedIn: (user: PublicUser) => void;
  onRegister: (account: RegisterInput) => Promise<void>;
  /** What a new account is about to book. */
  summary?: React.ReactNode;
}) {
  const [creating, setCreating] = useState(false);

  return (
    <Modal
      title={creating ? "Create account" : "Sign in to book"}
      description="Your booking details stay filled in."
      className="max-w-md"
      open={open}
      onOpenChange={onOpenChange}
    >
      {/* Keyed so errors and typed values don't carry over between the two forms. */}
      {creating && summary}
      <AuthForm
        key={String(creating)}
        creating={creating}
        onSignedIn={onSignedIn}
        onRegister={onRegister}
      />
      <p className="text-center text-sm text-muted-foreground">
        {creating ? "Already have an account?" : "No account?"}{" "}
        <Button
          type="button"
          variant="link"
          className="h-auto p-0"
          onClick={() => setCreating(!creating)}
        >
          {creating ? "Sign in" : "Create one"}
        </Button>
      </p>
    </Modal>
  );
}

function AuthForm({
  creating,
  onSignedIn,
  onRegister,
}: {
  creating: boolean;
  onSignedIn: (user: PublicUser) => void;
  onRegister: (account: RegisterInput) => Promise<void>;
}) {
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const credentials = { email: v.email ?? "", password: v.password ?? "" };
    if (creating)
      await onRegister({
        ...credentials,
        firstName: v.firstName ?? "",
        lastName: v.lastName ?? "",
        phone: v.phone,
      });
    else onSignedIn(await auth.login(credentials));
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormError error={error} />
      {creating ? (
        <AccountFields errors={fieldErrors} />
      ) : (
        <>
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={fieldErrors.email}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            error={fieldErrors.password}
          />
        </>
      )}
      <SubmitButton pending={pending}>
        {creating ? "Create account and book" : "Sign in"}
      </SubmitButton>
    </form>
  );
}
