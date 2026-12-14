import { useState } from "react";
import { Link, Navigate, NavLink, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { Button, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const tabClass = ({ isActive }) =>
  `flex-1 rounded-full py-2 text-center text-sm font-semibold ${isActive ? "bg-brand text-on-brand" : "text-muted"}`;

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10 text-ink">
      <Link
        to="/welcome"
        className="mb-6 font-display text-3xl font-extrabold text-brand"
      >
        FairShare
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-brand/35 bg-surface p-7 shadow-2xl shadow-brand/10 sm:p-9">
        <div className="mb-7 flex gap-1 rounded-full bg-canvas p-1">
          <NavLink to="/login" className={tabClass}>
            Sign in
          </NavLink>
          <NavLink to="/register" className={tabClass}>
            Create account
          </NavLink>
        </div>

        <h1 className="text-center text-2xl font-extrabold">{title}</h1>
        <p className="mb-6 mt-1 text-center text-sm text-muted">{subtitle}</p>
        {children}
        <p className="mt-5 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [show, setShow] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/"} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      next.email = "Enter a valid email address";
    if (!form.password) next.password = "Enter your password";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await login(form);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your balances."
      footer="Split fairly, settle quickly."
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={change}
          error={errors.email}
        />
        <Input
          label="Password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={form.password}
          onChange={change}
          error={errors.password}
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Show password
        </label>
        <Button type="submit" loading={saving} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
