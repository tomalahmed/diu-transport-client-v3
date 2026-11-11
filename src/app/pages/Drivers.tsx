import { motion } from 'motion/react';
import { User, Phone, MapPin, Award, Clock, Shield } from 'lucide-react';

const drivers = [
  {
    id: 1,
    name: 'Md. Abdul Karim',
    phone: '+880 1711-234567',
    route: 'Route 1: Ashulia ↔ Dhanmondi',
    experience: '15 years',
    license: 'DL-123456',
    photo: 'AK',
  },
  {
    id: 2,
    name: 'Mohammad Ali Hossain',
    phone: '+880 1712-345678',
    route: 'Route 2: Ashulia ↔ Uttara',
    experience: '12 years',
    license: 'DL-234567',
    photo: 'AH',
  },
  {
    id: 3,
    name: 'Md. Shahidul Islam',
    phone: '+880 1713-456789',
    route: 'Route 3: Ashulia ↔ Mirpur',
    experience: '18 years',
    license: 'DL-345678',
    photo: 'SI',
  },
  {
    id: 4,
    name: 'Kamal Uddin Ahmed',
    phone: '+880 1714-567890',
    route: 'Route 4: Ashulia ↔ Mohakhali',
    experience: '10 years',
    license: 'DL-456789',
    photo: 'KA',
  },
  {
    id: 5,
    name: 'Md. Rafiqul Islam',
    phone: '+880 1715-678901',
    route: 'Route 1: Ashulia ↔ Dhanmondi',
    experience: '14 years',
    license: 'DL-567890',
    photo: 'RI',
  },
  {
    id: 6,
    name: 'Jahangir Alam',
    phone: '+880 1716-789012',
    route: 'Route 2: Ashulia ↔ Uttara',
    experience: '16 years',
    license: 'DL-678901',
    photo: 'JA',
  },
  {
    id: 7,
    name: 'Md. Habibur Rahman',
    phone: '+880 1717-890123',
    route: 'Route 3: Ashulia ↔ Mirpur',
    experience: '11 years',
    license: 'DL-789012',
    photo: 'HR',
  },
  {
    id: 8,
    name: 'Saidur Rahman',
    phone: '+880 1718-901234',
    route: 'Route 4: Ashulia ↔ Mohakhali',
    experience: '13 years',
    license: 'DL-890123',
    photo: 'SR',
  },
];

const supervisors = [
  {
    name: 'Md. Nurul Islam',
    position: 'Transport Supervisor',
    phone: '+880 1719-012345',
    email: 'nurul@diu.edu.bd',
    office: 'Transport Office, Main Campus',
  },
  {
    name: 'Kamal Hossain',
    position: 'Assistant Transport Manager',
    phone: '+880 1720-123456',
    email: 'kamal@diu.edu.bd',
    office: 'Transport Office, Main Campus',
  },
];

export function Drivers() {
  return (
    <div className="min-h-screen py-16">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-slate-900 md:text-5xl">Our Drivers</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Meet our professional and experienced drivers committed to your safe journey
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {drivers.map((driver, index) => (
            <motion.div
              key={driver.id}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
            >
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 text-2xl text-white">
                {driver.photo}
              </div>

              <h3 className="mb-4 text-center text-lg text-slate-900">{driver.name}</h3>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                  <a href={`tel:${driver.phone}`} className="text-slate-700 hover:text-blue-700">
                    {driver.phone}
                  </a>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                  <span className="text-slate-700">{driver.route}</span>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-600" />
                  <span className="text-slate-700">{driver.experience} experience</span>
                </div>

                <div className="flex items-start gap-2">
                  <Award className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                  <span className="text-slate-700">License: {driver.license}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <h2 className="mb-8 text-center text-2xl text-slate-900">Transport Supervisors</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {supervisors.map((supervisor, index) => (
              <motion.div
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.25 + index * 0.08 }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 text-xl text-white">
                    {supervisor.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1 text-lg text-slate-900">{supervisor.name}</h3>
                    <p className="mb-3 text-sm text-slate-600">{supervisor.position}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-emerald-600" />
                        <a href={`tel:${supervisor.phone}`} className="text-slate-700 hover:text-blue-700">
                          {supervisor.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-blue-600" />
                        <a href={`mailto:${supervisor.email}`} className="text-slate-700 hover:text-blue-700">
                          {supervisor.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-indigo-600" />
                        <span className="text-slate-700">{supervisor.office}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="rounded-xl border border-red-200 bg-red-50 p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.35 }}
        >
          <h3 className="mb-4 text-center text-2xl text-red-800">Emergency Transport Contact</h3>
          <div className="text-center">
            <p className="mb-4 text-slate-700">
              For urgent transport-related matters or emergencies during operation hours:
            </p>
            <div className="flex items-center justify-center gap-3 text-2xl text-red-700">
              <Phone className="h-6 w-6" />
              <a href="tel:+8801234567891" className="hover:text-red-800">+880 1234-567891</a>
            </div>
            <p className="mt-4 text-sm text-slate-600">Available 24/7 during operational days</p>
          </div>
        </motion.div>

        <motion.div
          className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.45 }}
        >
          <p className="text-center text-slate-700">
            <strong>Note:</strong> All our drivers are professionally trained, licensed, and verified.
            They undergo regular health checkups and safety training to ensure your safe journey.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
