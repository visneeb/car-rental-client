"use client";

import {
  Ban,
  CarFront,
  Check,
  Loader2,
  TriangleAlert,
  UserX,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BookingHistory } from "@/components/bookings/booking-history";
import { ReturnModal } from "@/components/bookings/return-modal";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_LABELS,
} from "@/config/bookings";
import { useApiForm } from "@/hooks/use-api-form";
import {
  bookings,
  errorMessage,
  type AdminBooking,
  type BookingStatus,
} from "@/lib/api";
import { cn } from "cn";
import { formatDuration } from "@/lib/duration";
import { rules, validate } from "@/lib/validate";

// Shown in the pick-up branch's timezone, whatever the admin's own is.
const when = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));

const reasonRules = {
  reason: [
    rules.required("Say why, the customer sees this"),
    (v: string | undefined) =>
      v && v.trim().length < 3 ? "At least 3 characters" : undefined,
    rules.maxLength(500),
  ],
};

// One-click changes per status; they ask for confirmation because there is no undo.
const STEPS: Partial<
  Record<
    BookingStatus,
    { to: BookingStatus; label: string; icon: typeof Check }[]
  >
> = {
  PENDING: [{ to: "APPROVED", label: "Approve", icon: Check }],
  APPROVED: [
    { to: "NO_SHOW", label: "No-show", icon: UserX },
    { to: "IN_PROGRESS", label: "Picked up", icon: CarFront },
  ],
};

// Changes that need a written reason. Mirrors the server's booking.types.ts transitions.
const WITH_REASON: Partial<
  Record<BookingStatus, { to: BookingStatus; label: string; icon: typeof X }[]>
> = {
  PENDING: [
    { to: "REJECTED", label: "Reject", icon: X },
    { to: "CANCELLED", label: "Cancel booking", icon: Ban },
  ],
  APPROVED: [{ to: "CANCELLED", label: "Cancel booking", icon: Ban }],
};

