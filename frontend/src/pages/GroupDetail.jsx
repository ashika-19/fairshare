import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import BudgetBar from "../components/BudgetBar";
import ItemBill from "../components/ItemBill";
import TripCard from "../components/TripCard";
import {
  balanceApi,
  downloadGroupCsv,
  expenseApi,
  groupApi,
} from "../api/services";
import ActivityLog from "../components/ActivityLog";
import BalancePanel from "../components/BalancePanel";
import DebtGraph from "../components/DebtGraph";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import SettleModal from "../components/SettleModal";
import { ErrorState, Skeleton } from "../components/states";
import { Button, Modal, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import useGroupSocket from "../hooks/useGroupSocket";
import TripSummary from "../components/TripSummary";
import PendingPayments from "../components/PendingPayments";

const TABS = ["Expenses", "Balances", "Activity"];

export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Expenses");
  const [editor, setEditor] = useState(null); // null, 'new' or an expense
  const [payment, setPayment] = useState(null);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    try {
      const [group, expenses, balances, activity] = await Promise.all([
        groupApi.get(groupId),
        expenseApi.list(groupId),
        balanceApi.balances(groupId),
        groupApi.activity(groupId),
      ]);
      if (request !== latestRequest.current) return;
      setData({ group, expenses, balances, activity });
      setError("");
    } catch (err) {
      if (request === latestRequest.current) setError(getErrorMessage(err));
    }
  }, [groupId]);

  useEffect(() => {
    setData(null);
    load();
  }, [load]);

  useGroupSocket(groupId, load);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Skeleton rows={5} />;

  const { group, expenses, balances, activity } = data;

  const done = () => {
    setEditor(null);
    setPayment(null);
    load();
  };

  const remove = async (expense) => {
    try {
      await expenseApi.remove(groupId, expense.id);
      toast.success("Expense deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(group.joinCode);
      toast.success("Join code copied");
    } catch {
      toast.error("Could not copy. Select the code and copy it.");
    }
  };

  const exportCsv = () =>
    downloadGroupCsv(groupId, group.name).catch((err) =>
      toast.error(getErrorMessage(err)),
    );

  return (
    <>
      <Link to="/groups" className="text-sm font-semibold text-brand">
        Back to groups
      </Link>
      <PageHeader
        title={group.name}
        subtitle={group.members.map((m) => m.name).join(", ")}
        actions={
          <>
            <Button variant="secondary" onClick={copyCode}>
              Code {group.joinCode} (copy)
            </Button>
            <Button variant="secondary" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button onClick={() => setEditor("new")}>Add expense</Button>
          </>
        }
      />
      <TripSummary balances={balances.balances} expenses={expenses} />
      <div className="mb-5 flex gap-1 border-b border-line">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={`-mb-px border-b-2 px-4 py-2 font-semibold ${
              tab === name
                ? "border-brand text-brand"
                : "border-transparent text-muted"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      <BudgetBar
        groupId={groupId}
        budgetPaise={group.budgetPaise}
        expenses={expenses}
        onSaved={load}
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <ItemBill
          groupId={groupId}
          members={group.members}
          currentUserId={user.id}
          onDone={load}
        />
        <TripCard group={group} expenses={expenses} />
      </div>

      {tab === "Expenses" && (
        <ExpenseList
          expenses={expenses}
          currentUserId={user.id}
          onEdit={setEditor}
          onDelete={remove}
        />
      )}

      {tab === "Balances" && (
        <div className="space-y-4">
          <DebtGraph
            people={balances.balances}
            before={balances.before}
            after={balances.after}
          />
          <BalancePanel
            balances={balances.balances}
            payments={balances.after}
            currentUserId={user.id}
            onSettle={setPayment}
          />
        </div>
      )}
      <PendingPayments
        groupId={groupId}
        currentUserId={user.id}
        refreshKey={activity}
        onChange={load}
      />
      {tab === "Activity" && <ActivityLog items={activity} />}

      <Modal
        open={Boolean(editor)}
        onClose={() => setEditor(null)}
        title={editor === "new" ? "Add expense" : "Edit expense"}
      >
        <ExpenseForm
          groupId={groupId}
          members={group.members}
          currentUserId={user.id}
          expense={editor === "new" ? null : editor}
          onDone={done}
        />
      </Modal>

      {payment && (
        <SettleModal
          groupId={groupId}
          payment={payment}
          people={balances.balances}
          currentUserId={user.id}
          onClose={() => setPayment(null)}
          onDone={done}
        />
      )}
    </>
  );
}
