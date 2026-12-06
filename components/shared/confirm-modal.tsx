"use client";

import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose } from "@/components/ui/modal";

/** Asks before running `onConfirm`; the caller shows progress and errors. */
export function ConfirmModal({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive,
  onConfirm,
}: {
  trigger: ReactElement;
  title: string;
  description?: string;
  confirmLabel: string;
  /** The way out; reword it when the action is itself a cancellation. */
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={title}
      description={description}
      trigger={trigger}
      className="max-w-md wrap-break-word"
      footer={
        <>
          {/* First in the footer, so it gets focus and a stray Enter changes nothing. */}
          <ModalClose asChild>
            <Button type="button" variant="outline">
              {cancelLabel}
            </Button>
          </ModalClose>
          <ModalClose asChild>
            <Button
              type="button"
              variant={destructive ? "destructive" : "default"}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </ModalClose>
        </>
      }
    />
  );
}
