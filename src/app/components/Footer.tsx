import { Link } from 'react-router';
import { Clock, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-14 w-full bg-transit-inverse text-transit-inverse-on">
      <div className="container-transit py-14">
        <div className="mb-9 grid grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-transit-primary-container shadow-[0_0_12px_2px_rgba(29,78,216,0.45)]" />
              <span className="text-lg font-semibold tracking-tight text-transit-inverse-on">DIU Transport</span>
            </div>
            <p className="max-w-sm text-xs text-transit-surface-highest">
              Unified smart fleet intelligence connecting Daffodil Smart City (Ashulia) to metropolitan transport
              corridors with precision and student safety.
            </p>
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed-dim opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-tertiary-fixed-dim" />
              </span>
              <span className="font-label-caps uppercase tracking-wide text-transit-tertiary-fixed">
                All systems operational
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label-caps mb-1 uppercase tracking-wider text-transit-surface-highest">
              Corridor Services
            </span>
            {[
              { to: '/routes', label: 'Campus Express Routes' },
              { to: '/tracking', label: 'Fleet Telemetry & GPS' },
              { to: '/schedule', label: 'Peak & Off-Peak Schedules' },
              { to: '/booking', label: 'Reserved Seat Dispatch' },
              { to: '/policy', label: 'Passenger Code & Policy' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm text-transit-surface-highest transition-colors hover:text-transit-inverse-on"
              >
                {link.label}
              </Link>
            ))}
            <Link to="/admin" className="text-sm text-transit-secondary-container transition-colors hover:text-white">
              Admin Panel
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label-caps mb-1 uppercase tracking-wider text-transit-surface-highest">
              Transit Support
            </span>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-transit-secondary-container" />
              <span className="text-xs text-transit-surface-highest">
                Main Terminal, Ground Floor, Admin Block, DSC, Ashulia, Dhaka
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 shrink-0 text-transit-secondary-container" />
              <span className="text-xs text-transit-surface-highest">Sat – Thu: 06:30 AM – 09:30 PM</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 shrink-0 text-transit-secondary-container" />
              <span className="text-xs text-transit-surface-highest">transport@daffodilvarsity.edu.bd</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label-caps mb-1 uppercase tracking-wider text-transit-surface-highest">
              Emergency Hotline
            </span>
            <div className="flex flex-col gap-1 rounded-xl bg-white/5 p-4 backdrop-blur-md">
              <span className="text-lg font-bold tracking-tight text-transit-secondary-container">
                +880 1234 567 890
              </span>
              <span className="text-xs text-transit-surface-highest">
                24/7 Rapid Incident Command & Road Breakdown Assist
              </span>
            </div>
            <span className="font-label-caps text-transit-surface-highest">Security Command Desk: Ext 9901</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs text-transit-surface-highest sm:flex-row">
          <p>© 2026 Daffodil International University. Transport Operations & Intelligence Division.</p>
          <div className="flex items-center gap-6">
            <Link to="/policy" className="transition-colors hover:text-transit-inverse-on">
              Safety Protocol
            </Link>
            <span className="text-transit-outline-variant">•</span>
            <Link to="/policy" className="transition-colors hover:text-transit-inverse-on">
              Privacy Statement
            </Link>
            <span className="text-transit-outline-variant">•</span>
            <Link to="/drivers" className="transition-colors hover:text-transit-inverse-on">
              Driver Standards
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
