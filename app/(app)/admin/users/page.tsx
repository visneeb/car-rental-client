"use client";

import { useCallback, useEffect, useState } from "react";
import { FilterDropdown } from "@/components/shared/filter-chips";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { SearchInput } from "@/components/shared/search-input";
import { UserCard } from "@/components/users/user-card";
import { ROLE_LABELS } from "@/config/permissions";
import { USER_STATUS_LABELS } from "@/config/users";
import { useLazyList } from "@/hooks/use-lazy-list";
import { users, type AdminUser, type PublicUser, type Role } from "@/lib/api";

const PAGE_SIZE = 20;

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

interface Filters {
  q?: string;
  status?: PublicUser["status"];
  role?: Role;
}

export default function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);

  // Waits for a pause in typing, so each keystroke isn't a request.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const filters: Filters = {
    q: search.length >= 2 ? search : undefined, // the server needs 2+ characters
    status: statuses[0] as PublicUser["status"] | undefined,
    role: roles[0] as Role | undefined,
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      <div className="flex flex-wrap gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search name or email"
          className="min-w-56 flex-1"
        />
        <FilterDropdown
          title="Status"
          options={toOptions(USER_STATUS_LABELS)}
          value={statuses}
          onChange={setStatuses}
          single
        />
        <FilterDropdown
          title="Role"
          options={toOptions(ROLE_LABELS)}
          value={roles}
          onChange={setRoles}
          single
        />
      </div>
      {/* Remounts per filter, so a slow reply for the previous one is dropped. */}
      <UserList key={JSON.stringify(filters)} {...filters} />
    </div>
  );
}

function UserList({ q, status, role }: Filters) {
  const fetchPage = useCallback(
    (page: number) =>
      users.adminList({ q, status, role, page, pageSize: PAGE_SIZE }),
    [q, status, role],
  );
  const { items, setItems, hasMore, loading, error, loadMore, endRef } =
    useLazyList<AdminUser>(PAGE_SIZE, fetchPage);

  // A changed user leaves the list unless they still match the filters.
  const onChanged = (updated: AdminUser) =>
    setItems((current) =>
      current.flatMap((u) => {
        if (u.id !== updated.id) return [u];
        const matches =
          (!status || updated.status === status) &&
          (!role || updated.roles.includes(role));
        return matches ? [updated] : [];
      }),
    );

  return (
    <>
      {items.map((u) => (
        <UserCard
          key={u.id}
          user={u}
          onChanged={onChanged}
          onDeleted={(id) =>
            setItems((current) => current.filter((x) => x.id !== id))
          }
        />
      ))}
      <LazyListEnd
        count={items.length}
        hasMore={hasMore}
        loading={loading}
        error={error}
        loadMore={loadMore}
        endRef={endRef}
        empty="No users match."
      />
    </>
  );
}
