"use client";

import { useRouter } from "next/navigation";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { auth } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

const PASSWORD_RULES =
  "At least 8 characters, with a lowercase letter, an uppercase letter and a number";

export default function RegisterPage() {
  const router = useRouter();
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const user = await auth.register({
      email: v.email ?? "",
      password: v.password ?? "",
      firstName: v.firstName ?? "",
      lastName: v.lastName ?? "",
      phone: v.phone,
    });
    router.push(homeFor(user));
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Create account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          It only takes a minute.
        </p>
      </div>
      <FormError error={error} />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="First name"
          name="firstName"
          autoComplete="given-name"
          required
          maxLength={100}
          error={fieldErrors.firstName}
        />
        <Field
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          required
          maxLength={100}
          error={fieldErrors.lastName}
        />
      </div>
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={fieldErrors.email}
      />
      <Field
        label="Phone (optional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        error={fieldErrors.phone}
      />
      {/* Mirrors the server's rules so most mistakes are caught before submit; the server still enforces them. */}
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).*"
        title={PASSWORD_RULES}
        hint={PASSWORD_RULES}
        error={fieldErrors.password}
      />
      <SubmitButton pending={pending}>Create account</SubmitButton>
      <AuthSwitchLink
        question="Already have an account?"
        href={ROUTES.login}
        label="Sign in"
      />
    </form>
  );
}
