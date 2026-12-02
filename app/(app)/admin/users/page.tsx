"use client";

import { Users } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export default function AdminUsersPage() {
  return (
    <ComingSoon
      title="Users"
      description="Manage customer and staff accounts from here once the users admin API is ready."
      icon={Users}
    />
  );
}
