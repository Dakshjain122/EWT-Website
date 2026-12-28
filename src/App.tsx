import { Suspense, lazy } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import HomePage from '@/pages/HomePage';

const WorkHubPage = lazy(() => import('@/pages/WorkHubPage'));
const UpcomingEventsPage = lazy(() => import('@/pages/UpcomingEventsPage'));
const StoryDetailPage = lazy(() => import('@/pages/StoryDetailPage'));
const EpiphanyPage = lazy(() => import('@/pages/EpiphanyPage'));
const WadaPage = lazy(() => import('@/pages/WadaPage'));
const PassportPage = lazy(() => import('@/pages/PassportPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const JoinPage = lazy(() => import('@/pages/JoinPage'));
const MemberPortalPage = lazy(() => import('@/pages/MemberPortalPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const HIDE_BLANK_PAGE_ROUTES = new Set([
  '/',
  '/programmes',
  '/stories',
  '/calendar',
  '/upcoming',
  '/team',
  '/join',
  '/member',
  '/admin',
]);

function RouteFallback() {
  return (
    <div className="spread py-16" aria-busy="true">
      <Skeleton className="h-5 w-36 rounded-full bg-oat" />
      <Skeleton className="mt-5 h-12 w-2/3 rounded-[18px] bg-oat" />
      <Skeleton className="mt-6 h-48 w-full rounded-[28px] bg-oat" />
    </div>
  );
}

/** Persistent layout shell so the floating navbar and gliding tab pill never remount across routes. */
function LayoutRoute() {
  const { pathname } = useLocation();
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const hideBlankPage = HIDE_BLANK_PAGE_ROUTES.has(normalized);
  return (
    <Layout hideBlankPage={hideBlankPage}>
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/programmes" element={<WorkHubPage />} />
          <Route path="/stories" element={<WorkHubPage initialSection="process" />} />
          <Route path="/stories/:slug" element={<StoryDetailPage />} />
          <Route path="/calendar" element={<WorkHubPage initialSection="drops" />} />
          <Route path="/upcoming" element={<UpcomingEventsPage />} />
          <Route path="/epiphany" element={<EpiphanyPage />} />
          <Route path="/wada" element={<WadaPage />} />
          <Route path="/passport" element={<PassportPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/member" element={<MemberPortalPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
