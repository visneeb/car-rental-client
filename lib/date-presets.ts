// Date ranges as "YYYY-MM-DD", both ends included, in the viewer's time zone.
const day = (year: number, month: number, date: number) => {
  const d = new Date(year, month, date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export function datePresets(today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth();
  // Day 0 of a month is the last day of the month before it.
  return [
    {
      value: "this-month",
      label: "This month",
      from: day(y, m, 1),
      to: day(y, m + 1, 0),
    },
    {
      value: "last-month",
      label: "Last month",
      from: day(y, m - 1, 1),
      to: day(y, m, 0),
    },
    {
      value: "this-year",
      label: "This year",
      from: day(y, 0, 1),
      to: day(y, 11, 31),
    },
  ];
}
