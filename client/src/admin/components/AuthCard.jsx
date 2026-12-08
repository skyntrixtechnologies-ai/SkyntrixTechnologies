export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen place-items-center bg-base bg-grid px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="heading-md text-ink">{title}</h1>
          <p className="mt-1 text-sm text-ink/50">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
