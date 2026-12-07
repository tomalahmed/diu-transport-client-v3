import { Check, GraduationCap, QrCode, SatelliteDish, Search } from 'lucide-react';
import { motion } from 'motion/react';

const steps = [
  {
    step: '01',
    icon: Search,
    title: 'Select Your Route',
    description:
      'Choose from major Dhaka corridors serving Daffodil Smart City — Uttara, Dhanmondi, Mirpur, Motijheel, and more.',
    meta: 'Campus corridor map',
    iconBg: 'bg-blue-600',
    borderHover: 'hover:border-blue-500/40',
    numHover: 'group-hover:text-blue-100 dark:group-hover:text-blue-400/40',
  },
  {
    step: '02',
    icon: SatelliteDish,
    title: 'Track in Real-Time',
    description:
      'Inspect vehicle movement, next-stop ETA, and seat occupancy before walking to your pick-up spot.',
    meta: 'Live GPS updates',
    iconBg: 'bg-cyan-600',
    borderHover: 'hover:border-cyan-500/40',
    numHover: 'group-hover:text-cyan-100 dark:group-hover:text-cyan-400/40',
  },
  {
    step: '03',
    icon: QrCode,
    title: 'Scan & Board Easily',
    description:
      'Show your digital boarding pass from My Bookings at the gate for quick verification — free reservations, no payment.',
    meta: 'Contactless boarding pass',
    iconBg: 'bg-indigo-600',
    borderHover: 'hover:border-indigo-500/40',
    numHover: 'group-hover:text-indigo-100 dark:group-hover:text-indigo-400/40',
  },
  {
    step: '04',
    icon: GraduationCap,
    title: 'Arrive on Campus',
    description:
      'Disembark at Daffodil Smart City ready for lectures and labs — with alerts if your shuttle is approaching.',
    meta: 'Zero-hassle commute',
    iconBg: 'bg-emerald-600',
    borderHover: 'hover:border-emerald-500/40',
    numHover: 'group-hover:text-emerald-100 dark:group-hover:text-emerald-400/40',
  },
];

export function HowItWorks() {
  return (
    <section className="border-y border-transit-outline-variant/40 bg-transit-surface py-24" id="how-it-works">
      <div className="container-page">
        <motion.div
          className="mx-auto mb-16 max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1.5 text-xs font-bold tracking-widest text-cyan-600 uppercase dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-400">
            Seamless 4-Step Flow
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-transit-on-surface sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-2 text-base text-transit-on-surface-variant">
            Get to and from DIU Daffodil Smart City in four simple steps
          </p>
        </motion.div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                className={`group relative rounded-2xl border border-transit-outline-variant/40 bg-transit-surface-low/80 p-6 transition duration-300 hover:bg-transit-surface ${step.borderHover}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -6 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
              >
                <span
                  className={`absolute top-4 right-5 font-mono text-4xl font-black text-transit-outline-variant/50 transition-colors ${step.numHover}`}
                >
                  {step.step}
                </span>
                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md transition-transform group-hover:scale-105 ${step.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-transit-on-surface">{step.title}</h3>
                <p className="text-sm leading-relaxed text-transit-on-surface-variant">{step.description}</p>
                <div className="mt-4 flex items-center gap-2 border-t border-transit-outline-variant/40 pt-4 text-xs font-medium text-transit-on-surface-variant">
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{step.meta}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
