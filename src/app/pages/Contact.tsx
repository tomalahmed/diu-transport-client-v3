import { useEffect, useState, type FormEvent } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import L from 'leaflet';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { apiPost } from '../lib/api';
import 'leaflet/dist/leaflet.css';

const SUBJECTS = [
  'General Inquiry',
  'Route Information',
  'Schedule Query',
  'Lost and Found',
  'Complaint',
  'Suggestion',
];

/** DIU Daffodil Smart City / Ashulia Permanent Campus */
const DIU_ASHULIA: [number, number] = [23.8766, 90.3209];

const MAP_TILES = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const campusIcon = L.divIcon({
  className: '',
  html: '<div style="background:#1d4ed8;color:white;border-radius:9999px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);font-size:16px">📍</div>',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34],
});

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-4 py-3 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 transition-all focus:outline-none focus:ring-2 focus:ring-transit-primary';

function MapInvalidateSize() {
  const map = useMap();

  useEffect(() => {
    const id = window.setTimeout(() => map.invalidateSize(), 80);
    return () => window.clearTimeout(id);
  }, [map]);

  return null;
}

export function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await apiPost('/contact', { name, email, studentId, subject, message });
      toast.success('Message sent successfully');
      setName('');
      setEmail('');
      setStudentId('');
      setSubject(SUBJECTS[0]);
      setMessage('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-transit-bg py-16 text-transit-on-surface">
      <div className="page-stage container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-transit-on-surface md:text-5xl">Contact Us</h1>
          <p className="mx-auto mt-4 max-w-2xl text-transit-on-surface-variant">
            Have questions? We're here to help you with any transport-related queries
          </p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-2">
          <motion.div
            className="rounded-xl border border-transit-outline-variant/40 bg-transit-surface p-8 shadow-sm"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h2 className="mb-6 text-2xl text-transit-on-surface">Send us a Message</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm text-transit-on-surface-variant">Full Name</label>
                <input
                  type="text"
                  className={fieldClass}
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-transit-on-surface-variant">Email Address</label>
                <input
                  type="email"
                  className={fieldClass}
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-transit-on-surface-variant">Student ID (Optional)</label>
                <input
                  type="text"
                  className={fieldClass}
                  placeholder="Enter your student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-transit-on-surface-variant">Subject</label>
                <select
                  className={fieldClass}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {SUBJECTS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-transit-on-surface-variant">Message</label>
                <textarea
                  rows={5}
                  className={`${fieldClass} resize-none`}
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              className="rounded-xl border border-transit-outline-variant/40 bg-transit-surface p-8 shadow-sm"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
            >
              <h2 className="mb-6 text-2xl text-transit-on-surface">Get in Touch</h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-transit-primary/10">
                    <MapPin className="h-6 w-6 text-transit-primary" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-transit-on-surface">Address</h3>
                    <p className="text-transit-on-surface-variant">
                      Transport Office<br />
                      Daffodil International University<br />
                      Ashulia, Savar, Dhaka-1342
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
                    <Phone className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-transit-on-surface">Phone</h3>
                    <p className="text-transit-on-surface-variant">
                      Hotline: +880 1234-567890<br />
                      Emergency: +880 1234-567891
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/15">
                    <Mail className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-transit-on-surface">Email</h3>
                    <p className="text-transit-on-surface-variant">
                      transport@diu.edu.bd<br />
                      support@diutransport.edu.bd
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-amber-500/15">
                    <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-transit-on-surface">Office Hours</h3>
                    <p className="text-transit-on-surface-variant">
                      Sunday - Thursday: 9:00 AM - 5:00 PM<br />
                      Saturday: 9:00 AM - 1:00 PM<br />
                      Friday: Closed
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="rounded-xl border border-transit-error/30 bg-red-50 p-8 dark:bg-transit-error/10"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            >
              <h3 className="mb-4 text-2xl text-transit-error">Emergency Contact</h3>
              <p className="mb-4 text-transit-on-surface-variant">
                For urgent matters or emergencies during bus operation, please call our 24/7 emergency hotline:
              </p>
              <div className="flex items-center gap-3 text-2xl text-transit-error">
                <Phone className="h-6 w-6" />
                <span>+880 1234-567891</span>
              </div>
            </motion.div>

            <motion.div
              className="overflow-hidden rounded-xl border border-transit-outline-variant/40 bg-transit-surface"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.3 }}
            >
              <div className="border-b border-transit-outline-variant/30 px-4 py-3">
                <p className="text-sm font-semibold text-transit-on-surface">DIU Ashulia Campus</p>
                <p className="text-xs text-transit-on-surface-variant">
                  Transport Office · Daffodil Smart City
                </p>
              </div>
              <div className="h-64 w-full [&_.leaflet-pane]:!z-[1] [&_.leaflet-control]:!z-[2]">
                <MapContainer
                  center={DIU_ASHULIA}
                  zoom={16}
                  className="h-full w-full bg-transit-surface-low"
                  scrollWheelZoom={false}
                >
                  <MapInvalidateSize />
                  <TileLayer attribution={MAP_TILES.attribution} url={MAP_TILES.url} />
                  <Marker position={DIU_ASHULIA} icon={campusIcon}>
                    <Popup>
                      <strong>DIU Ashulia Campus</strong>
                      <br />
                      Transport Office, Admin Block
                      <br />
                      Daffodil International University
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
