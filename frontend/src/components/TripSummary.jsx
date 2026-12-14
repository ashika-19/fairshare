import { formatMoney } from "../utils/money";

export default function TripSummary({ balances, expenses }) {
  const total = expenses.reduce((sum, e) => sum + e.amountPaise, 0);

  const shareOf = (userId) =>
    expenses
      .flatMap((e) => e.splits)
      .filter((s) => s.userId === userId)
      .reduce((sum, s) => sum + s.sharePaise, 0);

  return (
    <div className="mb-5">
      <p className="mb-2 text-sm text-muted">
        Total trip expenses:{" "}
        <strong className="text-lg text-brand">{formatMoney(total)}</strong>
      </p>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {balances.map((m) => (
          <div
            key={m.userId}
            className="rounded-xl border border-line bg-surface px-3 py-2"
          >
            <p className="truncate text-sm text-muted">{m.name}</p>
            <p className="font-bold">
              {formatMoney(shareOf(m.userId) + m.balancePaise)}
            </p>
            <p
              className={`text-xs ${
                m.balancePaise > 0
                  ? "text-pos"
                  : m.balancePaise < 0
                    ? "text-neg"
                    : "text-muted"
              }`}
            >
              {m.balancePaise === 0
                ? "Settled"
                : `${m.balancePaise > 0 ? "Gets" : "Gives"} ${formatMoney(Math.abs(m.balancePaise))}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
