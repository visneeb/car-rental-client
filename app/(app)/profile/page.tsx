"use client";

import { toast } from "sonner";
import { FormHeader } from "@/components/form/form-layout";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { useApiForm } from "@/hooks/use-api-form";
import { users } from "@/lib/api";
import { useSetUser, useUser } from "@/providers/user-context";

export default function ProfilePage() {
  const user = useUser();
  const setUser = useSetUser();
  const profile = user.profile;

  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const updated = await users.updateMe({
      firstName: v.firstName ?? "",
      lastName: v.lastName ?? "",
      // A cleared optional field arrives missing; send null so the server clears it too.
      phone: v.phone ?? null,
      dateOfBirth: v.dateOfBirth ?? null,
      address: v.address ?? null,
    });
    setUser(updated); // navbar and other pages see the new name right away
    toast.success("Profile saved");
  });

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-12">
      <FormHeader title="Profile" hint={user.email} />

      <form
        onSubmit={onSubmit}
        className="mt-8 flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
      >
        <FormError error={error} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="First name"
            name="firstName"
            autoComplete="given-name"
            required
            maxLength={100}
            defaultValue={profile?.firstName ?? ""}
            error={fieldErrors.firstName}
          />
          <Field
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            required
            maxLength={100}
            defaultValue={profile?.lastName ?? ""}
            error={fieldErrors.lastName}
          />
        </div>
        <Field
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={profile?.phone ?? ""}
          error={fieldErrors.phone}
        />
        <Field
          label="Date of birth"
          name="dateOfBirth"
          type="date"
          autoComplete="bday"
          max={new Date().toISOString().slice(0, 10)}
          // The server may send a full ISO timestamp; the input needs YYYY-MM-DD.
          defaultValue={profile?.dateOfBirth?.slice(0, 10) ?? ""}
          error={fieldErrors.dateOfBirth}
        />
        <Field
          label="Address"
          name="address"
          autoComplete="street-address"
          multiline
          minRows={3}
          maxLength={500}
          defaultValue={profile?.address ?? ""}
          error={fieldErrors.address}
        />
        <SubmitButton pending={pending}>Save changes</SubmitButton>
      </form>

      <ChangePasswordForm email={user.email} />
    </main>
  );
}
