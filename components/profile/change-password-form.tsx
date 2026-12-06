"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useApiForm } from "@/hooks/use-api-form";
import { auth } from "@/lib/api";

/** A profile card whose button opens the password form in a modal. */
export function ChangePassword({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <div>
        <h2 className="text-lg font-semibold">Password</h2>
        <p className="text-sm text-muted-foreground">
          Change the password you sign in with.
        </p>
      </div>
      <Modal
        title="Change password"
        description="Your other devices will be signed out."
        open={open}
        // Stays open while saving, so an error can't be lost with the form.
        onOpenChange={(next) => !busy && setOpen(next)}
        trigger={<Button variant="outline">Change password</Button>}
      >
        {/* Unmounted on close, so typed passwords and errors are cleared. */}
        <ChangePasswordForm
          email={email}
          onBusyChange={setBusy}
          onSaved={() => setOpen(false)}
        />
      </Modal>
    </section>
  );
}

function ChangePasswordForm({
  email,
  onBusyChange,
  onSaved,
}: {
  email: string;
  onBusyChange: (busy: boolean) => void;
  onSaved: () => void;
}) {
  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      onBusyChange(true);
      try {
        await auth.changePassword({
          currentPassword: v.currentPassword ?? "",
          newPassword: v.newPassword ?? "",
        });
      } finally {
        onBusyChange(false);
      }
      onSaved();
      toast.success("Password changed");
    },
    (v): Record<string, string> =>
      v.newPassword === v.confirmPassword
        ? {}
        : { confirmPassword: "Passwords don't match" },
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormError error={error} />
      {/* Tells password managers which account this is. */}
      <input
        type="email"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <Field
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
        error={fieldErrors.currentPassword}
      />
      <Field
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a lowercase letter, an uppercase letter and a number"
        required
        minLength={8}
        maxLength={128}
        error={fieldErrors.newPassword}
      />
      <Field
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={fieldErrors.confirmPassword}
      />
      <SubmitButton pending={pending}>Change password</SubmitButton>
    </form>
  );
}
