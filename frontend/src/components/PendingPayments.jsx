import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import client, { getErrorMessage } from "../api/client";
import { balanceApi } from "../api/services";
import { formatMoney } from "../utils/money";
import { Button, Card } from "./ui";

export default function PendingPayments({
  groupId,
  currentUserId,
  refreshKey,
  onChange,
}) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    balanceApi
      .settlements(groupId)
      .then((list) => setItems(list.filter((s) => !s.confirmed)))
      .catch((err) => toast.error(getErrorMessage(err)));
  }, [groupId, refreshKey]);

  const respond = async (method, id) => {
    try {
      await client[method](`/groups/${groupId}/pending/${id}`);
      onChange();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (items.length === 0) return null;

  return (
    <Card className="mb-4">
      <h2 className="mb-2 text-lg font-extrabold">Waiting for confirmation</h2>
      {items.map((s) => (
        <div
          key={s.id}
          className="flex flex-wrap items-center justify-between gap-2 py-2"
        >
          <p>
            {s.fromUser.name} paid {s.toUser.name}{" "}
            <strong>{formatMoney(s.amountPaise)}</strong>
          </p>
          <div className="flex gap-2">
            {s.toUserId === currentUserId && (
              <Button size="sm" onClick={() => respond("patch", s.id)}>
                Confirm received
              </Button>
            )}
            {(s.toUserId === currentUserId ||
              s.fromUserId === currentUserId) && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => respond("delete", s.id)}
              >
                {s.toUserId === currentUserId ? "Not received" : "Cancel"}
              </Button>
            )}
          </div>
        </div>
      ))}
    </Card>
  );
}
