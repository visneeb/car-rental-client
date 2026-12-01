"use client";

import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  multiline?: boolean;
  minRows?: number;
};

/*Label + input + error message, wired together for screen readers. */
export function Field({
  label,
  error,
  hint,
  multiline,
  minRows,
  required,
  ...props
}: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [hint && hintId, error && errorId]
    .filter(Boolean)
    .join(" ");
  const shared = {
    id,
    required,
    "aria-invalid": !!error,
    "aria-describedby": describedBy || undefined,
  };

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {multiline ? (
        <Textarea
          {...shared}
          {...(props as ComponentProps<"textarea">)}
          rows={minRows}
        />
      ) : (
        <Input {...shared} {...props} />
      )}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
