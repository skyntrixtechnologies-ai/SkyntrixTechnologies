import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { adminPost, TOKEN_KEY } from "../api";
import AuthCard from "../components/AuthCard";
import { Button, Field, Input } from "../components/Ui";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // Keep the one-time token out of the address bar and browser history.
  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    setError("");
    try {
      await adminPost("/auth/reset-password", { token, password, confirmPassword });
      localStorage.removeItem(TOKEN_KEY);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Reset password" subtitle="Choose a new password">
      <form onSubmit={handleSubmit} noValidate className="card space-y-4 p-6">
        {done ? (
          <p role="status" className="text-sm text-ink/70">Password updated. Sign in with your new password.</p>
        ) : !token ? (
          <p role="alert" className="text-sm text-ink/70">This reset link is incomplete. Request a new one.</p>
        ) : (
          <>
            <Field label="New password" required>
              <Input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </Field>
            <Field label="Confirm password" required>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
            </Field>
            {error && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
            <Button type="submit" className="w-full" loading={busy}>{busy ? "Saving..." : "Update password"}</Button>
          </>
        )}
        <div className="flex justify-between text-sm text-primary">
          <Link to="/admin/login" className="hover:underline">Back to sign in</Link>
          {!done && <Link to="/admin/forgot-password" className="hover:underline">Request a new link</Link>}
        </div>
      </form>
    </AuthCard>
  );
}
