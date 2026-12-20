import { Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ConsultProvider } from "./components/ConsultModal";
import { SiteDataProvider, useSiteData } from "./lib/SiteDataContext";
import { PageChromeProvider, usePageChrome } from "./lib/PageChrome";
import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingContactWidget from "./components/FloatingContactWidget";
import ExitIntentPopup from "./components/ExitIntentPopup";
import ClickDrop from "./components/ClickDrop";
import ConsentBanner from "./components/ConsentBanner";
import { ChristmasProvider, ChristmasLayer } from "./components/christmas";
import Unsubscribe from "./pages/Unsubscribe";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Portfolio from "./pages/Portfolio";
import ProjectDetail from "./pages/ProjectDetail";
import Pricing from "./pages/Pricing";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Careers from "./pages/Careers";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import IndustryPage from "./pages/IndustryPage";
import LocationPage from "./pages/LocationPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import AuthorPage from "./pages/AuthorPage";

function SiteFooter() {
  const { hideFooter } = usePageChrome();
  return hideFooter ? null : <Footer />;
}

export default function PublicShell() {
  return (
    <SiteDataProvider>
      <Site />
    </SiteDataProvider>
  );
}

function Site() {
  // Re-render when site data arrives, so approved contact settings show everywhere.
  useSiteData();
  // reducedMotion honours the OS setting for every Framer Motion animation on the public site.
  return (
      <MotionConfig reducedMotion="user">
      <PageChromeProvider>
      <ConsultProvider>
      <ChristmasProvider>
        <ScrollToTop />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/portfolio/:slug" element={<ProjectDetail />} />
            <Route path="/pricing" element={<Pricing />} />
            {/* "Our Solutions" nav item - same page as Pricing, no duplicate content. */}
            <Route path="/solutions" element={<Pricing />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/industries/:slug" element={<IndustryPage />} />
            <Route path="/locations/:slug" element={<LocationPage />} />
            <Route path="/authors/:slug" element={<AuthorPage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsConditions />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <SiteFooter />
        {/* <StickyWhatsApp /> */}
        <FloatingContactWidget />
        <ExitIntentPopup />
        <ClickDrop />
        <ConsentBanner />
        <ChristmasLayer />
      </ChristmasProvider>
      </ConsultProvider>
      </PageChromeProvider>
      </MotionConfig>
  );
}