/** One booking for staff, with the status changes allowed from where it is. */
export function BookingCard({
  booking: b,
  onChanged,
}: {
  booking: AdminBooking;
  onChanged: (updated: AdminBooking) => void;
}) {
  const [asking, setAsking] = useState<{
    to: BookingStatus;
    label: string;
  } | null>(null);
  const [saving, setSaving] = useState<BookingStatus | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [openedAt] = useState(() => Date.now());
  const notStarted = new Date(b.pickupAt).getTime() > openedAt;
  // Still waiting for a decision or a hand-over after the pick-up time.
  const overdue =
    !notStarted && (b.status === "PENDING" || b.status === "APPROVED");
  // The car is out past its return time; 0 or less means it isn't.
  const lateMs =
    b.status === "IN_PROGRESS" ? openedAt - new Date(b.returnAt).getTime() : 0;
  const lateReturn = lateMs > 0;

  async function change(to: BookingStatus, reason?: string) {
    const updated = await bookings.setStatus(b.id, to, reason);
    setAsking(null);
    onChanged(updated);
    toast.success(
      `${b.bookingNumber}: ${BOOKING_STATUS_LABELS[to].toLowerCase()}`,
    );
  }

  async function step(to: BookingStatus) {
    setSaving(to);
    setProblem(null);
    try {
      await change(to);
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setSaving(null);
    }
  }

  const form = useApiForm(
    async (v) => {
      if (asking) await change(asking.to, v.reason);
    },
    (v) => validate(v, reasonRules),
  );

  const steps = STEPS[b.status] ?? [];
  const withReason = WITH_REASON[b.status] ?? [];

  return (
    <Card
      className={cn(
        "gap-3 p-4",
        (overdue || lateReturn) && "border-destructive",
      )}
    >
      {/* Status and total sit in the same corners on every card, to scan down the list. */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={BOOKING_STATUS_COLORS[b.status]}>
            {BOOKING_STATUS_LABELS[b.status]}
          </Badge>
          {overdue && (
            <Badge variant="destructive">
              <TriangleAlert aria-hidden /> Overdue
            </Badge>
          )}
          {lateReturn && (
            <Badge variant="destructive">
              <TriangleAlert aria-hidden /> Return {formatDuration(lateMs)} late
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {b.bookingNumber}
          </span>
        </div>
        <p className="text-lg font-semibold whitespace-nowrap tabular-nums">
          <span className="sr-only">Total </span>
          {b.currencyCode} {b.totalAmount}
        </p>
      </div>

      <div className="space-y-1">
        <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
          {b.car.brand} {b.car.model}
          <span className="rounded border px-1.5 font-mono text-sm">
            {b.car.licensePlate}
          </span>
        </h2>
        <p className="text-sm wrap-break-word">
          <span className="font-medium">{b.customer.name}</span>
          <span className="text-muted-foreground">
            {[
              b.customer.phone,
              b.customer.email,
              b.driverLicenseNumber &&
                `Licence ${b.driverLicenseNumber} (${b.driverLicenseCountry})`,
            ]
              .filter(Boolean)
              .map((detail) => ` · ${detail}`)}
          </span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-3 text-sm">
        {[
          { label: "Pick-up", at: b.pickupAt, place: b.pickupLocation.name },
          { label: "Return", at: b.returnAt, place: b.returnLocation.name },
        ].map(({ label, at, place }) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground uppercase">{label}</dt>
            <dd
              className={cn(
                "font-medium",
                ((overdue && label === "Pick-up") ||
                  (lateReturn && label === "Return")) &&
                  "text-destructive",
              )}
            >
              {when(at, b.timezone)}
            </dd>
            <dd className="text-muted-foreground">{place}</dd>
          </div>
        ))}
      </dl>

      {b.actualReturnAt && (
        <p className="text-sm">
          Returned {when(b.actualReturnAt, b.timezone)} · Late fee{" "}
          <span className="font-semibold tabular-nums">
            {b.currencyCode} {b.lateFee}
          </span>
          {b.lateFeeSuggested !== null &&
            Number(b.lateFeeSuggested) !== Number(b.lateFee) &&
            ` (suggested ${b.lateFeeSuggested})`}
        </p>
      )}

      {b.customerNote && (
        <p className="border-l-4 pl-3 text-sm">Note: {b.customerNote}</p>
      )}
      {b.rejectionReason && (
        <p className="text-sm text-destructive">
          Rejected: {b.rejectionReason}
        </p>
      )}
      {b.cancellationReason && (
        <p className="text-sm text-destructive">
          Cancelled: {b.cancellationReason}
        </p>
      )}

      {/* Keyed by status: a change closes it, so it never shows a stale timeline. */}
      <BookingHistory key={b.status} id={b.id} timeZone={b.timezone} />

      <FormError error={problem ?? form.error} />

      {asking ? (
        <form
          key={asking.to}
          onSubmit={form.onSubmit}
          noValidate
          className="grid gap-2"
        >
          <Field
            label={`${asking.label}: reason`}
            name="reason"
            error={form.fieldErrors.reason}
            multiline
            minRows={2}
            required
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              className="mt-2"
              disabled={form.pending}
              onClick={() => setAsking(null)}
            >
              Back
            </Button>
            <SubmitButton pending={form.pending}>Confirm</SubmitButton>
          </div>
        </form>
      ) : (
        (steps.length + withReason.length > 0 ||
          b.status === "IN_PROGRESS") && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3">
            {b.status === "PENDING" && overdue && (
              <p className="mr-auto text-sm text-muted-foreground">
                Too late to approve. Reject or cancel it.
              </p>
            )}
            {b.status === "APPROVED" && notStarted && (
              <p className="mr-auto text-sm text-muted-foreground">
                No-show is available after the pick-up time.
              </p>
            )}
            {withReason.map(({ to, label, icon: Icon }) => (
              <Button
                key={to}
                variant="outline"
                disabled={saving !== null}
                onClick={() => {
                  setProblem(null);
                  setAsking({ to, label });
                }}
              >
                <Icon aria-hidden /> {label}
              </Button>
            ))}
            {b.status === "IN_PROGRESS" && (
              <ReturnModal
                booking={b}
                onCompleted={(updated) => {
                  onChanged(updated);
                  toast.success(`${b.bookingNumber}: completed`);
                }}
              />
            )}
            {steps.map(({ to, label, icon: Icon }) => (
              <ConfirmModal
                key={to}
                title={`${label}: booking ${b.bookingNumber}?`}
                description="This cannot be undone."
                confirmLabel={label}
                onConfirm={() => step(to)}
                trigger={
                  <Button
                    variant={to === "NO_SHOW" ? "outline" : "default"}
                    disabled={
                      saving !== null ||
                      (to === "NO_SHOW" && notStarted) ||
                      (to === "APPROVED" && overdue)
                    }
                  >
                    {saving === to ? (
                      <Loader2 className="animate-spin" aria-hidden />
                    ) : (
                      <Icon aria-hidden />
                    )}
                    {label}
                  </Button>
                }
              />
            ))}
          </div>
        )
      )}
    </Card>
  );
}
