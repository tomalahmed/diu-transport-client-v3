import { motion } from 'motion/react';
import { Settings as SettingsIcon, Bell, Lock, Database, Mail } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { adminFieldClass, adminLabelClass } from '../ui';

const notificationItems = [
  { label: 'Email Notifications', description: 'Receive email alerts for important events' },
  { label: 'SMS Notifications', description: 'Get SMS alerts for critical updates' },
  { label: 'Push Notifications', description: 'Browser notifications for real-time updates' },
  { label: 'Delay Alerts', description: 'Notify users about bus delays' },
  { label: 'Maintenance Alerts', description: 'Send alerts about scheduled maintenance' },
];

const toggleTrackClass =
  "relative h-6 w-11 rounded-full bg-transit-surface-high after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-transit-outline-variant/40 after:bg-transit-surface after:transition-all after:content-[''] peer-checked:bg-transit-primary peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-transit-primary/30";

function SettingsToggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="relative inline-flex cursor-not-allowed items-center opacity-60">
      <input type="checkbox" className="peer sr-only" defaultChecked={defaultChecked} disabled />
      <div className={toggleTrackClass} />
    </label>
  );
}

export function Settings() {
  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="OPS / CONFIG"
        title="Settings"
        description="Preview only — settings persistence is coming soon"
      />

      <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
        These controls are not wired to the API yet. Changes will not be saved.
      </div>

      <div className="pointer-events-none space-y-6 opacity-80">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <AdminCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-transit-primary/10">
                <SettingsIcon className="h-5 w-5 text-transit-primary" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">General Settings</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className={adminLabelClass}>System Name</label>
                <input type="text" className={adminFieldClass} defaultValue="DIU Transport" disabled />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Default Language</label>
                  <select className={adminFieldClass} disabled>
                    <option>English</option>
                    <option>বাংলা</option>
                  </select>
                </div>
                <div>
                  <label className={adminLabelClass}>Timezone</label>
                  <select className={adminFieldClass} disabled>
                    <option>Asia/Dhaka (GMT+6)</option>
                  </select>
                </div>
              </div>
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <AdminCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <Bell className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Notification Settings</h2>
            </div>

            <div className="space-y-4">
              {notificationItems.map((item, index) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between border-b border-transit-outline-variant/30 py-3 last:border-0"
                >
                  <div>
                    <div className="text-sm text-transit-on-surface">{item.label}</div>
                    <div className="text-xs text-transit-on-surface-variant">{item.description}</div>
                  </div>
                  <SettingsToggle defaultChecked={index < 3} />
                </div>
              ))}
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AdminCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
                <Lock className="h-5 w-5 text-sky-600 dark:text-sky-300" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Security Settings</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className={adminLabelClass}>Change Password</label>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    type="password"
                    className={adminFieldClass}
                    placeholder="New Password"
                    disabled
                  />
                  <input
                    type="password"
                    className={adminFieldClass}
                    placeholder="Confirm Password"
                    disabled
                  />
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-transit-outline-variant/30 py-3">
                <div>
                  <div className="text-sm text-transit-on-surface">Two-Factor Authentication</div>
                  <div className="text-xs text-transit-on-surface-variant">
                    Add an extra layer of security
                  </div>
                </div>
                <SettingsToggle />
              </div>
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <AdminCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
                <Database className="h-5 w-5 text-amber-600 dark:text-amber-300" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">System Configuration</h2>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Max Passengers Per Bus</label>
                  <input type="number" className={adminFieldClass} defaultValue="50" disabled />
                </div>
                <div>
                  <label className={adminLabelClass}>Default Frequency (mins)</label>
                  <input type="number" className={adminFieldClass} defaultValue="20" disabled />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Operating Start Time</label>
                  <input type="time" className={adminFieldClass} defaultValue="07:00" disabled />
                </div>
                <div>
                  <label className={adminLabelClass}>Operating End Time</label>
                  <input type="time" className={adminFieldClass} defaultValue="21:00" disabled />
                </div>
              </div>
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <AdminCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
                <Mail className="h-5 w-5 text-red-600 dark:text-red-300" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Email Configuration</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className={adminLabelClass}>SMTP Server</label>
                <input
                  type="text"
                  className={adminFieldClass}
                  placeholder="smtp.example.com"
                  disabled
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Port</label>
                  <input type="number" className={adminFieldClass} placeholder="587" disabled />
                </div>
                <div>
                  <label className={adminLabelClass}>From Email</label>
                  <input
                    type="email"
                    className={adminFieldClass}
                    placeholder="transport@diu.edu.bd"
                    disabled
                  />
                </div>
              </div>
            </div>
          </AdminCard>
        </motion.div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button type="button" variant="outline" disabled title="Coming soon">
          Reset to Defaults
        </Button>
        <Button type="button" disabled title="Coming soon">
          Save All Settings (Coming soon)
        </Button>
      </div>
    </div>
  );
}
