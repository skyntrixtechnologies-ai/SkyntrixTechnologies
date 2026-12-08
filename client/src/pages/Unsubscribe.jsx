import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "../components/Seo";
import { API_URL } from "../config/site";

const post = async (path, body) => {
  const res = await fetch(`${API_URL}/newsletter/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || "Request failed. Please try again.");
  return data.message;
};

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get("t") || "");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  // A button press, not the page load, unsubscribes: mail scanners open links.
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setDone(await post(token ? "unsubscribe" : "unsubscribe/request", token ? { token } : { email }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Seo title="Unsubscribe" path="/unsubscribe" description="Stop receiving the Skyntrix Technologies newsletter." noindex />
      <section className="section-pad bg-base pt-32">
        <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">Unsubscribe from our newsletter</h1>
          {done ? (
            <p role="status" className="text-ink/70">{done}</p>
          ) : (
            <>
              {!token && (
                <label className="block text-left text-sm font-medium text-ink">
                  Your email
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
                    className="mt-1 w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20" />
                </label>
              )}
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? "Please wait..." : token ? "Unsubscribe me" : "Email me an unsubscribe link"}
              </button>
            </>
          )}
        </form>
      </section>
    </>
  );
}
