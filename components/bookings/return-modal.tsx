"use client";

import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useApiForm } from "@/hooks/use-api-form";
import {
  bookings,
  errorMessage,
  type AdminBooking,
  type LateFee,
} from "@/lib/api";
import { toLocalInput, zonedToIso } from "@/lib/date-time";
import { formatDuration } from "@/lib/duration";

/** Records when the car came back and what, if anything, is charged for lateness. */
export function ReturnModal({
  booking,
  onCompleted,
}: {
  booking: AdminBooking;
  onCompleted: (updated: AdminBooking) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <Modal
      title={`Return of ${booking.bookingNumber}`}
      description={`${booking.car.brand} ${booking.car.model} · ${booking.customer.name}. Completing cannot be undone.`}
      className="max-w-md"
      open={open}
      // Stays open while saving, so an error can't be lost with the form.
      onOpenChange={(next) => !busy && setOpen(next)}
      trigger={
        <Button>
          <CircleCheck aria-hidden /> Completed
        </Button>
      }
    >
      <ReturnForm
        booking={booking}
        onBusyChange={setBusy}
        onCompleted={(updated) => {
          setOpen(false);
          onCompleted(updated);
        }}
      />
    </Modal>
  );
}

// Mounted each time the modal opens, so "now" is current.
function ReturnForm({
  booking: b,
  onBusyChange,
  onCompleted,
}: {
  booking: AdminBooking;
  onBusyChange: (busy: boolean) => void;
  onCompleted: (updated: AdminBooking) => void;
}) {
  const [now] = useState(() => toLocalInput(Date.now(), b.timezone));
  const [returned, setReturned] = useState(now);
  const [typed, setTyped] = useState<string | null>(null); // null follows the suggestion
  const returnedAt = returned ? zonedToIso(returned, b.timezone) : "";
  const preview = usePreview(b.id, returnedAt);
  const suggested = preview.fee?.suggestedFee;
  const fee = typed ?? suggested ?? "";
  const differs =
    suggested !== undefined && fee !== "" && Number(fee) !== Number(suggested);

  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    onBusyChange(true);
    try {
      onCompleted(
        await bookings.complete(b.id, {
          returnedAt,
          // Left out unless changed, so the server's own figure is charged.
          lateFee: differs ? fee : undefined,
          reason: differs ? v.reason : undefined,
        }),
      );
    } finally {
      onBusyChange(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormError error={error ?? preview.problem ?? null} />
      <Field
        label="Car returned at"
        name="returnedAt"
        type="datetime-local"
        hint={`Branch time (${b.timezone})`}
        value={returned}
        max={now}
        onChange={(e) => {
          setReturned(e.target.value);
          setTyped(null); // a new time means a new suggestion
        }}
        required
        error={fieldErrors.returnedAt}
      />
      <p aria-live="polite" className="text-sm">
        {!preview.fee
          ? "Working out the fee..."
          : preview.fee.lateMinutes === 0
            ? "Returned on time."
            : `${formatDuration(preview.fee.lateMinutes * 60_000)} late. Suggested fee ${b.currencyCode} ${suggested}${Number(suggested) === 0 ? " (30 minutes are free)" : ""}.`}
      </p>
      <Field
        label={`Late fee (${b.currencyCode})`}
        name="lateFee"
        inputMode="decimal"
        pattern="\d{1,10}(\.\d{1,2})?"
        title="An amount like 49.90"
        value={fee}
        onChange={(e) => setTyped(e.target.value)}
        required
        error={fieldErrors.lateFee}
      />
      {differs && (
        <Field
          label="Why is the fee different?"
          name="reason"
          multiline
          minRows={2}
          required
          minLength={3}
          maxLength={500}
          error={fieldErrors.reason}
        />
      )}
      {/* Waits for the figure, so nobody confirms a fee they haven't seen. */}
      <SubmitButton pending={pending || !preview.fee}>
        Complete rental
      </SubmitButton>
    </form>
  );
}

function usePreview(id: string, returnedAt: string) {
  const [result, setResult] = useState<{
    for: string;
    fee?: LateFee;
    problem?: string;
  }>({ for: "" });

  useEffect(() => {
    if (!returnedAt) return;
    let stale = false;
    bookings.lateFee(id, returnedAt).then(
      (fee) => !stale && setResult({ for: returnedAt, fee }),
      (e) => !stale && setResult({ for: returnedAt, problem: errorMessage(e) }),
    );
    return () => {
      stale = true;
    };
  }, [id, returnedAt]);

  // An answer for an earlier time is never shown.
  return result.for === returnedAt ? result : { for: returnedAt };
}
