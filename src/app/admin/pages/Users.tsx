import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Users as UsersIcon, Plus, Edit2, Trash2, Search, User } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';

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

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-700';
      case 'driver':
        return 'bg-blue-100 text-blue-700';
      case 'teacher':
        return 'bg-amber-100 text-amber-700';
      case 'student':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusBadge = (status: string) => {
    return status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl">User Management</h1>
          <p className="text-gray-600">Manage students, teachers, drivers, and administrators</p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New User
        </Button>
      </div>

      {loading && <p className="text-gray-600">Loading users...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-5">
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 text-2xl">{users.length}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <div className="mb-2 text-2xl text-green-600">{users.filter((u) => u.role === 'student').length}</div>
              <div className="text-sm text-gray-600">Students</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-2 text-2xl text-amber-600">{users.filter((u) => u.role === 'teacher').length}</div>
              <div className="text-sm text-gray-600">Teachers</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <div className="mb-2 text-2xl text-blue-600">{users.filter((u) => u.role === 'driver').length}</div>
              <div className="text-sm text-gray-600">Drivers</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="mb-2 text-2xl text-purple-600">{users.filter((u) => u.role === 'admin').length}</div>
              <div className="text-sm text-gray-600">Admins</div>
            </motion.div>
          </div>

          <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Name, Email or ID..."
                  className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
          </div>

          <motion.div className="overflow-hidden rounded-xl bg-white shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Name</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Email</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">ID</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Phone</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Role</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Registered</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((user, index) => (
                    <motion.tr
                      key={user.id}
                      className="transition-colors hover:bg-gray-50"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">{user.email}</td>
                      <td className="px-6 py-4 text-sm">{user.studentId}</td>
                      <td className="px-6 py-4 text-sm">{user.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs ${getRoleBadge(user.role)}`}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs ${getStatusBadge(user.status)}`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{user.registeredDate}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(user)} className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(user.id)} className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="border-b p-6">
              <h2 className="text-2xl">{editingUser ? 'Edit User' : 'Add New User'}</h2>
            </div>
            <div className="p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Full Name</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Email</label>
                  <input
                    type="email"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">{editingUser ? 'New Password (optional)' : 'Password'}</label>
                  <input
                    type="password"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Student/Employee ID</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Phone</label>
                  <input
                    type="tel"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Role</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                  <label className="mb-2 block text-sm">Status</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as UserData['status'] })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t p-6">
              <Button onClick={closeModal} className="bg-gray-200 text-gray-800 hover:bg-gray-300">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                {saving ? 'Saving...' : editingUser ? 'Update User' : 'Add User'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
