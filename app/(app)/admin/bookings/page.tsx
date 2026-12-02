"use client";

import { CalendarCheck } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export default function AdminBookingsPage() {
  return (
    <ComingSoon
      title="Bookings"
      description="Review and manage every reservation from here once the bookings API is ready."
      icon={CalendarCheck}
    />
  );
}
