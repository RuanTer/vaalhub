import { BrowserRouter, MemoryRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';

// The review preview runs inside a Claude page, where the address bar can't be used.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;
import { useEffect, lazy, Suspense } from 'react';
import Layout from './components/layout/Layout';

/** Suburbs are listed under their main town, so /businesses/services/<service>/<suburb> opens that town's page. */
const SUBURB_PAGES = {
  sharpeville: '/vanderbijlpark', sebokeng: '/vanderbijlpark', evaton: '/vereeniging', 'three-rivers': '/vereeniging',
  walkerville: '/meyerton', heidelberg: '',
};
function ServiceTownMoved({ to }) {
  const { service } = useParams();
  return <Navigate to={`/businesses/services/${service}${to}`} replace />;
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

// Pages
import Home from './pages/Home';
import Businesses from './pages/Businesses';
const ClaimBusiness = lazy(() => import('./pages/ClaimBusiness'));
const AddBusiness = lazy(() => import('./pages/AddBusiness'));
import BusinessDetail from './pages/BusinessDetail';
const UpdateListing = lazy(() => import('./pages/UpdateListing'));
const EmailChoices = lazy(() => import('./pages/EmailChoices'));
const Refer = lazy(() => import('./pages/Refer'));
const Saved = lazy(() => import('./pages/Saved'));
const ServicesIndex = lazy(() => import('./pages/ServicesIndex'));
const TownsIndex = lazy(() => import('./pages/TownsIndex'));
const Advertise = lazy(() => import('./pages/Advertise'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Subscribe = lazy(() => import('./pages/Subscribe'));
const Contact = lazy(() => import('./pages/Contact'));
import ServiceLanding from './pages/ServiceLanding';
const NotFound = lazy(() => import('./pages/NotFound'));
const Vereeniging = lazy(() => import('./pages/towns/Vereeniging'));
const Vanderbijlpark = lazy(() => import('./pages/towns/Vanderbijlpark'));
const Meyerton = lazy(() => import('./pages/towns/Meyerton'));
const Sasolburg = lazy(() => import('./pages/towns/Sasolburg'));

/*
 * Business-first structure (December 2026).
 * Events, the owner login portal and email claim links were retired because they
 * need a paid server. Their old addresses redirect so existing links keep working.
 * The old page files are kept in the _backup folder.
 */

function AppInner() {
  const location = useLocation();

  // GA page-view tracking
  useEffect(() => {
    if (!GA_ID || typeof window.gtag !== 'function') return;
    window.gtag('config', GA_ID, { page_path: location.pathname + location.search });
  }, [location]);

  return (
    <Layout>
      <Suspense fallback={<div className="container-page py-10" aria-busy="true"><div className="h-8 w-1/2 rounded bg-gray-200 animate-pulse" /></div>}>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Find a business */}
        <Route path="/businesses" element={<Businesses />} />
        <Route path="/businesses/services/:serviceSlug" element={<ServiceLanding />} />
        <Route path="/businesses/services/:serviceSlug/:locationSlug" element={<ServiceLanding />} />
        <Route path="/businesses/:id" element={<BusinessDetail />} />
        <Route path="/businesses/:id/:slug" element={<BusinessDetail />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/services" element={<ServicesIndex />} />

        {/* Towns */}
        <Route path="/towns" element={<TownsIndex />} />
        <Route path="/towns/vereeniging" element={<Vereeniging />} />
        <Route path="/towns/vanderbijlpark" element={<Vanderbijlpark />} />
        <Route path="/towns/meyerton" element={<Meyerton />} />
        {/* Sharpeville was folded into Vanderbijlpark (Dec 2026); old links still work */}
        <Route path="/towns/sharpeville" element={<Navigate to="/towns/vanderbijlpark" replace />} />
        {Object.entries(SUBURB_PAGES).map(([suburb, to]) => (
          <Route key={suburb} path={`/businesses/services/:service/${suburb}`} element={<ServiceTownMoved to={to} />} />
        ))}
        <Route path="/towns/sasolburg" element={<Sasolburg />} />

        {/* For business owners */}
        <Route path="/add-business" element={<AddBusiness />} />
        <Route path="/claim-business" element={<ClaimBusiness />} />
        <Route path="/update-listing" element={<UpdateListing />} />
        <Route path="/email-choices" element={<EmailChoices />} />
        <Route path="/refer" element={<Refer />} />
        <Route path="/advertise" element={<Advertise />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Business news (small, in the footer) */}
        <Route path="/news/*" element={<Navigate to="/businesses" replace />} />

        {/* Info */}
        <Route path="/contact" element={<Contact />} />
        <Route path="/subscribe" element={<Subscribe />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Retired or old addresses: redirect so shared links still work */}
        <Route path="/events/*" element={<Navigate to="/businesses" replace />} />
        <Route path="/events" element={<Navigate to="/businesses" replace />} />
        <Route path="/add-event" element={<Navigate to="/add-business" replace />} />
        <Route path="/verify-claim" element={<Navigate to="/claim-business" replace />} />
        <Route path="/portal/*" element={<Navigate to="/update-listing" replace />} />
        <Route path="/portal" element={<Navigate to="/update-listing" replace />} />
        <Route path="/business" element={<Navigate to="/businesses" replace />} />
        <Route path="/restaurants" element={<Navigate to="/businesses?category=Restaurant" replace />} />
        <Route path="/things-to-do" element={<Navigate to="/businesses?category=Entertainment" replace />} />
        <Route path="/explore" element={<Navigate to="/businesses" replace />} />
        <Route path="/living" element={<Navigate to="/businesses" replace />} />
        <Route path="/about" element={<Navigate to="/advertise" replace />} />
        <Route path="/submit-news" element={<Navigate to="/contact" replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AppInner />
    </Router>
  );
}

export default App;
