import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config/site";

const MAX_RESUME = 10 * 1024 * 1024;
const FIELDS = [
  { name: "name", label: "Full name", required: true, autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", maxLength: 30 },
  { name: "position", label: "Role you are interested in", maxLength: 100 },
  { name: "experience", label: "Experience", placeholder: "e.g. 2 years, fresher", maxLength: 100 },
  { name: "portfolio", label: "Portfolio or LinkedIn link", type: "url", placeholder: "https://" },
];
const input = "mt-1 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20";

export default function CareerForm() {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const resume = data.get("resume");
    if (!resume?.size) return setError("Please attach your resume as a PDF.");
    if (resume.type !== "application/pdf") return setError("The resume must be a PDF file.");
    if (resume.size > MAX_RESUME) return setError("The resume must be 10 MB or smaller.");
    setError("");
    setState("sending");
    try {
      const res = await fetch(`${API_URL}/careers/apply`, { method: "POST", body: data });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.errors?.[0]?.message || body?.message);
      }
      setState("done");
    } catch (err) {
      // A network failure has no useful message for a visitor.
      setError(err instanceof TypeError || !err.message ? "Couldn't send your application. Please try again." : err.message);
      setState("idle");
    }
  };

  if (state === "done") {
    return <p role="status" className="card p-6 text-center text-ink/70">Thank you. Your application has been received.</p>;
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      {FIELDS.map(({ label, ...field }) => (
        <label key={field.name} className="block text-sm font-medium text-ink">
          {label}{field.required && " *"}
          <input className={input} {...field} />
        </label>
      ))}
      <label className="block text-sm font-medium text-ink sm:col-span-2">
        Message
        <textarea name="message" rows={4} maxLength={3000} className={input} />
      </label>
      <label className="block text-sm font-medium text-ink sm:col-span-2">
        Resume (PDF, up to 10 MB) *
        <input type="file" name="resume" accept="application/pdf" required className="mt-1 block w-full text-sm text-ink/60" />
      </label>
      <p className="text-xs text-ink/50 sm:col-span-2">
        We use these details only to assess your application. See our <Link to="/privacy" className="underline">privacy policy</Link>.
      </p>
      {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn-primary sm:col-span-2">
        {state === "sending" ? "Sending..." : "Send application"}
      </button>
    </form>
  );
}
