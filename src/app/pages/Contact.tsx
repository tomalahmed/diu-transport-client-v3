import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { apiPost } from '../lib/api';

const SUBJECTS = [
  'General Inquiry',
  'Route Information',
  'Schedule Query',
  'Lost and Found',
  'Complaint',
  'Suggestion',
];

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
    <div className="min-h-screen py-16">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-slate-900 md:text-5xl">Contact Us</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Have questions? We're here to help you with any transport-related queries
          </p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-2">
          <motion.div
            className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h2 className="mb-6 text-2xl text-slate-900">Send us a Message</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm text-slate-700">Full Name</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-700">Email Address</label>
                <input
                  type="email"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-700">Student ID (Optional)</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter your student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-700">Subject</label>
                <select
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                <label className="mb-2 block text-sm text-slate-700">Message</label>
                <textarea
                  rows={5}
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-700 text-white hover:bg-blue-800"
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
            >
              <h2 className="mb-6 text-2xl text-slate-900">Get in Touch</h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">
                    <MapPin className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-slate-900">Address</h3>
                    <p className="text-slate-600">
                      Transport Office<br />
                      Daffodil International University<br />
                      Ashulia, Savar, Dhaka-1342
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                    <Phone className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-slate-900">Phone</h3>
                    <p className="text-slate-600">
                      Hotline: +880 1234-567890<br />
                      Emergency: +880 1234-567891
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100">
                    <Mail className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-slate-900">Email</h3>
                    <p className="text-slate-600">
                      transport@diu.edu.bd<br />
                      support@diutransport.edu.bd
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
                    <Clock className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-lg text-slate-900">Office Hours</h3>
                    <p className="text-slate-600">
                      Sunday - Thursday: 9:00 AM - 5:00 PM<br />
                      Saturday: 9:00 AM - 1:00 PM<br />
                      Friday: Closed
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="rounded-xl border border-red-200 bg-red-50 p-8"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            >
              <h3 className="mb-4 text-2xl text-red-800">Emergency Contact</h3>
              <p className="mb-4 text-slate-700">
                For urgent matters or emergencies during bus operation, please call our 24/7 emergency hotline:
              </p>
              <div className="flex items-center gap-3 text-2xl text-red-700">
                <Phone className="h-6 w-6" />
                <span>+880 1234-567891</span>
              </div>
            </motion.div>

            <motion.div
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.3 }}
            >
              <div className="flex h-64 items-center justify-center bg-gradient-to-br from-blue-100 to-emerald-100">
                <div className="text-center">
                  <MapPin className="mx-auto mb-2 h-12 w-12 text-blue-600" />
                  <p className="text-slate-600">Map Location</p>
                  <p className="text-sm text-slate-500">DIU Ashulia Campus</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
