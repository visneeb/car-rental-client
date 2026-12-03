"use client";

import {
  Ban,
  CarFront,
  Check,
  CircleCheck,
  Loader2,
  UserX,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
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
import { rules, validate } from "@/lib/validate";

// Shown in the pick-up branch's timezone, whatever the admin's own is.
const when = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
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
  IN_PROGRESS: [{ to: "COMPLETED", label: "Completed", icon: CircleCheck }],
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

  async function change(to: BookingStatus, reason?: string) {
    const updated = await bookings.setStatus(b.id, to, reason);
    setAsking(null);
    onChanged(updated);
    toast.success(
      `${b.bookingNumber}: ${BOOKING_STATUS_LABELS[to].toLowerCase()}`,
    );
  }

  async function step(to: BookingStatus, label: string) {
    if (!window.confirm(`${label}: booking ${b.bookingNumber}?`)) return;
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
    <Card className="gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">
          {b.bookingNumber} · {b.car.brand} {b.car.model} ({b.car.licensePlate})
        </h2>
        <Badge className={BOOKING_STATUS_COLORS[b.status]}>
          {BOOKING_STATUS_LABELS[b.status]}
        </Badge>
      </div>

      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Customer</dt>
          <dd>{b.customer.name}</dd>
          <dd>
            {[b.customer.email, b.customer.phone].filter(Boolean).join(" · ")}
          </dd>
          {b.driverLicenseNumber && (
            <dd>
              Licence {b.driverLicenseNumber} ({b.driverLicenseCountry})
            </dd>
          )}
        </div>
        <div>
          <dt className="text-muted-foreground">Total</dt>
          <dd className="text-lg font-semibold">
            {b.currencyCode} {b.totalAmount}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Pick-up</dt>
          <dd>{when(b.pickupAt, b.timezone)}</dd>
          <dd>{b.pickupLocation.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Return</dt>
          <dd>{when(b.returnAt, b.timezone)}</dd>
          <dd>{b.returnLocation.name}</dd>
        </div>
      </dl>

      {b.customerNote && <p className="text-sm">Note: {b.customerNote}</p>}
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
        steps.length + withReason.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2">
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
            {steps.map(({ to, label, icon: Icon }) => (
              <Button
                key={to}
                variant={to === "NO_SHOW" ? "outline" : "default"}
                disabled={saving !== null || (to === "NO_SHOW" && notStarted)}
                onClick={() => step(to, label)}
              >
                {saving === to ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <Icon aria-hidden />
                )}
                {label}
              </Button>
            ))}
          </div>
        )
      )}
    </Card>
  );
}
