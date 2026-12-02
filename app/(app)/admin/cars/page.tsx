"use client";

import { CarFront } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export default function AdminCarsPage() {
  return (
    <ComingSoon
      title="Cars"
      description="Add, edit and retire fleet vehicles from here once the cars API is ready."
      icon={CarFront}
    />
  );
}
