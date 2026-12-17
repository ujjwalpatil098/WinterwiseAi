import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import PlaceholderPage from './components/PlaceholderPage';
import { PAGES } from './config/pages';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import WinterWeatherPage from './pages/WinterWeatherPage';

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
          } else if (page.path === '/weather') {
            element = <WinterWeatherPage />;
          }
          return <Route key={page.path} path={page.path} element={element} />;
        })}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
