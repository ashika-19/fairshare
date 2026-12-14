import { useState } from "react";
import toast from "react-hot-toast";
import client, { getErrorMessage } from "../api/client";
import { formatMoney, toPaise } from "../utils/money";
import { Button, Card } from "./ui";

export default function BudgetBar({ groupId, budgetPaise, expenses, onSaved }) {
  const [value, setValue] = useState("");
  const spent = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const percent = budgetPaise ? Math.round((spent / budgetPaise) * 100) : 0;

  const save = async (e) => {
    e.preventDefault();
    if (toPaise(value) <= 0) return toast.error("Enter a budget amount");
    try {
      await client.patch(`/groups/${groupId}/budget`, {
        budgetPaise: toPaise(value),
      });
      setValue("");
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Card className="mb-4 !p-4">
      {budgetPaise ? (
        <>
          <p className="text-sm">
            Budget: {formatMoney(spent)} of {formatMoney(budgetPaise)} (
            {percent}%)
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
            <div
              className={`h-full ${percent > 100 ? "bg-neg" : "bg-brand"}`}
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          </div>
          {percent >= 80 && (
            <p className="mt-2 text-sm font-semibold text-neg">
              {spent > budgetPaise
                ? `Over budget by ${formatMoney(spent - budgetPaise)}`
                : "Close to the budget limit"}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">No budget set</p>
      )}
      <form onSubmit={save} className="mt-3 flex gap-2">
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Budget (₹)"
          className="w-40 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm"
        />
        <Button type="submit" size="sm" variant="secondary">
          Set budget
        </Button>
      </form>
    </Card>
  );
}
