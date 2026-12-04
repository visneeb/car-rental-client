"use client";

import { useRouter } from "next/navigation";
import { FormHeader } from "@/components/form/form-layout";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { AccountFields } from "@/components/auth/account-fields";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { auth } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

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
      <FormHeader title="Create account" hint="It only takes a minute." />
      <FormError error={error} />
      <AccountFields errors={fieldErrors} />
      <SubmitButton pending={pending}>Create account</SubmitButton>
      <AuthSwitchLink
        question="Already have an account?"
        href={ROUTES.login}
        label="Sign in"
      />
    </form>
  );
}
