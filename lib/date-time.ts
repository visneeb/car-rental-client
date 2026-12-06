// "2026-12-05T10:00" as wall-clock time in `timeZone`, to an ISO instant.
// Same method as zonedTimeToUtc in server/src/utils/date-time.ts.
export function zonedToIso(local: string, timeZone: string) {
  const guess = new Date(`${local}Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(guess);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)!.value);
  const wall = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return new Date(2 * guess.getTime() - wall).toISOString();
}

/** An instant as the "2026-12-05T10:00" a datetime-local input uses, in `timeZone`. */
export function toLocalInput(instant: number, timeZone: string) {
  // The Swedish locale writes dates as "2026-12-05 10:00".
  return new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  })
    .format(instant)
    .replace(" ", "T");
}

/** An instant shown in `timeZone`, e.g. "Sat, 5 Dec 2026, 10:00". */
export const formatIn = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
