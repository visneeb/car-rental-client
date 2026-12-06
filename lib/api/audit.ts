import { http } from "./client";
import type { Page } from "@/lib/paging";
import type { AuditLog } from "./types";

export const auditLogs = {
  /** One page, newest first; needs reports.view. */
  list: async (params: {
    entityType?: string;
    entityId?: string;
    actorId?: string;
    page: number;
    pageSize: number;
  }) => (await http.get<Page<AuditLog>>("/admin/audit-logs", { params })).data,
};
