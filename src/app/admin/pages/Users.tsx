import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Edit2, GraduationCap, IdCard, Plus, Search, Shield, Trash2, User, Users as UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { cn } from '../../components/ui/utils';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminStat } from '../components/AdminStat';
import {
  adminBadgeBaseClass,
  adminFieldClass,
  adminIconActionClass,
  adminIconDangerClass,
  adminLabelClass,
  adminModalFooterClass,
  adminModalHeaderClass,
  adminModalOverlayClass,
  adminModalPanelClass,
  adminMonoClass,
  adminStatusChipClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

interface UserData {
  id: string;
  name: string;
  email: string;
  studentId: string;
  phone: string;
  role: 'student' | 'teacher' | 'driver' | 'admin';
  status: 'active' | 'inactive';
  registeredDate: string;
}

const emptyForm = {
  name: '',
  email: '',
  password: '',
  studentId: '',
  phone: '',
  role: 'student' as UserData['role'],
  status: 'active' as UserData['status'],
};

function roleBadgeClass(role: string) {
  switch (role) {
    case 'admin':
      return 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300';
    case 'driver':
      return adminStatusChipClass.info;
    case 'teacher':
      return adminStatusChipClass.warning;
    case 'student':
      return adminStatusChipClass.success;
    default:
      return adminStatusChipClass.neutral;
  }
}

function statusBadgeClass(status: string) {
  return status === 'active' ? adminStatusChipClass.success : adminStatusChipClass.danger;
}

export function Users() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'student' | 'teacher' | 'driver' | 'admin'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<UserData[]>('/users', true);
      setUsers(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const openAdd = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (user: UserData) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      studentId: user.studentId,
      phone: user.phone,
      role: user.role,
      status: user.status,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setForm(emptyForm);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast.error('Name and email are required');
      return;
    }

    if (!editingUser && !form.password) {
      toast.error('Password is required for new users');
      return;
    }

    const payload: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      studentId: form.studentId,
      phone: form.phone,
      role: form.role,
      status: form.status,
    };

    if (form.password) {
      payload.password = form.password;
    }

    try {
      setSaving(true);
      if (editingUser) {
        await apiPut(`/users/${editingUser.id}`, payload, true);
        toast.success('User updated');
      } else {
        await apiPost('/users', payload, true);
        toast.success('User added');
      }
      closeModal();
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await apiDelete(`/users/${id}`, true);
      toast.success('User deleted');
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  const statTiles = [
    {
      label: 'Total Users',
      value: users.length,
      icon: UsersIcon,
      tint: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    },
    {
      label: 'Students',
      value: users.filter((u) => u.role === 'student').length,
      icon: GraduationCap,
      tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      valueClass: 'text-emerald-600 dark:text-emerald-300',
    },
    {
      label: 'Teachers',
      value: users.filter((u) => u.role === 'teacher').length,
      icon: User,
      tint: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
      valueClass: 'text-amber-600 dark:text-amber-300',
    },
    {
      label: 'Drivers',
      value: users.filter((u) => u.role === 'driver').length,
      icon: IdCard,
      tint: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
      valueClass: 'text-cyan-600 dark:text-cyan-300',
    },
    {
      label: 'Admins',
      value: users.filter((u) => u.role === 'admin').length,
      icon: Shield,
      tint: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
      valueClass: 'text-violet-600 dark:text-violet-300',
    },
  ];

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="DIRECTORY"
        title="User Management"
        description="Manage students, teachers, drivers, and administrators"
        actions={
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add New User
          </Button>
        }
      />

      {loading && <LoadingScreen variant="section" label="Loading users…" />}
      {error && <p className="font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-5">
            {statTiles.map((tile, index) => (
              <motion.div
                key={tile.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AdminStat
                  label={tile.label}
                  value={tile.value}
                  icon={tile.icon}
                  tint={tile.tint}
                  valueClass={tile.valueClass}
                />
              </motion.div>
            ))}
          </div>

          <AdminCard className="mb-8">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-transit-on-surface-variant" />
                <input
                  type="text"
                  placeholder="Search by Name, Email or ID..."
                  className={cn(adminFieldClass, 'pr-4 pl-10')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className={cn(adminFieldClass, 'md:w-48')}
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value as typeof filterRole)}
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
                <option value="driver">Drivers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </AdminCard>

          <motion.div
            className={adminTableWrapClass}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <table className={adminTableClass}>
              <thead className={adminTableHeadClass}>
                <tr>
                  <th className={adminTableHeadCellClass}>Name</th>
                  <th className={adminTableHeadCellClass}>Email</th>
                  <th className={adminTableHeadCellClass}>ID</th>
                  <th className={adminTableHeadCellClass}>Phone</th>
                  <th className={adminTableHeadCellClass}>Role</th>
                  <th className={adminTableHeadCellClass}>Status</th>
                  <th className={adminTableHeadCellClass}>Registered</th>
                  <th className={adminTableHeadCellClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    className={adminTableRowClass}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <td className={adminTableCellClass}>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-transit-on-surface-variant" />
                        <span>{user.name}</span>
                      </div>
                    </td>
                    <td className={adminTableCellClass}>{user.email}</td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{user.studentId}</td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{user.phone}</td>
                    <td className={adminTableCellClass}>
                      <span className={`${adminBadgeBaseClass} ${roleBadgeClass(user.role)}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className={adminTableCellClass}>
                      <span className={`${adminBadgeBaseClass} ${statusBadgeClass(user.status)}`}>
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </span>
                    </td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{user.registeredDate}</td>
                    <td className={adminTableCellClass}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className={adminIconActionClass}
                          aria-label={`Edit ${user.name}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user.id)}
                          className={adminIconDangerClass}
                          aria-label={`Delete ${user.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </>
      )}

      {showModal && (
        <div className={adminModalOverlayClass}>
          <motion.div
            className={adminModalPanelClass}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className={adminModalHeaderClass}>
              <h2 className="text-2xl font-semibold tracking-tight">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h2>
            </div>
            <div className="p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Full Name</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Email</label>
                  <input
                    type="email"
                    className={adminFieldClass}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>
                    {editingUser ? 'New Password (optional)' : 'Password'}
                  </label>
                  <input
                    type="password"
                    className={adminFieldClass}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Student/Employee ID</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Phone</label>
                  <input
                    type="tel"
                    className={adminFieldClass}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Role</label>
                  <select
                    className={adminFieldClass}
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as UserData['role'] })}
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="driver">Driver</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className={adminLabelClass}>Status</label>
                  <select
                    className={adminFieldClass}
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as UserData['status'] })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className={adminModalFooterClass}>
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingUser ? 'Update User' : 'Add User'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
