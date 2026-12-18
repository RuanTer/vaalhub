import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/layout/Layout';

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

// Pages
import Home from './pages/Home';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Businesses from './pages/Businesses';
import ClaimBusiness from './pages/ClaimBusiness';
import AddBusiness from './pages/AddBusiness';
import BusinessDetail from './pages/BusinessDetail';
import UpdateListing from './pages/UpdateListing';
import ServicesIndex from './pages/ServicesIndex';
import TownsIndex from './pages/TownsIndex';
import Advertise from './pages/Advertise';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Subscribe from './pages/Subscribe';
import Contact from './pages/Contact';
import ServiceLanding from './pages/ServiceLanding';
import NotFound from './pages/NotFound';
import Vereeniging from './pages/towns/Vereeniging';
import Vanderbijlpark from './pages/towns/Vanderbijlpark';
import Meyerton from './pages/towns/Meyerton';
import Sharpeville from './pages/towns/Sharpeville';
import Sasolburg from './pages/towns/Sasolburg';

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
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Find a business */}
        <Route path="/businesses" element={<Businesses />} />
        <Route path="/businesses/services/:serviceSlug" element={<ServiceLanding />} />
        <Route path="/businesses/services/:serviceSlug/:locationSlug" element={<ServiceLanding />} />
        <Route path="/businesses/:id" element={<BusinessDetail />} />
        <Route path="/businesses/:id/:slug" element={<BusinessDetail />} />
        <Route path="/services" element={<ServicesIndex />} />

        {/* Towns */}
        <Route path="/towns" element={<TownsIndex />} />
        <Route path="/towns/vereeniging" element={<Vereeniging />} />
        <Route path="/towns/vanderbijlpark" element={<Vanderbijlpark />} />
        <Route path="/towns/meyerton" element={<Meyerton />} />
        <Route path="/towns/sharpeville" element={<Sharpeville />} />
        <Route path="/towns/sasolburg" element={<Sasolburg />} />

        {/* For business owners */}
        <Route path="/add-business" element={<AddBusiness />} />
        <Route path="/claim-business" element={<ClaimBusiness />} />
        <Route path="/update-listing" element={<UpdateListing />} />
        <Route path="/advertise" element={<Advertise />} />

        {/* Business news (small, in the footer) */}
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsDetail />} />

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
