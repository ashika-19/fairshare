import { useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { expenseApi } from "../api/services";
import { formatMoney, toPaise, toRupees } from "../utils/money";
import { Button, Input, Select } from "./ui";

const CATEGORIES = [
  "FOOD",
  "TRAVEL",
  "STAY",
  "RENT",
  "UTILITIES",
  "SHOPPING",
  "ENTERTAINMENT",
  "OTHER",
];
const SPLITS = {
  EQUAL: "Equally",
  EXACT: "Exact",
  PERCENTAGE: "Percent",
  SHARES: "Shares",
};
const titleCase = (text) => text.charAt(0) + text.slice(1).toLowerCase();
const today = () => new Date().toLocaleDateString("en-CA");

// Preview only. The server calculates the real shares the same way.
const distribute = (total, weights) => {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return weights.map(() => 0);
  const parts = weights.map((w, i) => ({
    i,
    share: Math.floor((total * w) / sum),
    rest: (total * w) % sum,
  }));
  let left = total - parts.reduce((a, p) => a + p.share, 0);
  [...parts]
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .forEach((p) => {
      if (left > 0) {
        parts[p.i].share += 1;
        left -= 1;
      }
    });
  return parts.map((p) => p.share);
};

const initialState = (expense, members, currentUserId) => {
  if (!expense) {
    return {
      description: "",
      amount: "",
      category: "FOOD",
      splitType: "EQUAL",
      paidById: currentUserId,
      date: today(),
      selected: members.map((m) => m.id),
      values: {},
    };
  }
  const values = {};
  expense.splits.forEach((s) => {
    if (s.inputValue === null) return;
    const scaled =
      expense.splitType === "SHARES" ? s.inputValue : s.inputValue / 100;
    values[s.userId] = String(scaled);
  });
  return {
    description: expense.description,
    amount: toRupees(expense.amountPaise),
    category: expense.category,
    splitType: expense.splitType,
    paidById: expense.paidById,
    date: new Date(expense.date).toLocaleDateString("en-CA"),
    selected: expense.splits.map((s) => s.userId),
    values,
  };
};

export default function ExpenseForm({
  groupId,
  members,
  currentUserId,
  expense,
  onDone,
}) {
  const [form, setForm] = useState(() =>
    initialState(expense, members, currentUserId),
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const { splitType, selected, values } = form;
  const amountPaise = toPaise(form.amount);

  const rawValue = (userId) =>
    values[userId] ?? (splitType === "SHARES" ? "1" : "");
  const numericValue = (userId) => {
    if (splitType === "EQUAL") return 0;
    if (splitType === "SHARES") return Number(rawValue(userId));
    return toPaise(rawValue(userId)); // rupees to paise, or percent to basis points
  };

  const participants = members
    .filter((m) => selected.includes(m.id))
    .map((m) => ({ userId: m.id, value: numericValue(m.id) }));
  const total = participants.reduce((sum, p) => sum + p.value, 0);

  const weights = participants.map((p) =>
    splitType === "EQUAL" ? 1 : Math.max(0, Math.floor(p.value)),
  );
  const shares =
    splitType === "EXACT" ? weights : distribute(amountPaise, weights);
  const preview = new Map(participants.map((p, i) => [p.userId, shares[i]]));

  const splitProblem = () => {
    if (participants.length === 0) return "Select at least one person";
    if (participants.some((p) => !Number.isInteger(p.value) || p.value < 0))
      return "Enter valid values";
    if (splitType === "SHARES" && participants.some((p) => p.value < 1)) {
      return "Shares must be whole numbers of 1 or more";
    }
    if (splitType === "EXACT" && total !== amountPaise) {
      const diff = amountPaise - total;
      return `${formatMoney(Math.abs(diff))} ${diff > 0 ? "left to assign" : "over the total"}`;
    }
    if (splitType === "PERCENTAGE" && total !== 10000) {
      return `Percentages add up to ${total / 100}, they must add up to 100`;
    }
    return "";
  };

  const toggle = (userId) =>
    set({
      selected: selected.includes(userId)
        ? selected.filter((id) => id !== userId)
        : [...selected, userId],
    });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.description.trim()) next.description = "Enter a description";
    if (amountPaise <= 0) next.amount = "Enter an amount greater than zero";
    const problem = splitProblem();
    if (problem) next.split = problem;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    const body = {
      description: form.description.trim(),
      amountPaise,
      category: form.category,
      splitType,
      paidById: Number(form.paidById),
      date: form.date || undefined,
      participants,
    };
    try {
      if (expense) await expenseApi.update(groupId, expense.id, body);
      else await expenseApi.create(groupId, body);
      toast.success(expense ? "Expense updated" : "Expense added");
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Description"
        placeholder="Dinner at the beach"
        maxLength={120}
        value={form.description}
        onChange={(e) => set({ description: e.target.value })}
        error={errors.description}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Amount (₹)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={form.amount}
          onChange={(e) => set({ amount: e.target.value })}
          error={errors.amount}
        />
        <Input
          label="Date"
          type="date"
          value={form.date}
          onChange={(e) => set({ date: e.target.value })}
        />
        <Select
          label="Paid by"
          value={form.paidById}
          onChange={(e) => set({ paidById: Number(e.target.value) })}
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id === currentUserId ? "You" : m.name}
            </option>
          ))}
        </Select>
        <Select
          label="Category"
          value={form.category}
          onChange={(e) => set({ category: e.target.value })}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {titleCase(c)}
            </option>
          ))}
        </Select>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Split</legend>
        <div className="grid grid-cols-4 gap-1 rounded-lg bg-canvas p-1">
          {Object.entries(SPLITS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={splitType === key}
              onClick={() => set({ splitType: key, values: {} })}
              className={`rounded-md py-1.5 text-sm font-semibold ${
                splitType === key ? "bg-brand text-on-brand" : "text-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <ul className="mt-3 space-y-2">
          {members.map((m) => {
            const included = selected.includes(m.id);
            return (
              <li key={m.id} className="flex items-center gap-3">
                <label className="flex flex-1 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--brand)]"
                    checked={included}
                    onChange={() => toggle(m.id)}
                  />
                  {m.name}
                </label>
                <span className="text-sm text-muted">
                  {included && formatMoney(preview.get(m.id) || 0)}
                </span>
                {splitType !== "EQUAL" && (
                  <input
                    type="number"
                    min="0"
                    step={splitType === "SHARES" ? "1" : "0.01"}
                    aria-label={`${SPLITS[splitType]} for ${m.name}`}
                    disabled={!included}
                    value={included ? rawValue(m.id) : ""}
                    onChange={(e) =>
                      set({ values: { ...values, [m.id]: e.target.value } })
                    }
                    className="w-24 rounded-lg border border-line bg-surface px-2 py-1.5 text-right text-sm disabled:opacity-40"
                  />
                )}
              </li>
            );
          })}
        </ul>
        {splitProblem() && (splitType !== "EQUAL" || errors.split) && (
          <p className="mt-2 text-sm text-neg" role="alert">
            {splitProblem()}
          </p>
        )}
      </fieldset>

      <Button type="submit" loading={saving} className="w-full">
        {expense ? "Save changes" : "Add expense"}
      </Button>
    </form>
  );
}
