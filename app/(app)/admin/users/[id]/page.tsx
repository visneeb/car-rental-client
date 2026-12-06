"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormError } from "@/components/form/form-error";
import { FormHeader } from "@/components/form/form-layout";
import { UserActivity } from "@/components/users/user-activity";
import { ROUTES } from "@/config/routes";
import { errorMessage, users, type AdminUser } from "@/lib/api";
import { userName } from "@/lib/users";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  // Remounts per user, so one user's name or tab never carries over to another.
  return <UserDetail key={id} id={id} />;
}

function UserDetail({ id }: { id: string }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    users
      .adminGet(id)
      .then(setUser)
      .catch((e) => setProblem(errorMessage(e)));
  }, [id]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <Link href={ROUTES.admin.users} className="text-sm underline">
        Back to users
      </Link>
      <FormHeader title={user ? userName(user) : "User"} hint={user?.email} />
      <FormError error={problem} />
      <UserActivity userId={id} />
    </div>
  );
}
