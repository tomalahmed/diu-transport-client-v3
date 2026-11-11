import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { MapPin, Clock, Users, Navigation } from 'lucide-react';
import { Button } from '../components/ui/button';
import { apiGet } from '../lib/api';
import type { RouteItem } from '../lib/types';

export function Routes() {
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadRoutes() {
      try {
        setLoading(true);
        const data = await apiGet<RouteItem[]>('/routes');

        if (isMounted) {
          setRoutes(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load routes');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRoutes();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen py-16">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-slate-900 md:text-5xl">Bus Routes</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Explore all available bus routes connecting Ashulia Campus with different areas of Dhaka
          </p>
        </motion.div>

        {loading && <p className="text-center text-slate-600">Loading routes...</p>}
        {error && <p className="text-center text-red-600">{error}</p>}

        <div className="space-y-6">
          {routes.map((route, index) => (
            <motion.div
              key={route.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-lg"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <div
                    className={`mb-3 inline-block rounded-full bg-gradient-to-r px-3 py-1 text-xs text-white ${route.color}`}
                  >
                    Route {route.id}
                  </div>
                  <h3 className="mb-3 text-xl text-slate-900">{route.name}</h3>

                  <div className="mb-4 flex items-start gap-3">
                    <Navigation className="mt-1 h-5 w-5 flex-shrink-0 text-blue-600" />
                    <div className="flex flex-wrap gap-2">
                      {route.stops.map((stop, idx) => (
                        <span key={idx} className="text-sm text-slate-600">
                          {stop}
                          {idx < route.stops.length - 1 && ' →'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blue-600" />
                      <span>{route.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      <span>{route.frequency}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-indigo-600" />
                      <span>{route.capacity}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:w-48">
                  <Link to="/tracking">
                    <Button className="w-full bg-blue-700 text-white hover:bg-blue-800">
                      <MapPin className="mr-2 h-4 w-4" />
                      Track Live
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-10 rounded-xl border border-blue-100 bg-blue-50 p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <h3 className="text-center text-xl text-blue-800">Need help with route selection?</h3>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-700">
            For any queries regarding routes or schedules, please contact our transport office at
            <span className="text-blue-700"> transport@diu.edu.bd</span> or call
            <span className="text-blue-700"> +880 1234-567890</span>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
