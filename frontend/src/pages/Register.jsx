import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { Button, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "./Login";

export default function Register() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    upiId: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2)
      next.name = "Name needs at least 2 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      next.email = "Enter a valid email address";
    if (form.password.length < 6)
      next.password = "Password needs at least 6 characters";
    if (
      form.upiId.trim() &&
      !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(form.upiId.trim())
    ) {
      next.upiId = "UPI ID should look like name@bank";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await register({ ...form, upiId: form.upiId.trim() });
      toast.success("Account created");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes under a minute."
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-brand">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input
          label="Name"
          name="name"
          value={form.name}
          onChange={change}
          error={errors.name}
        />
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
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={change}
          error={errors.password}
        />
        <Input
          label="UPI ID (optional)"
          name="upiId"
          placeholder="yourname@okaxis"
          value={form.upiId}
          onChange={change}
          error={errors.upiId}
        />
        <Button type="submit" loading={saving} className="w-full">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
