"use client";

import { CalendarCheck } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export default function MyBookingsPage() {
  return (
    <ComingSoon
      title="My bookings"
      description="Your upcoming and past rentals will show up here."
      icon={CalendarCheck}
    />
  );
}
