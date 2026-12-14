import { useEffect, useId, useRef } from "react";

const cx = (...classes) => classes.filter(Boolean).join(" ");

const variants = {
  primary: "btn-primary bg-brand text-on-brand",
  secondary: "border border-line bg-surface text-ink hover:border-brand",
  ghost: "text-muted hover:bg-brand/10 hover:text-brand",
  danger: "bg-neg/10 text-neg hover:bg-neg/20",
};

const sizes = { sm: "px-3.5 py-1.5 text-sm", md: "px-5 py-2.5 text-sm" };

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        "btn inline-flex items-center justify-center gap-2 font-semibold transition disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <section
      className={cx(
        "card rounded-3xl border border-line bg-surface p-6",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

const fieldClass =
  "w-full rounded-xl border bg-surface px-3.5 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-brand";

function Field({ id, label, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-neg" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, className, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={cx(
          fieldClass,
          error ? "border-neg" : "border-line",
          className,
        )}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, error, hint, className, children, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={cx(
          fieldClass,
          error ? "border-neg" : "border-line",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

export function Modal({ open, onClose, title, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const handleKey = (e) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="overlay fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal-panel max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-surface p-6 sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Avatar({ name = "?", className }) {
  const hue =
    [...name].reduce((sum, ch) => sum + ch.charCodeAt(0) * 37, 0) % 360;
  return (
    <span
      title={name}
      aria-hidden="true"
      className={cx(
        "avatar inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
        className,
      )}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 60% 48%), hsl(${(hue + 50) % 360} 60% 36%))`,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
