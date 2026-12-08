import { useState } from "react";
import { Link } from "react-router-dom";
import { adminPost } from "../api";
import AuthCard from "../components/AuthCard";
import { Button, Field, Input } from "../components/Ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await adminPost("/auth/forgot-password", { email });
      setSent(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Forgot password" subtitle="We will email you a reset link">
      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        {sent ? (
          <p role="status" className="text-sm text-ink/70">{sent} The link expires in 15 minutes.</p>
        ) : (
          <>
            <Field label="Email" required>
              <Input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>
            {error && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
            <Button type="submit" className="w-full" loading={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
          </>
        )}
        <Link to="/admin/login" className="block text-center text-sm text-primary hover:underline">Back to sign in</Link>
      </form>
    </AuthCard>
  );
}
