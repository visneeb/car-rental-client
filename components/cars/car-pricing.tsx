import { Estimate } from "@/components/shared/currency";
import type { PublicCar } from "@/lib/api";

const money = (amount: number | string) =>
  Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

// Mirrors billablePeriod() in server pricing.service.ts.
const EXAMPLES = [
  { returned: "Next day at 10:00", charged: "1 day" },
  { returned: "Next day at 12:00", charged: "1 day + 2 hours" },
  { returned: "Next day at 15:00", charged: "2 days" },
];

/** The two rates side by side, then how time beyond full days is charged. */
export function CarPricing({ rate }: { rate: PublicCar["rate"] }) {
  const prices = [
    { label: "Per day", amount: rate.dailyRate },
    { label: "Per extra hour", amount: rate.hourlyRate },
  ];

  return (
    <section aria-labelledby="pricing" className="space-y-3">
      <h2 id="pricing" className="text-lg font-semibold">
        Pricing
      </h2>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {prices.map(({ label, amount }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {rate.currencyCode} {money(amount)}
              <Estimate amount={amount} currency={rate.currencyCode} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="space-y-3 rounded-xl bg-muted/50 p-4 text-sm">
        <h3 className="font-medium">How time is charged</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>Every full 24 hours is 1 day.</li>
          <li>Extra time is charged by the hour; a started hour counts.</li>
          <li>
            It becomes 1 more day if it is over 8 hours, or you return after
            14:00.
          </li>
        </ul>
        <table className="w-full">
          <caption className="pb-1 text-left text-muted-foreground">
            Examples for a 10:00 pick-up
          </caption>
          <thead>
            <tr className="border-b text-muted-foreground">
              <th scope="col" className="py-1 text-left font-normal">
                You return
              </th>
              <th scope="col" className="py-1 text-right font-normal">
                You pay for
              </th>
            </tr>
          </thead>
          <tbody>
            {EXAMPLES.map((e) => (
              <tr key={e.returned} className="border-b last:border-0">
                <td className="py-1.5">{e.returned}</td>
                <td className="py-1.5 text-right font-medium">{e.charged}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
