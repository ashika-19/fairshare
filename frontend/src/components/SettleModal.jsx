import { useState } from "react";
import toast from "react-hot-toast";
import { QRCodeSVG } from "qrcode.react";
import { getErrorMessage } from "../api/client";
import { balanceApi } from "../api/services";
import { formatMoney, toPaise, toRupees } from "../utils/money";
import { buildUpiLink } from "../utils/upi";
import { Button, Input, Modal, Select } from "./ui";

export default function SettleModal({
  groupId,
  payment,
  people,
  currentUserId,
  onClose,
  onDone,
}) {
  const [amount, setAmount] = useState(() => toRupees(payment.amountPaise));
  const [method, setMethod] = useState("UPI");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const payer = people.find((p) => p.userId === payment.fromUserId);
  const payee = people.find((p) => p.userId === payment.toUserId);
  const isPayer = payment.fromUserId === currentUserId;
  const amountPaise = toPaise(amount);
  const validAmount = amountPaise > 0 && amountPaise <= payment.amountPaise;

  const upiLink =
    payee?.upiId && validAmount
      ? buildUpiLink({ upiId: payee.upiId, name: payee.name, amountPaise })
      : null;

  const record = async (e) => {
    e.preventDefault();
    if (!validAmount) {
      setError(`Enter an amount up to ${formatMoney(payment.amountPaise)}`);
      return;
    }
    setError("");
    setSaving(true);
    try {
      await balanceApi.settle(groupId, {
        fromUserId: payment.fromUserId,
        toUserId: payment.toUserId,
        amountPaise,
        method,
      });
      toast.success(
        isPayer ? "Sent. Waiting for confirmation" : "Payment recorded",
      );
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Settle up">
      <form onSubmit={record} noValidate className="space-y-4">
        <p>
          <strong>{isPayer ? "You" : payer?.name}</strong>{" "}
          {isPayer ? "pay" : "pays"}{" "}
          <strong>
            {payment.toUserId === currentUserId ? "you" : payee?.name}
          </strong>
        </p>
        <Input
          label="Amount (₹)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={error}
        />
        <Select
          label="Paid using"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="UPI">UPI</option>
          <option value="CASH">Cash</option>
        </Select>

        {method === "UPI" &&
          (upiLink ? (
            <div className="flex flex-col items-center gap-3 rounded-xl bg-canvas p-4">
              <div className="rounded-lg bg-white p-3">
                <QRCodeSVG value={upiLink} size={180} />
              </div>
              <p className="break-all text-center text-sm text-muted">
                {isPayer
                  ? "Scan with any UPI app to pay"
                  : `${payer?.name} can scan this to pay`}{" "}
                {payee.upiId}
              </p>
              {isPayer && (
                <a
                  href={upiLink}
                  className="text-sm font-semibold text-brand underline"
                >
                  Open UPI app (on phone)
                </a>
              )}
            </div>
          ) : (
            !payee?.upiId && (
              <p className="rounded-xl bg-canvas p-4 text-sm text-muted">
                {payee?.name} has not added a UPI ID yet. It can be added from
                the name button in the top bar.
              </p>
            )
          ))}

        <p className="text-xs text-muted">
          FairShare cannot check the payment. Record it after the money has been
          sent.
        </p>
        <Button type="submit" loading={saving} className="w-full">
          Record payment
        </Button>
      </form>
    </Modal>
  );
}
