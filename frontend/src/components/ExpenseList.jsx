import { useState } from "react";
import { formatMoney } from "../utils/money";
import { EmptyState } from "./states";
import { Button } from "./ui";

const titleCase = (text) => text.charAt(0) + text.slice(1).toLowerCase();

export default function ExpenseList({
  expenses,
  currentUserId,
  onEdit,
  onDelete,
}) {
  const [confirmId, setConfirmId] = useState(null);

  if (expenses.length === 0) {
    return (
      <EmptyState
        title="No expenses yet"
        message="Add the first one and balances appear here."
      />
    );
  }

  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {expenses.map((expense) => {
        const date = new Date(expense.date);
        const myShare =
          expense.splits.find((s) => s.userId === currentUserId)?.sharePaise ||
          0;
        const payer =
          expense.paidById === currentUserId ? "You" : expense.paidBy.name;

        return (
          <li
            key={expense.id}
            className="flex flex-wrap items-center gap-3 p-4"
          >
            <time
              dateTime={expense.date}
              className="w-11 text-center leading-tight"
            >
              <span className="block font-display text-xl font-extrabold">
                {date.getDate()}
              </span>
              <span className="text-xs text-muted">
                {date.toLocaleString("en-IN", { month: "short" })}
              </span>
            </time>

            <div className="min-w-40 flex-1">
              <p className="font-semibold">{expense.description}</p>
              <p className="text-sm text-muted">
                {payer} paid, {titleCase(expense.category)}
              </p>
            </div>

            <div className="text-right">
              <p className="font-display text-lg font-extrabold">
                {formatMoney(expense.amountPaise)}
              </p>
              <p className="text-xs text-muted">
                Your share {formatMoney(myShare)}
              </p>
            </div>

            <div className="flex w-full justify-end gap-1 sm:w-auto">
              {confirmId === expense.id ? (
                <>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setConfirmId(null);
                      onDelete(expense);
                    }}
                  >
                    Confirm delete
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(expense)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmId(expense.id)}
                  >
                    Delete
                  </Button>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
