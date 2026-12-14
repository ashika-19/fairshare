import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { dashboardApi } from "../api/services";
import { CategoryPie, MonthlyBar } from "../components/Charts";
import { ErrorState, Skeleton } from "../components/states";
import { Card, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/money";

function PaymentList({ title, items, give, empty }) {
  const total = items.reduce((sum, p) => sum + p.amountPaise, 0);
  const tone = give ? "text-neg" : "text-pos";

  return (
    <Card>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className={`font-display text-4xl font-extrabold ${tone}`}>
        {formatMoney(total)}
      </p>
      {items.length === 0 ? (
        <p className="mt-3 text-muted">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {items.map((p) => (
            <li
              key={`${p.groupId}-${p.name}`}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div>
                <p>
                  {give ? "You have to give" : "You will get"}{" "}
                  <strong className={tone}>{formatMoney(p.amountPaise)}</strong>{" "}
                  {give ? "to" : "from"} <strong>{p.name}</strong>
                </p>
                <p className="text-xs text-muted">Group: {p.groupName}</p>
              </div>
              <Link
                to={`/groups/${p.groupId}`}
                state={{ tab: "Balances" }}
                className="shrink-0 rounded-full bg-brand px-4 py-2 text-sm font-bold text-on-brand"
              >
                {give ? "Pay" : "View"}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    dashboardApi
      .get()
      .then(setSummary)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!summary) return <Skeleton rows={4} />;

  return (
    <>
      <PageHeader
        title={`Hi ${user.name.split(" ")[0]}`}
        subtitle="Who to pay, and who has to pay you."
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <PaymentList
          title="You have to give"
          give
          items={summary.payments.filter((p) => p.give)}
          empty="You don’t have to give anyone."
        />
        <PaymentList
          title="You will get"
          items={summary.payments.filter((p) => !p.give)}
          empty="Nobody has to give you money."
        />
      </div>

      {summary.byCategory.length > 0 && (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <Card>
            <h2 className="mb-2 text-lg font-extrabold">Last 6 months</h2>
            <MonthlyBar data={summary.monthly} />
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-extrabold">By category</h2>
            <CategoryPie data={summary.byCategory} />
          </Card>
        </div>
      )}
    </>
  );
}
