import { Card } from "./ui";

const plural = (count) => `${count} ${count === 1 ? "payment" : "payments"}`;

export default function DebtGraph({ before, after }) {
  if (after.length === 0) return null;

  return (
    <Card>
      <h2
        className="text-center text-2xl font-extrabold sm:text-3xl"
        aria-live="polite"
      >
        {after.length < before.length ? (
          <>
            <span className="text-neg">{plural(before.length)}</span> reduced to{" "}
            <span className="text-pos">{after.length}</span>
          </>
        ) : (
          `${plural(after.length)} to settle up`
        )}
      </h2>
    </Card>
  );
}
