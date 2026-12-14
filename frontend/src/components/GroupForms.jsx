import { useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { groupApi } from "../api/services";
import { Button, Input, Select } from "./ui";

export function CreateGroupForm({ onDone }) {
  const [form, setForm] = useState({ name: "", type: "TRIP" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2)
      return setError("Group name needs at least 2 characters");
    setError("");
    setSaving(true);
    try {
      const group = await groupApi.create({ ...form, name: form.name.trim() });
      toast.success("Group created");
      onDone(group);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Group name"
        placeholder="Goa trip"
        maxLength={60}
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        error={error}
      />
      <Select
        label="Type"
        value={form.type}
        onChange={(e) => setForm({ ...form, type: e.target.value })}
      >
        <option value="TRIP">Trip</option>
        <option value="FLAT">Flat</option>
        <option value="FRIENDS">Friends</option>
      </Select>
      <Button type="submit" loading={saving} className="w-full">
        Create group
      </Button>
    </form>
  );
}

export function JoinGroupForm({ onDone }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (code.length !== 6) return setError("Join code has 6 characters");
    setError("");
    setSaving(true);
    try {
      const group = await groupApi.join(code);
      toast.success(`Joined ${group.name}`);
      onDone(group);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Join code"
        placeholder="ABC234"
        maxLength={6}
        autoComplete="off"
        className="text-center font-display !text-2xl tracking-[0.3em]"
        value={code}
        onChange={(e) =>
          setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
        }
        error={error}
      />
      <Button type="submit" loading={saving} className="w-full">
        Join group
      </Button>
    </form>
  );
}
