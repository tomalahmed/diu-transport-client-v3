import { Outlet } from 'react-router';
import { BusAssistantChat } from '../components/BusAssistantChat';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ScrollToTop } from '../components/ScrollToTop';

/**
 * Public student/teacher portal shell.
 * Bus Assistant is mounted here (not in App) so login/register/admin never see it.
 * Page allowlist lives in `lib/assistantVisibility.ts` — see docs/BUS_ASSISTANT_UX.md.
 */
export function Root() {
  return (
    <div className="min-h-screen bg-transit-bg">
      <Navbar />
      <main className="pt-20">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTop />
      <BusAssistantChat />
    </div>
  );
}
