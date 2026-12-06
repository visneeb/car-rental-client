"use client";

import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { cn } from "@/lib/utils";

/** Page or card title, with an optional hint under it and controls on the right. */
export function FormHeader({
  title,
  hint,
  actions,
}: {
  title: string;
  hint?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 wrap-break-word">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {actions}
    </div>
  );
}

/** A titled group of fields inside a form. */
export function FormSection({
  title,
  hint,
  className,
  children,
}: {
  title: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const hintId = useId();
  return (
    <fieldset aria-describedby={hint ? hintId : undefined}>
      <legend className="font-medium">{title}</legend>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <div className={cn("mt-3 grid gap-4", className)}>{children}</div>
    </fieldset>
  );
}

/** The layout of a full-page form: header, error, content, then submit and cancel. */
export function FormPage({
  header,
  error,
  pending,
  submitLabel,
  cancelHref,
  children,
  ...props
}: ComponentProps<"form"> & {
  /** Usually a FormHeader; leave out when the page draws it outside the form. */
  header?: ReactNode;
  error: string | null;
  pending: boolean;
  submitLabel: string;
  cancelHref: string;
}) {
  return (
    <form
      {...props}
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
    >
      {header}
      <FormError error={error} />
      {children}
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
        <Link
          href={cancelHref}
          className="mt-2 inline-flex h-10 items-center justify-center rounded-full px-6 text-sm hover:bg-accent"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
