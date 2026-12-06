"use client";

import { Ban, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { FormError } from "@/components/form/form-error";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { Estimate } from "@/components/shared/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_LABELS,
} from "@/config/bookings";
import { ROUTES } from "@/config/routes";
import { bookings, errorMessage, type MyBooking } from "@/lib/api";
import { formatIn } from "@/lib/date-time";

/** One of the customer's own bookings. Times are shown in the pick-up branch's timezone. */
export function MyBookingCard({
  booking: b,
  onChanged,
}: {
  booking: MyBooking;
  onChanged: (updated: MyBooking) => void;
}) {
  const reason = b.rejectionReason ?? b.cancellationReason;
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [openedAt] = useState(() => Date.now());
  // Mirrors updateStatusAsCustomer() in the server's booking.service.ts, which enforces it.
  const cancellable =
    (b.status === "PENDING" || b.status === "APPROVED") &&
    new Date(b.pickupAt).getTime() > openedAt;

  async function cancel() {
    setSaving(true);
    setProblem(null);
    try {
      onChanged(await bookings.cancel(b.id));
      toast.success(`${b.bookingNumber}: cancelled`);
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="gap-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={BOOKING_STATUS_COLORS[b.status]}>
            {BOOKING_STATUS_LABELS[b.status]}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {b.bookingNumber}
          </span>
        </div>
        <p className="text-right text-lg font-semibold tabular-nums">
          <span className="sr-only">Total </span>
          {b.currencyCode} {b.totalAmount}
          <Estimate amount={b.totalAmount} currency={b.currencyCode} />
        </p>
      </div>

      {/* A car that is no longer listed gives "not found" on its page; the booking still stands. */}
      <h2 className="text-lg font-semibold">
        <Link href={ROUTES.car(b.car.id)} className="hover:underline">
          {b.car.brand} {b.car.model}
        </Link>
      </h2>

      <dl className="grid grid-cols-1 gap-3 rounded-lg bg-muted/50 p-3 text-sm sm:grid-cols-2">
        {[
          { label: "Pick-up", at: b.pickupAt, place: b.pickupLocation.name },
          { label: "Return", at: b.returnAt, place: b.returnLocation.name },
        ].map(({ label, at, place }) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground uppercase">{label}</dt>
            <dd className="font-medium">{formatIn(at, b.timezone)}</dd>
            <dd className="text-muted-foreground">{place}</dd>
          </div>
        ))}
      </dl>

      {Number(b.lateFee) > 0 && b.actualReturnAt && (
        <p className="text-sm">
          Returned late, {formatIn(b.actualReturnAt, b.timezone)}. Late fee{" "}
          <span className="font-semibold tabular-nums">
            {b.currencyCode} {b.lateFee}
          </span>
        </p>
      )}

      {reason && <p className="text-sm text-destructive">Reason: {reason}</p>}

      <FormError error={problem} />

      {cancellable && (
        <div className="flex justify-end border-t pt-3">
          <ConfirmModal
            title={`Cancel booking ${b.bookingNumber}?`}
            description={`${b.car.brand} ${b.car.model}, pick-up ${formatIn(b.pickupAt, b.timezone)}. This cannot be undone.`}
            cancelLabel="Keep booking"
            confirmLabel="Cancel booking"
            destructive
            onConfirm={cancel}
            trigger={
              <Button variant="outline" disabled={saving}>
                {saving ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <Ban aria-hidden />
                )}
                Cancel booking
              </Button>
            }
          />
        </div>
      )}
    </Card>
  );
}
