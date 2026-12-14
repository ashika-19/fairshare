import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Avatar, Button, Input, Modal } from "./ui";

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold ${
    isActive ? "bg-brand/10 text-brand" : "text-muted hover:text-ink"
  }`;

export default function Layout() {
  const { user, logout, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const openProfile = () => {
    setUpiId(user.upiId || "");
    setError("");
    setProfileOpen(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ upiId: upiId.trim() });
      toast.success("UPI ID saved");
      setProfileOpen(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <Link
            to="/"
            className="mr-3 font-display text-2xl font-extrabold text-brand"
          >
            FairShare
          </Link>
          <nav className="flex gap-1">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/groups" className={navClass}>
              Groups
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={openProfile}
              aria-label="Edit UPI ID"
            >
              <Avatar name={user.name} className="!size-7" />
              <span className="hidden sm:inline">{user.name}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>

      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Your UPI ID"
      >
        <form onSubmit={saveProfile} className="space-y-4">
          <Input
            label="UPI ID"
            placeholder="yourname@okaxis"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            error={error}
            hint="Friends see a pay link and QR code for this ID when they settle up."
          />
          <Button type="submit" loading={saving} className="w-full">
            Save UPI ID
          </Button>
        </form>
      </Modal>
    </div>
  );
}
