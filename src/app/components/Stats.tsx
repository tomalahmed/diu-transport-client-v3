import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp } from 'lucide-react';

const statsBg = new URL('../../assets/bg.png', import.meta.url).href;

const stats = [
  { value: '50+', label: 'Active Buses' },
  { value: '15+', label: 'Routes' },
  { value: '10K+', label: 'Daily Riders' },
  { value: '99%', label: 'On-Time Rate' }
];

export function Stats() {
  return (
    <section
      className="relative overflow-hidden py-16 text-white"
      style={{
        backgroundImage: `url(${statsBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 via-blue-800/80 to-emerald-700/80" />
      <div className="container-page relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="rounded-xl border border-white/20 bg-white/10 p-5 text-center backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <motion.div
                className="mb-2 text-4xl md:text-5xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.08 + 0.2 }}
              >
                {stat.value}
              </motion.div>
              <div className="flex items-center justify-center gap-1 text-sm text-white/90 md:text-base">
                <span>{stat.label}</span>
                <TrendingUp className="h-4 w-4 opacity-70" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}