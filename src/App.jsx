/**
 * @module App
 * The app shell: top bar, routed page, footer, storage notice and the
 * floating branding banner on every page.
 */
import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './app/AppContext.jsx';
import AppRoutes from './app/routes.jsx';
import TopBar from './components/layout/TopBar.jsx';
import Footer from './components/layout/Footer.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import CMFloatAd from './cmFloatAd.jsx';

/**
 * Layout inside the router, so it can react to navigation.
 * @returns {JSX.Element}
 */
function Shell() {
  const { persistent, refreshTeacher } = useApp();
  const location = useLocation();
  const ide = location.pathname === '/build' || /^\/challenges\/.+/.test(location.pathname);

  useEffect(() => { refreshTeacher(); }, [location.search, refreshTeacher]);

  return (
    <div className={`app${ide ? ' app--ide' : ''}`}>
      <TopBar />
      {!persistent && (
        <p className="storage-notice" role="status">
          This browser is blocking storage, so your progress will be lost when you close the tab. Export your projects to keep them.
        </p>
      )}
      <main id="main" className="app-main" tabIndex={-1}>
        <AppRoutes />
      </main>
      {!ide && <Footer />}
      <CMFloatAd />
    </div>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
