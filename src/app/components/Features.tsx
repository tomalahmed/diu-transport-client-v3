import { Bus, MapPin, Clock, Bell, Route, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const features = [
  {
    icon: Bus,
    title: 'Structured Route Coverage',
    description: 'Clear route maps with stop sequences and operating windows for each service line.',
    color: 'text-blue-700'
  },
  {
    icon: MapPin,
    title: 'Live Bus Tracking',
    description: 'Monitor active buses and check next-stop ETA before leaving for the station.',
    color: 'text-emerald-600'
  },
  {
    icon: Clock,
    title: 'Reliable Schedule View',
    description: 'Weekday and weekend schedules are grouped for quick and accurate planning.',
    color: 'text-cyan-700'
  },
  {
    icon: Bell,
    title: 'Service Announcements',
    description: 'Operational advisories and route updates are surfaced in one dashboard.',
    color: 'text-indigo-600'
  },
  {
    icon: Route,
    title: 'Stop-to-Stop Visibility',
    description: 'See current, next, and terminal stops to understand trip progress at a glance.',
    color: 'text-violet-700'
  },
  {
    icon: Shield,
    title: 'Policy-Driven Safety',
    description: 'Travel rules, conduct expectations, and emergency contacts are easy to access.',
    color: 'text-rose-600'
  }
];

export function Features() {
  return (
    <section className="bg-white py-20">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="text-3xl text-slate-900 md:text-4xl">Everything needed for daily transport</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            A complete student-first transport portal with route intelligence, live status, and standardized policy support.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
              >
                <Card className="h-full border-slate-200/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
                      <Icon className={`h-5 w-5 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-slate-900">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-slate-600">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}