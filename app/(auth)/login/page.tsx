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

export default function LoginPage() {
  const router = useRouter();
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const user = await auth.login({
      email: v.email ?? "",
      password: v.password ?? "",
    });
    router.push(homeFor(user));
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back. Enter your details to continue.
        </p>
      </div>
      <FormError error={error} />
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
      <SubmitButton pending={pending}>Sign in</SubmitButton>
      <AuthSwitchLink
        question="No account?"
        href={ROUTES.register}
        label="Create one"
      />
    </form>
  );
}
