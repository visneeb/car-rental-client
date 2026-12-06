"use client";

import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AddOnModal } from "@/components/admin/add-on-modal";
import { FormError } from "@/components/form/form-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ADD_ON_INPUT_TYPE_LABELS } from "@/config/bookings";
import { addOns, errorMessage, type AddOn } from "@/lib/api";

export default function AdminAddOnsPage() {
  const [items, setItems] = useState<AddOn[]>();
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      addOns.list().then(
        (list) => {
          setItems(list);
          setError(null);
        },
        (e) => setError(errorMessage(e)),
      ),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Add-ons</h1>
          <p className="text-sm text-muted-foreground">
            Prices are set per car, on each car&apos;s edit page.
          </p>
        </div>
        <AddOnModal
          onSaved={load}
          trigger={
            <Button>
              <Plus aria-hidden /> New add-on
            </Button>
          }
        />
      </div>

      <FormError error={error} />
      {!items ? (
        !error && <Skeleton className="h-64 w-full rounded-xl" />
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">No add-ons yet.</p>
      ) : (
        items.map((a) => (
          <Card
            key={a.id}
            className="flex-row flex-wrap items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0 space-y-1 wrap-break-word">
              <h2 className="flex flex-wrap items-center gap-2 font-semibold">
                {a.name}
                {!a.isActive && <Badge variant="outline">Switched off</Badge>}
              </h2>
              <p className="text-sm text-muted-foreground">
                {[a.code, ADD_ON_INPUT_TYPE_LABELS[a.inputType], a.description]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <AddOnModal
              addOn={a}
              onSaved={load}
              trigger={
                <Button variant="outline" aria-label={`Edit ${a.name}`}>
                  Edit
                </Button>
              }
            />
          </Card>
        ))
      )}
    </div>
  );
}
