import { useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { expenseApi } from "../api/services";
import { formatMoney, toPaise } from "../utils/money";
import { Button, Input, Modal, Select } from "./ui";

export default function ItemBill({ groupId, members, currentUserId, onDone }) {
  const blank = () => ({ name: "", price: "", who: members.map((m) => m.id) });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [paidBy, setPaidBy] = useState("own");
  const [items, setItems] = useState(() => [blank()]);
  const [saving, setSaving] = useState(false);

  const change = (i, patch) =>
    setItems(items.map((item, n) => (n === i ? { ...item, ...patch } : item)));

  const shares = new Map(members.map((m) => [m.id, 0]));
  items.forEach(({ price, who }) => {
    const paise = toPaise(price);
    who.forEach((id, n) => {
      const extra = n < paise % who.length ? 1 : 0;
      shares.set(id, shares.get(id) + Math.floor(paise / who.length) + extra);
    });
  });
  const people = [...shares]
    .filter(([, value]) => value > 0)
    .map(([userId, value]) => ({ userId, value }));
  const total = people.reduce((sum, p) => sum + p.value, 0);

  const save = async () => {
    if (!title.trim() || total <= 0)
      return toast.error("Enter the bill name and item prices");
    if (items.some((i) => toPaise(i.price) > 0 && i.who.length === 0))
      return toast.error("Tick who had each item");
    setSaving(true);
    const base = { category: "FOOD" };
    try {
      if (paidBy === "own") {
        for (const p of people) {
          await expenseApi.create(groupId, {
            ...base,
            description: `${title.trim()} (own bill)`,
            amountPaise: p.value,
            splitType: "EQUAL",
            paidById: p.userId,
            participants: [{ userId: p.userId, value: 0 }],
          });
        }
      } else {
        await expenseApi.create(groupId, {
          ...base,
          description: title.trim(),
          amountPaise: total,
          splitType: "EXACT",
          paidById: Number(paidBy),
          participants: people,
        });
      }
      toast.success("Bill added");
      setOpen(false);
      setTitle("");
      setItems([blank()]);
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setItems([blank()]);
          setOpen(true);
        }}
      >
        Split by items
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Item-wise bill">
        <div className="space-y-4">
          <Input
            label="Bill name"
            placeholder="Hotel bill"
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Select
            label="Who paid?"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
          >
            <option value="own">Everyone paid their own</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id === currentUserId
                  ? "I paid the full bill"
                  : `${m.name} paid the full bill`}
              </option>
            ))}
          </Select>

          {items.map((item, i) => (
            <div
              key={i}
              className="space-y-2 rounded-xl border border-line p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Item"
                  value={item.name}
                  onChange={(e) => change(i, { name: e.target.value })}
                />
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price ₹"
                  value={item.price}
                  onChange={(e) => change(i, { price: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                {members.map((m) => (
                  <label key={m.id} className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={item.who.includes(m.id)}
                      onChange={() =>
                        change(i, {
                          who: item.who.includes(m.id)
                            ? item.who.filter((id) => id !== m.id)
                            : [...item.who, m.id],
                        })
                      }
                    />
                    {m.name}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setItems([...items, blank()])}
          >
            + Add item
          </Button>

          <div className="text-sm">
            <p className="font-bold">Total {formatMoney(total)}</p>
            {people.map((p) => (
              <p key={p.userId}>
                {members.find((m) => m.id === p.userId).name}:{" "}
                {formatMoney(p.value)}
              </p>
            ))}
          </div>
          <Button className="w-full" loading={saving} onClick={save}>
            Add bill
          </Button>
        </div>
      </Modal>
    </>
  );
}
