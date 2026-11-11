import { Link } from 'react-router';
import { MapPin, Route, Clock, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'motion/react';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-20 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.35),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.35),_transparent_30%)]" />
      <div className="container-page relative">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-4 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs uppercase tracking-wide text-blue-100">
            Campus transit made simple
          </p>
          <h1 className="text-4xl leading-tight md:text-6xl">
            DIU Transport for faster, safer daily commute
          </h1>
          <p className="mt-5 text-base text-slate-200 md:text-lg">
            Real-time bus visibility, reliable route schedules, and clear transport updates for students, faculty, and staff.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/tracking">
              <Button size="lg" className="bg-blue-600 text-white hover:bg-blue-700">
                <MapPin className="mr-1 h-5 w-5" />
                Track Live Bus
              </Button>
            </Link>
            <Link to="/routes">
              <Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
                <Route className="mr-1 h-5 w-5" />
                Browse Routes
              </Button>
            </Link>
          </div>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            { icon: Clock, title: 'On-time operations', text: 'Service windows and peak-hour coverage optimized for classes.' },
            { icon: Shield, title: 'Safer commuting', text: 'Monitored buses, trained operators, and policy-backed conduct.' },
            { icon: MapPin, title: 'Live movement updates', text: 'Know the bus location and ETA before reaching your stop.' }
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-white/15 bg-white/10 p-5">
              <item.icon className="mb-3 h-5 w-5 text-emerald-300" />
              <h3 className="text-base">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-200">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}