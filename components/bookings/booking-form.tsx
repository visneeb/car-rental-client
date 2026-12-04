"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountFields } from "@/components/auth/account-fields";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { FormSection } from "@/components/form/form-layout";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import {
  auth,
  bookings,
  cars,
  errorMessage,
  fieldErrors as toFieldErrors,
  type CustomerBooking,
  type PublicCarDetail,
  type Quote,
  type RentalInput,
} from "@/lib/api";
import { formatIn, zonedToIso } from "@/lib/date-time";
import { useSession } from "@/providers/session-context";

/** Books this car: at once when signed in, otherwise together with a new account. */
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
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [done, setDone] = useState<CustomerBooking | null>(null);
  const { timezone } = car.location;

  const rental: RentalInput | null =
    pickup && back
      ? {
          pickupAt: zonedToIso(pickup, timezone),
          returnAt: zonedToIso(back, timezone),
          options: Object.entries(quantities)
            .map(([carOptionId, q]) => ({ carOptionId, quantity: Number(q) }))
            .filter((o) => o.quantity > 0),
        }
      : null;
  const { quote, problem } = useQuote(car.id, rental);

  // A guest's fields are nested, matching the register-and-book body and its error paths.
  const bookingField = user ? "" : "booking.";

  const form = useApiForm(async (v) => {
    if (!rental) return;
    const text = (name: string) => v[bookingField + name];
    const booking = {
      carId: car.id,
      ...rental,
      driverLicenseNumber: text("driverLicenseNumber"),
      driverLicenseCountry: text("driverLicenseCountry"),
      customerNote: text("customerNote"),
    };
    if (user) {
      setDone(await bookings.create(booking));
      return;
    }
    const created = await auth.registerAndBook({
      account: {
        email: v["account.email"] ?? "",
        password: v["account.password"] ?? "",
        firstName: v["account.firstName"] ?? "",
        lastName: v["account.lastName"] ?? "",
        phone: v["account.phone"],
      },
      booking,
    });
    setDone(created.booking);
    setUser(created.user);
  });
  const f = (name: string) => ({
    name: bookingField + name,
    error: form.fieldErrors[bookingField + name],
  });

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
        <FormSection
          title="Book this car"
          hint={`Times are local to the branch (${timezone}).`}
          className="sm:grid-cols-2"
        >
          <Field
            label="Pick-up"
            {...f("pickupAt")}
            type="datetime-local"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            required
          />
          <Field
            label="Return"
            {...f("returnAt")}
            type="datetime-local"
            value={back}
            min={pickup}
            onChange={(e) => setBack(e.target.value)}
            required
          />
          {options.map((o) => (
            <SelectField
              key={o.carOptionId}
              label={o.name}
              // Read from state, not from the form data.
              name={`option-${o.carOptionId}`}
              options={Array.from({ length: o.maxQuantity + 1 }, (_, n) => ({
                value: String(n),
                label: n === 0 ? "None" : String(n),
              }))}
              value={quantities[o.carOptionId] ?? "0"}
              onChange={(e) =>
                setQuantities((q) => ({
                  ...q,
                  [o.carOptionId]: e.target.value,
                }))
              }
            />
          ))}
          <Field
            label="Driving licence number (optional)"
            {...f("driverLicenseNumber")}
            minLength={3}
            maxLength={50}
          />
          <Field
            label="Licence country (optional)"
            {...f("driverLicenseCountry")}
            placeholder="2 letters, e.g. SG"
            pattern="[A-Za-z]{2}"
            maxLength={2}
          />
          <div className="sm:col-span-2">
            <Field
              label="Note (optional)"
              {...f("customerNote")}
              multiline
              minRows={2}
              maxLength={1000}
            />
          </div>
        </FormSection>

        {!user && (
          <FormSection
            title="Your new account"
            hint={
              <>
                Created together with this booking. Already have one?{" "}
                <Link
                  href={`${ROUTES.login}?next=${encodeURIComponent(ROUTES.car(car.id))}`}
                  className="text-primary underline"
                >
                  Sign in first
                </Link>
              </>
            }
          >
            <AccountFields prefix="account." errors={form.fieldErrors} />
          </FormSection>
        )}

        <div aria-live="polite" className="text-sm">
          {problem && <p className="text-destructive">{problem}</p>}
          {quote && (
            <>
              <p className="text-lg font-semibold">
                Total {quote.currencyCode} {quote.totalAmount}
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
        <SubmitButton pending={form.pending}>
          {user ? "Book now" : "Create account and book"}
        </SubmitButton>
      </form>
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
