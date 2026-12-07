import { Navigate, Outlet, useLocation } from 'react-router';
import { BusAssistantChat } from '../components/BusAssistantChat';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { RouteFade } from '../components/RouteFade';
import { ScrollToTop } from '../components/ScrollToTop';
import { useAuth } from '../context/AuthContext';

function needsProfile(pathname: string) {
  return pathname === '/tracking' || pathname === '/booking' || pathname === '/my-bookings';
}

/**
 * Public student/teacher portal shell.
 * Bus Assistant is mounted here (not in App) so login/register/admin never see it.
 * Page allowlist lives in `lib/assistantVisibility.ts` — see docs/BUS_ASSISTANT_UX.md.
 */
export function Root() {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (!loading && needsProfile(location.pathname) && user?.profileComplete === false) {
    return <Navigate to="/complete-profile" replace />;
  }

  return (
    <div className="min-h-screen bg-transit-bg">
      <Navbar />
      <main className="pt-20">
        <RouteFade>
          <Outlet />
        </RouteFade>
      </main>
      <Footer />
      <ScrollToTop />
      <BusAssistantChat />
    </div>
  );
}
