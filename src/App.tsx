import React from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, type Location } from 'react-router-dom';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { EcosystemProvider } from './context/EcosystemContext';
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/HomePage';
import { CorporateAboutPage } from './pages/CorporateAboutPage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { BrandsDirectoryPage } from './pages/BrandsDirectoryPage';
import { BrandDetailPage } from './pages/BrandDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { NetworkPage } from './pages/NetworkPage';
import { DynamicCmsPage } from './pages/DynamicCmsPage';
import { AdminPage } from './pages/AdminPage';
import { FullBiographyPage } from './pages/FullBiographyPage';
import { CartstacksGenAiPage } from './pages/CartstacksGenAiPage';
import { GiftPacificPage } from './pages/GiftPacificPage';

const NotFoundView: React.FC = () => (
  <section className="max-w-4xl mx-auto px-6 lg:px-10 py-28 text-center">
    <p className="text-xs uppercase tracking-[0.22em] text-[#8FB8AE] mb-4">404 · Route Not Found</p>
    <h1 className="font-display text-4xl sm:text-5xl font-light text-[#DCEBE6] mb-5">
      This destination is not on the map
    </h1>
    <p className="text-sm text-[#8FB8AE] mb-8">
      Return to the RHT Ventures Ltd. homepage or explore our portfolio brands.
    </p>
    <Link to="/" className="mf-btn-primary">
      Return Home
    </Link>
  </section>
);

const PublicRoutesShell: React.FC = () => {
  const renderBackgroundRoutes = (backgroundLocation: Location) => (
    <Routes location={backgroundLocation}>
      <Route path="/" element={<HomePage />} />
      <Route path="/home" element={<CorporateAboutPage />} />
      <Route path="/about" element={<Navigate to="/home" replace />} />
      <Route path="/about/biography" element={<AboutPage />} />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route path="/portfolio/projects" element={<PortfolioPage />} />
      <Route path="/ventures" element={<Navigate to="/home" replace />} />
      <Route path="/brands" element={<BrandsDirectoryPage />} />
      <Route path="/ventures/brands" element={<Navigate to="/brands" replace />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/network" element={<NetworkPage />} />
      <Route path="/p/:slug" element={<DynamicCmsPage />} />
      <Route path="*" element={<NotFoundView />} />
    </Routes>
  );

  return <PublicLayout renderBackgroundRoutes={renderBackgroundRoutes} />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <EcosystemProvider>
          <Routes>
            {/* Standalone Executive Admin CMS */}
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<AdminPage />} />

            {/* Standalone Founder Biography Home Experience (own fixed nav & footer) */}
            <Route path="/Md.Rahat.Iqbal" element={<FullBiographyPage />} />
            <Route path="/Md.Rahat Iqbal" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />
            <Route path="/md.rahat.iqbal" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />
            <Route path="/md-rahat-iqbal" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />
            <Route path="/rahat-iqbal" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />
            <Route path="/founder" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />
            <Route path="/biography" element={<Navigate to="/Md.Rahat.Iqbal" replace />} />

            {/* Dedicated CartStacks SaaS Solution Agency experience */}
            <Route path="/cartstacks" element={<CartstacksGenAiPage />} />
            <Route path="/brands/cartstacks" element={<CartstacksGenAiPage />} />
            <Route path="/ventures/brands/cartstacks" element={<CartstacksGenAiPage />} />

            {/* Dedicated Gift Pacific consumer gifting & jewellery e-commerce portfolio */}
            <Route path="/brands/gift-pacific" element={<GiftPacificPage />} />
            <Route path="/ventures/brands/gift-pacific" element={<GiftPacificPage />} />

            {/* Standalone Full-Bleed Brand Experience (Relay master template) */}
            <Route path="/brands/:slug" element={<BrandDetailPage />} />
            <Route path="/ventures/brands/:slug" element={<BrandDetailPage />} />

            {/* Public Ecosystem Routes with live 3D Contact overlay preservation */}
            <Route path="/*" element={<PublicRoutesShell />} />
          </Routes>
        </EcosystemProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
