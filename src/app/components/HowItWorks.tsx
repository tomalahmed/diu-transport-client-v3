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
    numHover: 'group-hover:text-blue-100',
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
    numHover: 'group-hover:text-cyan-100',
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
    numHover: 'group-hover:text-indigo-100',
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
    numHover: 'group-hover:text-emerald-100',
  },
];

export function HowItWorks() {
  return (
    <section className="border-y border-slate-200/70 bg-white py-24" id="how-it-works">
      <div className="container-page">
        <motion.div
          className="mx-auto mb-16 max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1.5 text-xs font-bold tracking-widest text-cyan-600 uppercase">
            Seamless 4-Step Flow
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">How It Works</h2>
          <p className="mt-2 text-base text-slate-600">
            Get to and from DIU Daffodil Smart City in four simple steps
          </p>
        </motion.div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                className={`group relative rounded-2xl border border-slate-200/80 bg-slate-50/80 p-6 transition duration-300 hover:bg-white ${step.borderHover}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
              >
                <span
                  className={`absolute top-4 right-5 font-mono text-4xl font-black text-slate-200/80 transition-colors ${step.numHover}`}
                >
                  {step.step}
                </span>
                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md transition-transform group-hover:scale-105 ${step.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-200/60 pt-4 text-xs font-medium text-slate-500">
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
