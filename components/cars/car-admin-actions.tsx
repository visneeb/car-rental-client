"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/config/routes";
import { useCarOptions } from "@/hooks/use-car-options";
import { cars, errorMessage, type CarStatus } from "@/lib/api";

/** Change a car's status or delete it. Saves straight away, separate from the edit form. */
export function CarAdminActions({
  id,
  status: initial,
}: {
  id: string;
  status: CarStatus;
}) {
  const router = useRouter();
  const { statuses } = useCarOptions();
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState(initial);
  const [busy, setBusy] = useState<"status" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: "status" | "delete", action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 border-t px-4 py-6">
      <FormError error={error} />

      <div className="grid gap-2 sm:max-w-sm">
        <Label htmlFor="car-status">Status</Label>
        <div className="flex gap-2">
          <select
            id="car-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as CarStatus)}
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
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
            disabled={status === saved || busy !== null}
            onClick={() =>
              run("status", async () => {
                await cars.setStatus(id, status);
                setSaved(status);
              })
            }
          >
            {busy === "status" && (
              <Loader2 className="animate-spin" aria-hidden />
            )}
            Update
          </Button>
        </div>
      </div>

      <Button
        type="button"
        variant="destructive"
        disabled={busy !== null}
        onClick={() => {
          if (
            !window.confirm(
              "Delete this car? It will be hidden from the car lists.",
            )
          )
            return;
          run("delete", async () => {
            await cars.remove(id);
            router.push(ROUTES.admin.cars);
          });
        }}
      >
        {busy === "delete" ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <Trash2 aria-hidden />
        )}
        Delete car
      </Button>
    </section>
  );
}
