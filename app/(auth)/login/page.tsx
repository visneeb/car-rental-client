"use client";

import { useRouter } from "next/navigation";
import { FormHeader } from "@/components/form/form-layout";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { auth } from "@/lib/api";
import { afterSignIn } from "@/lib/navigation";

export default function LoginPage() {
  const router = useRouter();
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const user = await auth.login({
      email: v.email ?? "",
      password: v.password ?? "",
    });
    router.push(afterSignIn(user, window.location.search));
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormHeader
        title="Sign in"
        hint="Welcome back. Enter your details to continue."
      />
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
