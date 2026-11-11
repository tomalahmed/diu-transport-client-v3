import { Link } from 'react-router';
import { Mail, Phone, MapPin } from 'lucide-react';

const logo = new URL('../../assets/logo.png', import.meta.url).href;

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-slate-950 px-4 py-12 text-slate-200">
      <div className="container-page">
        <div className="mb-8 grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img src={logo} alt="DIU Transport Logo" className="h-10 w-10 rounded-lg object-contain bg-white p-1" />
              <div>
                <p className="text-lg text-white">DIU Transport</p>
                <p className="text-xs text-slate-400">Smart campus transit platform</p>
              </div>
            </div>
            <p className="max-w-sm text-sm text-slate-400">
              Built for students, faculty, and staff to check routes, live movement, and transit policy in one place.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm uppercase tracking-wide text-slate-400">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { to: '/routes', label: 'Routes' },
                { to: '/tracking', label: 'Live Tracking' },
                { to: '/schedule', label: 'Schedule' },
                { to: '/drivers', label: 'Our Drivers' },
                { to: '/policy', label: 'Transport Policy' },
                { to: '/contact', label: 'Contact' }
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-slate-300 transition-colors hover:text-blue-300">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="border-t border-slate-800 pt-2">
                <Link to="/admin" className="text-sm text-slate-300 transition-colors hover:text-emerald-300">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm uppercase tracking-wide text-slate-400">Transport Office</h3>
            <ul className="space-y-3">
              <li className="flex items-center text-sm">
                <Mail className="mr-2 h-4 w-4 text-emerald-400" />
                <span>transport@diu.edu.bd</span>
              </li>
              <li className="flex items-center text-sm">
                <Phone className="mr-2 h-4 w-4 text-emerald-400" />
                <span>+880 1234 567 890</span>
              </li>
              <li className="flex items-center text-sm">
                <MapPin className="mr-2 h-4 w-4 text-emerald-400" />
                <span>DIU Campus, Dhaka</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          &copy; 2026 DIU Transport. All rights reserved.
        </div>
      </div>
    </footer>
  );
}