"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SignInModal } from "@/components/auth/sign-in-modal";
import { AddOnField } from "@/components/bookings/add-on-field";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { FormSection } from "@/components/form/form-layout";
import { Estimate } from "@/components/shared/currency";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiForm } from "@/hooks/use-api-form";
import {
  auth,
  bookings,
  cars,
  errorMessage,
  fieldErrors as toFieldErrors,
  type CreateBookingInput,
  type CustomerBooking,
  type PublicCarDetail,
  type Quote,
  type RentalInput,
} from "@/lib/api";
import { formatIn, toLocalInput, zonedToIso } from "@/lib/date-time";
import { useSession } from "@/providers/session-context";

// Mirrors server booking.validation.ts.
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RENTAL_DAYS = 30;
const MAX_ADVANCE_DAYS = 365;

/** Books this car; a guest signs in or creates an account in a modal. */
export function BookingForm({
  car,
  options,
}: {
  car: PublicCarDetail;
  options: PublicCarDetail["options"];
}) {
  const { user, setUser, error: sessionError, retry } = useSession();
  const [pickup, setPickup] = useState("");
  const [back, setBack] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [done, setDone] = useState<CustomerBooking | null>(null);
  // What a guest asked to book, held while the modal is open.
  const [guestBooking, setGuestBooking] = useState<CreateBookingInput | null>(
    null,
  );
  const { timezone } = car.location;
  // The limits are counted from when the page opened; the server enforces them at booking time.
  const [openedAt] = useState(() => Date.now());
  const earliest = toLocalInput(openedAt + 60_000, timezone); // the next full minute
  const latest = toLocalInput(openedAt + MAX_ADVANCE_DAYS * DAY_MS, timezone);
  const latestReturn = pickup
    ? toLocalInput(
        Date.parse(zonedToIso(pickup, timezone)) + MAX_RENTAL_DAYS * DAY_MS,
        timezone,
      )
    : undefined;

  const rental: RentalInput | null =
    pickup && back
      ? {
          pickupAt: zonedToIso(pickup, timezone),
          returnAt: zonedToIso(back, timezone),
          options: Object.entries(quantities)
            .map(([carOptionId, quantity]) => ({ carOptionId, quantity }))
            .filter((o) => o.quantity > 0),
        }
      : null;
  const { quote, problem } = useQuote(car.id, rental);

  const form = useApiForm(async (v) => {
    if (!rental) return;
    const booking = {
      carId: car.id,
      ...rental,
      customerNote: v.customerNote,
    };
    if (!user) {
      setGuestBooking(booking);
      return;
    }
    setDone(await bookings.create(booking));
  });
  const f = (name: string) => ({ name, error: form.fieldErrors[name] });

  if (done)
    return (
      <Card role="status" className="gap-2 p-4">
        <h2 className="text-lg font-semibold">
          Booking {done.bookingNumber} received
        </h2>
        <p>
          {formatIn(done.pickupAt, done.timezone)} to{" "}
          {formatIn(done.returnAt, done.timezone)}
        </p>
        <p className="font-semibold">
          Total {done.currencyCode} {done.totalAmount}
        </p>
        <p className="text-sm text-muted-foreground">
          It is waiting for approval. Keep the booking number.
        </p>
      </Card>
    );

  if (user === undefined)
    return sessionError ? (
      <div className="space-y-3">
        <FormError error={sessionError} />
        <Button variant="outline" onClick={retry}>
          Retry
        </Button>
      </div>
    ) : (
      <Skeleton className="h-64 w-full rounded-xl" />
    );

  return (
    <Card className="p-4">
      <form onSubmit={form.onSubmit} className="flex flex-col gap-6">
        <h2 className="text-lg font-semibold">Book this car</h2>

        <FormSection
          title="Trip"
          hint={`Times are local to the branch (${timezone}). Up to ${MAX_RENTAL_DAYS} days, booked at most ${MAX_ADVANCE_DAYS} days ahead.`}
          className="sm:grid-cols-2"
        >
          <Field
            label="Pick-up"
            {...f("pickupAt")}
            type="datetime-local"
            value={pickup}
            min={earliest}
            max={latest}
            onChange={(e) => setPickup(e.target.value)}
            required
          />
          <Field
            label="Return"
            {...f("returnAt")}
            type="datetime-local"
            value={back}
            // Never before the pick-up, nor in the past while that is still empty.
            min={pickup > earliest ? pickup : earliest}
            max={latestReturn}
            onChange={(e) => setBack(e.target.value)}
            required
          />
        </FormSection>

        {car.bookedPeriods.length > 0 && (
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Already booked</p>
            <ul>
              {car.bookedPeriods.map((p) => (
                <li key={p.pickupAt}>
                  {formatIn(p.pickupAt, timezone)} to{" "}
                  {formatIn(p.returnAt, timezone)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {options.length > 0 && (
          <FormSection title="Add-ons" className="gap-2">
            {options.map((o) => (
              <AddOnField
                key={o.carOptionId}
                option={o}
                quantity={quantities[o.carOptionId] ?? 0}
                onChange={(quantity) =>
                  setQuantities((q) => ({ ...q, [o.carOptionId]: quantity }))
                }
              />
            ))}
          </FormSection>
        )}

        <Field
          label="Note (optional)"
          {...f("customerNote")}
          multiline
          minRows={2}
          maxLength={1000}
        />

        <div aria-live="polite" className="text-sm">
          {problem && <p className="text-destructive">{problem}</p>}
          {quote && (
            <>
              <p className="text-lg font-semibold">
                Total {quote.currencyCode} {quote.totalAmount}
                <Estimate
                  amount={quote.totalAmount}
                  currency={quote.currencyCode}
                />
              </p>
              <p className="text-muted-foreground">
                Rental ({quote.billedDays} days, {quote.billedHours} hours):{" "}
                {quote.rentalAmount}
                {quote.options.map(
                  (o) => ` · ${o.name} × ${o.quantity}: ${o.totalPrice}`,
                )}
              </p>
              {!quote.available && (
                <p className="text-destructive">
                  This car is already booked for these times.
                </p>
              )}
            </>
          )}
        </div>

        <FormError error={form.error} />
        <SubmitButton
          pending={form.pending}
          disabled={quote?.available === false}
        >
          Book now
        </SubmitButton>
      </form>
      {/* Outside the booking form: React bubbles a submit up through the modal's portal. */}
      <SignInModal
        open={guestBooking !== null}
        onOpenChange={(open) => {
          if (!open) setGuestBooking(null);
        }}
        summary={
          quote && (
            <p className="font-semibold">
              Total {quote.currencyCode} {quote.totalAmount}
            </p>
          )
        }
        onRegister={async (account) => {
          if (!guestBooking) return;
          const created = await auth.registerAndBook(account, guestBooking);
          setUser(created.user);
          setDone(created.booking);
        }}
        onSignedIn={(signedIn) => {
          setUser(signedIn);
          setGuestBooking(null);
          // Not booked automatically: the customer confirms with the price in front of them.
          toast.success("Signed in. Press Book now to confirm.");
        }}
      />
    </Card>
  );
}

// The price for what is filled in, shortly after it stops changing.
function useQuote(
  carId: string,
  rental: RentalInput | null,
): { quote?: Quote; problem?: string } {
  const wanted = rental ? JSON.stringify(rental) : "";
  const [result, setResult] = useState<{
    for: string;
    quote?: Quote;
    problem?: string;
  }>({ for: "" });

  useEffect(() => {
    if (!wanted) return;
    let stale = false;
    const timer = setTimeout(() => {
      cars
        .quote(carId, JSON.parse(wanted) as RentalInput)
        .then((quote) => {
          if (!stale) setResult({ for: wanted, quote });
        })
        .catch((e) => {
          const problem = Object.values(toFieldErrors(e))[0] ?? errorMessage(e);
          if (!stale) setResult({ for: wanted, problem });
        });
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [carId, wanted]);

  // An answer for earlier input is never shown.
  return result.for === wanted ? result : {};
}
