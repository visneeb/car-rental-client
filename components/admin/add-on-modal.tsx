"use client";

import { useState, type ReactElement } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { ADD_ON_INPUT_TYPE_LABELS } from "@/config/bookings";
import { useApiForm } from "@/hooks/use-api-form";
import { addOns, type AddOn, type AddOnInputType } from "@/lib/api";

const INPUT_TYPE_OPTIONS = Object.entries(ADD_ON_INPUT_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** Creates an add-on, or edits `addOn` when given. */
export function AddOnModal({
  addOn,
  trigger,
  onSaved,
}: {
  addOn?: AddOn;
  trigger: ReactElement;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Modal
      title={addOn ? `Edit ${addOn.name}` : "New add-on"}
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      className="max-w-md"
    >
      {/* Unmounted on close, so the next opening starts from the saved values. */}
      <AddOnForm
        addOn={addOn}
        onSaved={() => {
          setOpen(false);
          onSaved();
        }}
      />
    </Modal>
  );
}

function AddOnForm({ addOn, onSaved }: { addOn?: AddOn; onSaved: () => void }) {
  const [active, setActive] = useState(addOn?.isActive ?? true);
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    const fields = {
      name: v.name ?? "",
      description: v.description ?? null,
      inputType: v.inputType as AddOnInputType,
    };
    if (addOn) await addOns.update(addOn.id, { ...fields, isActive: active });
    else await addOns.create({ ...fields, code: v.code ?? "" });
    toast.success(`${fields.name}: saved`);
    onSaved();
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormError error={error} />
      {!addOn && (
        <Field
          label="Code"
          name="code"
          hint="Cannot be changed later, e.g. ROOF_BOX"
          required
          pattern="[A-Za-z0-9_]{2,50}"
          title="2-50 letters, numbers or _"
          error={fieldErrors.code}
        />
      )}
      <Field
        label="Name"
        name="name"
        required
        maxLength={100}
        defaultValue={addOn?.name}
        error={fieldErrors.name}
      />
      <Field
        label="Description"
        name="description"
        hint="Customers see this on the booking form"
        multiline
        minRows={3}
        maxLength={1000}
        defaultValue={addOn?.description ?? ""}
        error={fieldErrors.description}
      />
      <SelectField
        label="Customer chooses"
        name="inputType"
        options={INPUT_TYPE_OPTIONS}
        required
        defaultValue={addOn?.inputType ?? "QUANTITY"}
        error={fieldErrors.inputType}
      />
      <p className="-mt-2 text-xs text-muted-foreground">
        Yes or no allows one per booking, e.g. insurance. A quantity lets each
        car set how many, e.g. child seats.
      </p>
      {addOn && (
        <div className="flex items-center gap-3">
          <Checkbox
            id="add-on-active"
            checked={active}
            onCheckedChange={(c) => setActive(c === true)}
          />
          <Label htmlFor="add-on-active">
            Available (switching off hides it on every car)
          </Label>
        </div>
      )}
      <SubmitButton pending={pending}>Save</SubmitButton>
    </form>
  );
}
