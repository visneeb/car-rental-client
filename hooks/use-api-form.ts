"use client";

import { useState, type SubmitEvent } from "react";
import { errorMessage, fieldErrors as toFieldErrors } from "@/lib/api";

export function useApiForm(
  submit: (values: Record<string, string>) => Promise<unknown>,
  check?: (values: Record<string, string>) => Record<string, string>,
) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; // currentTarget is null after the await
    setError(null);
    // Empty fields are left out: the server rejects "" for e.g. phone.
    const values = Object.fromEntries(
      [...new FormData(form)].filter(([, v]) => v !== ""),
    ) as Record<string, string>;
    const invalid = check?.(values) ?? {};
    setFieldErrors(invalid);
    const [firstInvalid] = Object.keys(invalid);
    if (firstInvalid) {
      const el = form.elements.namedItem(firstInvalid);
      if (el instanceof HTMLElement) el.focus();
      return;
    }
    setPending(true);
    try {
      await submit(values);
    } catch (err) {
      const byField = toFieldErrors(err);
      setFieldErrors(byField);
      // Show the top alert only if some error has no field on screen to sit under.
      const paths = Object.keys(byField);
      const allShown =
        paths.length > 0 && paths.every((p) => form.elements.namedItem(p));
      const hidden = paths.find((p) => !form.elements.namedItem(p));
      setError(allShown ? null : hidden ? byField[hidden]! : errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return { onSubmit, pending, error, fieldErrors };
}
