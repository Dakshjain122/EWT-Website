import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import HomePage from '@/pages/HomePage';

const ProgrammesPage = lazy(() => import('@/pages/ProgrammesPage'));
const StoriesPage = lazy(() => import('@/pages/StoriesPage'));
const StoryDetailPage = lazy(() => import('@/pages/StoryDetailPage'));
const CalendarPage = lazy(() => import('@/pages/CalendarPage'));
const EpiphanyPage = lazy(() => import('@/pages/EpiphanyPage'));
const WadaPage = lazy(() => import('@/pages/WadaPage'));
const PassportPage = lazy(() => import('@/pages/PassportPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const JoinPage = lazy(() => import('@/pages/JoinPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="spread py-16" aria-busy="true">
      <Skeleton className="h-5 w-36 rounded-full bg-oat" />
      <Skeleton className="mt-5 h-12 w-2/3 rounded-[18px] bg-oat" />
      <Skeleton className="mt-6 h-48 w-full rounded-[28px] bg-oat" />
    </div>
  );
}

function PageShell({
  children,
  hideBlankPage = false,
}: {
  children: React.ReactNode;
  hideBlankPage?: boolean;
}) {
  return (
    <Layout hideBlankPage={hideBlankPage}>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PageShell hideBlankPage><HomePage /></PageShell>} />
        <Route path="/programmes" element={<PageShell><ProgrammesPage /></PageShell>} />
        <Route path="/stories" element={<PageShell><StoriesPage /></PageShell>} />
        <Route path="/stories/:slug" element={<PageShell><StoryDetailPage /></PageShell>} />
        <Route path="/calendar" element={<PageShell><CalendarPage /></PageShell>} />
        <Route path="/epiphany" element={<PageShell><EpiphanyPage /></PageShell>} />
        <Route path="/wada" element={<PageShell><WadaPage /></PageShell>} />
        <Route path="/passport" element={<PageShell><PassportPage /></PageShell>} />
        <Route path="/about" element={<PageShell><AboutPage /></PageShell>} />
        <Route path="/team" element={<PageShell hideBlankPage><TeamPage /></PageShell>} />
        <Route path="/contact" element={<PageShell><ContactPage /></PageShell>} />
        <Route path="/join" element={<PageShell><JoinPage /></PageShell>} />
        <Route path="/admin" element={<PageShell hideBlankPage><AdminPage /></PageShell>} />
        <Route path="*" element={<PageShell><NotFoundPage /></PageShell>} />
      </Routes>
    </BrowserRouter>
  );
}
