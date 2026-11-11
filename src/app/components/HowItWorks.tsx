import { Search, MapPin, Bus, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const steps = [
  {
    icon: Search,
    title: 'Select Your Route',
    description: 'Choose your destination and view available bus routes',
    step: '01'
  },
  {
    icon: MapPin,
    title: 'Track in Real-Time',
    description: 'See your bus location live on the map',
    step: '02'
  },
  {
    icon: Bus,
    title: 'Board Your Bus',
    description: 'Get notified when your bus arrives at your stop',
    step: '03'
  },
  {
    icon: CheckCircle,
    title: 'Reach Your Destination',
    description: 'Enjoy a comfortable and timely journey',
    step: '04'
  }
];

export function HowItWorks() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="text-3xl text-slate-900 md:text-4xl">How it works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Get started with DIU Transport in four simple steps
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                className="relative rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
              >
                <div className="absolute right-4 top-4 text-4xl text-slate-100">
                  {step.step}
                </div>

                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="mb-2 text-lg text-slate-900">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}