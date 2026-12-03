"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { useApiForm } from "@/hooks/use-api-form";
import { auth } from "@/lib/api";

export function ChangePasswordForm({ email }: { email: string }) {
  const [saved, setSaved] = useState(0); // bumped to clear the fields
  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      await auth.changePassword({
        currentPassword: v.currentPassword ?? "",
        newPassword: v.newPassword ?? "",
      });
      setSaved((n) => n + 1);
      toast.success("Password changed");
    },
    (v): Record<string, string> =>
      v.newPassword === v.confirmPassword
        ? {}
        : { confirmPassword: "Passwords don't match" },
  );

  return (
    <form
      key={saved}
      onSubmit={onSubmit}
      className="mt-8 flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="text-lg font-semibold">Change password</h2>
        <p className="text-sm text-muted-foreground">
          Your other devices will be signed out.
        </p>
      </div>
      <FormError error={error} />
      {/* Tells password managers which account this is. */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />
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
