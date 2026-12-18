import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import Card from './components/Card';
import Layout from './components/Layout';
import PlaceholderPage from './components/PlaceholderPage';
import ProtectedRoute from './components/ProtectedRoute';
import { PAGES } from './config/pages';
import AboutPage from './pages/AboutPage';
import AccountPage from './pages/AccountPage';
import AssistantPage from './pages/AssistantPage';
import CharacterPreviewPage from './pages/CharacterPreviewPage';
import HomePage from './pages/HomePage';
import LifestylePage from './pages/LifestylePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PreparationPage from './pages/PreparationPage';
import WellnessPage from './pages/WellnessPage';
import WinterWeatherPage from './pages/WinterWeatherPage';

const LiveRadarPage = lazy(() => import('./pages/LiveRadarPage'));
const TravelPage = lazy(() => import('./pages/TravelPage'));

function RadarFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card>
        <div className="flex items-center gap-3 text-ink-muted" role="status">
          <RefreshCw
            className="h-5 w-5 animate-spin text-winter-blue"
            aria-hidden="true"
          />
          <span className="text-sm font-medium">Loading Live Weather Radar...</span>
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        {PAGES.map((page) => {
          let element = (
            <PlaceholderPage
              title={page.title}
              description={page.description}
              badge={page.badge}
              icon={page.icon}
              isHome={page.isHome}
            />
          );
          if (page.path === '/') {
            element = <HomePage />;
          } else if (page.path === '/about') {
            element = <AboutPage />;
          } else if (page.path === '/weather') {
            element = <WinterWeatherPage />;
          } else if (page.path === '/preparation') {
            element = <PreparationPage />;
          } else if (page.path === '/lifestyle') {
            element = <LifestylePage />;
          } else if (page.path === '/wellness') {
            element = <WellnessPage />;
          } else if (page.path === '/travel') {
            element = (
              <Suspense fallback={<RadarFallback />}>
                <TravelPage />
              </Suspense>
            );
          } else if (page.path === '/assistant') {
            element = <AssistantPage />;
          } else if (page.path === '/login') {
            element = <LoginPage />;
          } else if (page.path === '/account') {
            element = (
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            );
          } else if (page.path === '/radar') {
            element = (
              <Suspense fallback={<RadarFallback />}>
                <LiveRadarPage />
              </Suspense>
            );
          }
          return <Route key={page.path} path={page.path} element={element} />;
        })}
        <Route path="/character-preview" element={<CharacterPreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
