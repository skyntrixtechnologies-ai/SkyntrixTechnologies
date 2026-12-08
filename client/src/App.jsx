import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import SplashScreen from "./components/SplashScreen";
import OfflineGate from "./components/OfflineGate";
import PublicShell from "./PublicShell";

// The admin panel and invoice viewer are downloaded only when someone opens them.
const AdminRoutes = lazy(() => import("./admin/AdminRoutes"));
const InvoiceView = lazy(() => import("./pages/InvoiceView"));

const loading = <p role="status" className="grid min-h-screen place-items-center text-ink/50">Loading...</p>;
const later = (element) => <Suspense fallback={loading}>{element}</Suspense>;

export default function App() {
  const [splashDone, setSplashDone] = useState(() =>
    !!sessionStorage.getItem("skyntrix_splash_seen")
  );

  return (
    <BrowserRouter>
      <HelmetProvider>
        <OfflineGate />
        {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}
        <Routes>
          <Route path="/invoice/:id" element={later(<InvoiceView />)} />
          <Route path="/*" element={<PublicShell />} />
          <Route path="/admin/*" element={later(<AdminRoutes />)} />
        </Routes>
      </HelmetProvider>
    </BrowserRouter>
  );
}
