import { BookingSummaryReport } from "@/components/admin/booking-summary-report";

export default function AdminReportsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
      <BookingSummaryReport />
    </div>
  );
}
