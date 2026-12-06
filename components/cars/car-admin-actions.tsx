"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormError } from "@/components/form/form-error";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROUTES } from "@/config/routes";
import { useCarOptions } from "@/hooks/use-car-options";
import { cars, errorMessage, type CarStatus } from "@/lib/api";

/** Busy flag and error message around one server call. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}

/** Change a car's status. Saves straight away, separate from the edit form. */
export function CarStatusSetting({
  id,
  status: initial,
}: {
  id: string;
  status: CarStatus;
}) {
  const { statuses } = useCarOptions();
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState(initial);
  const { busy, error, run } = useAction();

  return (
    <section className="space-y-2">
      <div className="flex items-center gap-2">
        <Label htmlFor="car-status">Status</Label>
        <select
          id="car-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as CarStatus)}
          className="h-9 w-40 rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value} className="bg-background">
              {s.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          variant="outline"
          disabled={status === saved || busy}
          onClick={() =>
            run(async () => {
              await cars.setStatus(id, status);
              setSaved(status);
            })
          }
        >
          {busy && <Loader2 className="animate-spin" aria-hidden />}
          Update
        </Button>
      </div>
      <FormError error={error} />
    </section>
  );
}

/** Soft-deletes a car after a confirmation, then returns to the list. */
export function CarDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();

  return (
    <section className="space-y-2">
      <Tooltip>
        <ConfirmModal
          title="Delete this car?"
          description="It will be hidden from the car lists."
          confirmLabel="Delete"
          destructive
          onConfirm={() =>
            run(async () => {
              await cars.remove(id);
              router.push(ROUTES.admin.cars);
            })
          }
          trigger={
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                aria-label="Delete car"
                disabled={busy}
              >
                {busy ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <Trash2 aria-hidden />
                )}
              </Button>
            </TooltipTrigger>
          }
        />
        <TooltipContent>Delete car</TooltipContent>
      </Tooltip>
      <FormError error={error} />
    </section>
  );
}
