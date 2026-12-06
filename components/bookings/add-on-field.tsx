import { SelectField } from "@/components/form/select-field";
import { Estimate } from "@/components/shared/currency";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { OPTION_UNIT_LABELS } from "@/config/bookings";
import type { PublicCarDetail } from "@/lib/api";
import { cn } from "@/lib/utils";

/** One add-on: yes or no first, then how many when more than one can be had. */
export function AddOnField({
  option: o,
  quantity,
  onChange,
}: {
  option: PublicCarDetail["options"][number];
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  const id = `option-${o.carOptionId}`;
  const wanted = quantity > 0;

  return (
    <div
      className={cn(
        "space-y-3 rounded-lg border p-3",
        wanted && "border-primary bg-accent/40",
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={wanted}
          onCheckedChange={(checked) => onChange(checked === true ? 1 : 0)}
          className="mt-0.5"
        />
        <Label htmlFor={id} className="grid flex-1 cursor-pointer gap-1">
          <span className="flex flex-wrap justify-between gap-x-3">
            <span>{o.name}</span>
            <span className="text-right tabular-nums">
              {o.currencyCode} {o.price} {OPTION_UNIT_LABELS[o.pricingUnit]}
              <Estimate amount={o.price} currency={o.currencyCode} />
            </span>
          </span>
          {o.description && (
            <span className="font-normal text-muted-foreground">
              {o.description}
            </span>
          )}
        </Label>
      </div>
      {wanted && o.maxQuantity > 1 && (
        <div className="pl-7">
          {/* Only the allowed numbers are offered, so there is nothing to mistype. */}
          <SelectField
            label={`${o.name}: how many?`}
            // Read from state, not from the form data.
            name={id}
            options={Array.from({ length: o.maxQuantity }, (_, n) => ({
              value: String(n + 1),
              label: String(n + 1),
            }))}
            value={String(quantity)}
            onChange={(e) => onChange(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
