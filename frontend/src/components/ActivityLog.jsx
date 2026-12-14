import { EmptyState } from "./states";
import { Avatar } from "./ui";

const formatTime = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export default function ActivityLog({ items }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No activity yet"
        message="Changes to this group are listed here."
      />
    );
  }

  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 p-4">
          <Avatar name={item.user.name} />
          <div>
            <p className="text-sm">{item.message}</p>
            <time dateTime={item.createdAt} className="text-xs text-muted">
              {formatTime(item.createdAt)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  );
}
