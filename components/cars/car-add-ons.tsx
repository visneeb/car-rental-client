"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OPTION_UNIT_LABELS } from "@/config/bookings";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import {
  addOns,
  errorMessage,
  type CarAddOns,
  type OptionPricingUnit,
} from "@/lib/api";

const UNIT_OPTIONS = Object.entries(OPTION_UNIT_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** The add-ons this car offers, and at what price. Each row saves on its own. */
export function CarAddOnSettings({ carId }: { carId: string }) {
  const [data, setData] = useState<CarAddOns>();
  const [error, setError] = useState<string | null>(null);
  // Picked from the Add menu but not saved yet.
  const [added, setAdded] = useState<string[]>([]);
  const isChosen = (a: CarAddOns["addOns"][number]) =>
    a.offer !== null || added.includes(a.id);
  const addable = (data?.addOns ?? [])
    .filter((a) => !isChosen(a))
    .map((a) => ({
      value: a.id,
      label: a.isActive ? a.name : `${a.name} (switched off)`,
    }));
  const unpick = (id: string) => setAdded((ids) => ids.filter((x) => x !== id));

  useEffect(() => {
    addOns.forCar(carId).then(setData, (e) => setError(errorMessage(e)));
  }, [carId]);

  return (
    <section
      aria-label="Add-ons"
      className="mx-auto w-full max-w-3xl space-y-3 px-4 pt-6 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Saved separately from the car details.{" "}
          <Link href={ROUTES.admin.addOns} className="underline">
            Manage the list of add-ons
          </Link>
        </p>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="outline" disabled={addable.length === 0}>
              <Plus /> Add add-on
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={4}
              collisionPadding={16}
              className="z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-52 overflow-y-auto rounded-md border bg-background p-1 shadow-md"
            >
              {addable.map((o) => (
                <DropdownMenu.Item
                  key={o.value}
                  onSelect={() => setAdded((ids) => [...ids, o.value])}
                  className="cursor-pointer rounded-sm px-3 py-2 text-sm outline-none data-highlighted:bg-muted"
                >
                  {o.label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <FormError error={error} />
      {data && !data.addOns.some(isChosen) && (
        <p className="text-muted-foreground">No add-ons on this car yet.</p>
      )}
      {!data
        ? !error && <Skeleton className="h-40 w-full rounded-xl" />
        : data.addOns.filter(isChosen).map((a) => (
            <AddOnRow
              key={a.id}
              carId={carId}
              addOn={a}
              currencyCode={data.currencyCode}
              onSaved={(saved) => {
                // From here the server's offer decides whether the row shows.
                unpick(a.id);
                setData(saved);
              }}
              onDiscard={() => unpick(a.id)}
            />
          ))}
    </section>
  );
}

function AddOnRow({
  carId,
  addOn: a,
  currencyCode,
  onSaved,
  onDiscard,
}: {
  carId: string;
  addOn: CarAddOns["addOns"][number];
  currencyCode: string;
  onSaved: (data: CarAddOns) => void;
  /** Drops a row that was picked but never saved. */
  onDiscard: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  async function withdraw() {
    setRemoving(true);
    setRemoveError(null);
    try {
      onSaved(await addOns.withdraw(carId, a.id));
      toast.success(`${a.name}: removed`);
    } catch (e) {
      setRemoveError(errorMessage(e));
      setRemoving(false);
    }
  }
  const removeButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={removing}
      aria-label={`Remove ${a.name}`}
      onClick={a.offer ? undefined : onDiscard}
    >
      <Trash2 aria-hidden /> Remove
    </Button>
  );
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    onSaved(
      await addOns.offer(carId, a.id, {
        price: v.price ?? "",
        pricingUnit: v.pricingUnit as OptionPricingUnit,
        // No field for a yes-or-no add-on: it is always one.
        maxQuantity: Number(v.maxQuantity ?? 1),
      }),
    );
    toast.success(`${a.name}: saved`);
  });

  return (
    <Card className="p-4">
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <h3 className="font-medium">{a.name}</h3>
          {!a.isActive && (
            <Badge variant="outline">
              Switched off: customers can’t see it
            </Badge>
          )}
          <div className="ml-auto">
            {a.offer ? (
              <ConfirmModal
                title={`Remove ${a.name}?`}
                description="This car will stop offering it."
                confirmLabel="Remove"
                destructive
                onConfirm={withdraw}
                trigger={removeButton}
              />
            ) : (
              removeButton
            )}
          </div>
        </div>
        <div
          className={`grid gap-3 ${a.inputType === "QUANTITY" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          <Field
            label={`Price (${currencyCode})`}
            name="price"
            inputMode="decimal"
            pattern="\d{1,10}(\.\d{1,2})?"
            title="An amount like 49.90"
            required
            defaultValue={a.offer?.price}
            error={fieldErrors.price}
          />
          <SelectField
            label="Charged"
            name="pricingUnit"
            options={UNIT_OPTIONS}
            required
            defaultValue={a.offer?.pricingUnit ?? "PER_DAY"}
            error={fieldErrors.pricingUnit}
          />
          {a.inputType === "QUANTITY" && (
            <Field
              label="Most per booking"
              name="maxQuantity"
              type="number"
              min={1}
              max={10}
              required
              defaultValue={a.offer?.maxQuantity ?? 1}
              error={fieldErrors.maxQuantity}
            />
          )}
        </div>
        <FormError error={error ?? removeError} />
        <div className="flex justify-end">
          <SubmitButton pending={pending}>Save</SubmitButton>
        </div>
      </form>
    </Card>
  );
}
