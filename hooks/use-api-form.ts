"use client";

import { useState, type FormEvent } from "react";
import { errorMessage, fieldErrors as toFieldErrors } from "@/lib/api";

/** Submits the form's fields as an object; maps server validation errors back to field names. */
export function useApiForm(
  submit: (values: Record<string, string>) => Promise<unknown>,
) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; // currentTarget is null after the await
    setPending(true);
    setError(null);
    setFieldErrors({});
    // Empty fields are left out: the server rejects "" for e.g. phone.
    const values = Object.fromEntries(
      [...new FormData(form)].filter(([, v]) => v !== ""),
    ) as Record<string, string>;
    try {
      await submit(values);
    } catch (err) {
      const byField = toFieldErrors(err);
      setFieldErrors(byField);
      // Show the top alert only if some error has no field on screen to sit under.
      const paths = Object.keys(byField);
      const allShown =
        paths.length > 0 && paths.every((p) => form.elements.namedItem(p));
      setError(allShown ? null : errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return { onSubmit, pending, error, fieldErrors };
}
