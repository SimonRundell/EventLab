/**
 * @module app/routes
 * Route table. The dev self-test page is only included in development
 * builds (import.meta.env.DEV), so it is left out of production bundles.
 */
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import LearnPage from '../pages/LearnPage.jsx';
import LessonPage from '../pages/LessonPage.jsx';
import BuildPage from '../pages/BuildPage.jsx';
import ChallengesPage from '../pages/ChallengesPage.jsx';
import ChallengePage from '../pages/ChallengePage.jsx';
import ReportPage from '../pages/ReportPage.jsx';
import HelpPage from '../pages/HelpPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

const DevSelfTestPage = import.meta.env.DEV ? lazy(() => import('../pages/DevSelfTestPage.jsx')) : null;

/**
 * @returns {JSX.Element}
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/learn" element={<LearnPage />} />
      <Route path="/learn/:lessonId" element={<LessonPage />} />
      <Route path="/build" element={<BuildPage />} />
      <Route path="/challenges" element={<ChallengesPage />} />
      <Route path="/challenges/:id" element={<ChallengePage />} />
      <Route path="/report" element={<ReportPage />} />
      <Route path="/help" element={<HelpPage />} />
      {DevSelfTestPage && (
        <Route path="/dev/selftest" element={<Suspense fallback={<p className="page">Loading...</p>}><DevSelfTestPage /></Suspense>} />
      )}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
