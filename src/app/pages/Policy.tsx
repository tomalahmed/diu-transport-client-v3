import { motion } from 'motion/react';
import { Shield, CheckCircle, AlertTriangle, FileText } from 'lucide-react';

const policies = [
  {
    title: 'Eligibility',
    items: [
      'Transport service is available for all registered students and faculty members',
      'Valid university ID card must be presented to board the bus',
      'Students must register for transport service at the beginning of each semester',
    ],
  },
  {
    title: 'Timings & Schedule',
    items: [
      'Buses operate from 7:00 AM to 9:00 PM on weekdays',
      'Weekend service available from 8:00 AM to 8:00 PM',
      'Students must arrive at bus stops 5 minutes before scheduled departure',
      'Delays due to traffic may occur; check live tracking for real-time updates',
    ],
  },
  {
    title: 'Conduct & Behavior',
    items: [
      'Maintain discipline and orderly behavior while boarding and traveling',
      'Smoking, consumption of food/beverages is strictly prohibited',
      'Use of earphones while listening to music is recommended to avoid disturbance',
      'Respect fellow passengers and cooperate with the bus staff',
      'Keep the bus clean and dispose of waste properly',
    ],
  },
  {
    title: 'Safety & Security',
    items: [
      'Seat belts must be worn at all times during travel',
      'Emergency exits and safety equipment locations should be noted',
      'Report any suspicious activity to the driver or transport office immediately',
      'Do not distract the driver while the bus is in motion',
      'Follow all safety instructions provided by the transport staff',
    ],
  },
  {
    title: 'Baggage & Belongings',
    items: [
      'Only one bag per passenger is allowed',
      'Bags must be kept in designated storage areas or on your lap',
      'University is not responsible for lost or damaged personal belongings',
      'Do not leave valuable items unattended',
    ],
  },
  {
    title: 'Route & Stops',
    items: [
      'Buses will only stop at designated bus stops',
      'Route changes will be notified through official channels',
      'Students must board buses assigned to their registered route',
      'Boarding or alighting between stops is not permitted',
    ],
  },
  {
    title: 'Fees & Payment',
    items: [
      'Transport fee is included in semester fees for registered students',
      'Late payment may result in suspension of transport service',
      'Refunds are not provided for unused transport services',
    ],
  },
  {
    title: 'Cancellations & Emergencies',
    items: [
      'In case of vehicle breakdown, alternate arrangements will be made',
      'Service cancellations due to emergencies will be notified via SMS/email',
      'Contact transport office hotline for emergency assistance',
    ],
  },
  {
    title: 'Disciplinary Actions',
    items: [
      'Violation of transport rules may lead to suspension of service',
      'Repeated violations may result in permanent ban from transport service',
      'Damages to university property will be charged to the student',
      'Misconduct will be reported to university administration',
    ],
  },
];

export function Policy() {
  return (
    <div className="min-h-screen bg-transit-bg py-16 text-transit-on-surface">
      <div className="page-stage container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-4 flex items-center justify-center gap-3">
            <Shield className="h-10 w-10 text-transit-primary" />
            <h1 className="text-4xl text-transit-on-surface md:text-5xl">Transport Policy</h1>
          </div>
          <p className="mx-auto max-w-3xl text-transit-on-surface-variant">
            Please read and follow these guidelines for safe and efficient transport services
          </p>
        </motion.div>

        <motion.div
          className="mb-8 rounded-xl border border-amber-500/30 bg-amber-50 p-6 dark:bg-amber-500/10"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 h-6 w-6 flex-shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <h3 className="mb-2 text-lg text-amber-900 dark:text-amber-200">Important Notice</h3>
              <p className="text-transit-on-surface-variant">
                All students and staff using DIU transport services must comply with these policies. Non-compliance may
                result in suspension or termination of transport privileges. The university reserves the right to modify
                these policies at any time.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          {policies.map((section, index) => (
            <motion.div
              key={index}
              className="rounded-xl border border-transit-outline-variant/40 bg-transit-surface p-6 shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-transit-primary/10">
                  <FileText className="h-5 w-5 text-transit-primary" />
                </div>
                <h2 className="text-xl text-transit-on-surface">{section.title}</h2>
              </div>

              <ul className="space-y-3">
                {section.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-transit-on-surface-variant">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-12 rounded-xl bg-transit-inverse p-8 text-transit-inverse-on"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.3 }}
        >
          <h2 className="mb-4 text-center text-2xl text-transit-inverse-on">Need Assistance?</h2>
          <p className="mb-6 text-center text-transit-inverse-on/70">
            For any queries or concerns regarding transport policies, please contact:
          </p>
          <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
            <div className="rounded-lg bg-white/10 p-4">
              <div className="mb-1 text-sm text-transit-inverse-on/60">Transport Office</div>
              <div className="text-lg text-transit-inverse-on">transport@diu.edu.bd</div>
            </div>
            <div className="rounded-lg bg-white/10 p-4">
              <div className="mb-1 text-sm text-transit-inverse-on/60">Emergency Hotline</div>
              <div className="text-lg text-transit-inverse-on">+880 1234-567890</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.4 }}
        >
          <button className="inline-flex items-center gap-2 rounded-lg border-2 border-transit-primary bg-transit-surface px-6 py-3 text-transit-primary transition-colors hover:bg-transit-surface-high">
            <FileText className="h-5 w-5" />
            Download Policy PDF
          </button>
        </motion.div>
      </div>
    </div>
  );
}
