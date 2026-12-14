import { formatMoney } from "../utils/money";
import { Button, Card } from "./ui";

export default function BalancePanel({
  balances,
  payments,
  currentUserId,
  onSettle,
}) {
  const nameOf = (userId) =>
    balances.find((b) => b.userId === userId)?.name || "Someone";

  return (
    <Card>
      <h2 className="mb-2 text-lg font-extrabold">Who has to give whom</h2>
      {payments.length === 0 && (
        <p className="text-muted">
          Everyone is settled. Nothing to give or get.
        </p>
      )}
      <ul className="divide-y divide-line">
        {payments.map((p) => {
          const give = p.fromUserId === currentUserId;
          const get = p.toUserId === currentUserId;
          const amount = (
            <strong className={give ? "text-neg" : get ? "text-pos" : ""}>
              {formatMoney(p.amountPaise)}
            </strong>
          );

          return (
            <li
              key={`${p.fromUserId}-${p.toUserId}`}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <p className="text-lg">
                {give && (
                  <>
                    You have to give {amount} to{" "}
                    <strong>{nameOf(p.toUserId)}</strong>
                  </>
                )}
                {get && (
                  <>
                    You will get {amount} from{" "}
                    <strong>{nameOf(p.fromUserId)}</strong>
                  </>
                )}
                {!give && !get && (
                  <span className="text-muted">
                    {nameOf(p.fromUserId)} has to give {amount} to{" "}
                    {nameOf(p.toUserId)}
                  </span>
                )}
              </p>
              {(give || get) && (
                <Button
                  variant={give ? "primary" : "secondary"}
                  onClick={() => onSettle(p)}
                >
                  {give ? `Pay ${nameOf(p.toUserId)}` : "Mark as received"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
