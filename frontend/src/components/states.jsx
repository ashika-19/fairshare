import { Button, Card } from "./ui";

export function PageLoader() {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center"
      role="status"
    >
      <span className="size-9 animate-spin rounded-full border-4 border-line border-t-brand" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" role="status">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-line/60" />
      ))}
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line px-6 py-10 text-center">
      <h3 className="text-lg font-extrabold">{title}</h3>
      {message && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{message}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="text-center">
      <p className="font-semibold text-neg">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Card>
  );
}
