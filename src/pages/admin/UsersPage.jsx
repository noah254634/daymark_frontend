import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UserRound, X } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { userApi } from '../../features/users/services/userApi';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const PAGE_SIZE = 50;
const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'JOURNALIST',
  isActive: true,
};

const ROLE_OPTIONS = ['JOURNALIST', 'EDITOR', 'ADMIN', 'SUPER_ADMIN'];

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const canAssignSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  useEffect(() => {
    let isCurrent = true;

    userApi.getUsers({ page, limit: PAGE_SIZE, sortBy: 'createdAt', order: 'desc' })
      .then((result) => {
        if (!isCurrent) return;
        const items = Array.isArray(result) ? result : result?.users ?? [];
        setUsers(items);
        setMeta(result?.meta ?? items.meta ?? null);
        setError('');
      })
      .catch((err) => {
        if (isCurrent) setError(err?.message || 'Could not load staff accounts.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [page]);

  const reloadUsers = async (targetPage = page) => {
    setLoading(true);
    try {
      const result = await userApi.getUsers({ page: targetPage, limit: PAGE_SIZE, sortBy: 'createdAt', order: 'desc' });
      const items = Array.isArray(result) ? result : result?.users ?? [];
      setUsers(items);
      setMeta(result?.meta ?? items.meta ?? null);
      setPage(targetPage);
    } finally {
      setLoading(false);
    }
  };

  const startCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const startEdit = (staffUser) => {
    setEditingUser(staffUser);
    setForm({
      name: staffUser.name || '',
      email: staffUser.email || '',
      password: '',
      role: staffUser.role,
      isActive: staffUser.isActive,
    });
    setFormError('');
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      isActive: form.isActive,
    };
    if (form.password) payload.password = form.password;

    try {
      if (editingUser) {
        await userApi.updateUser(editingUser._id, payload);
      } else {
        await userApi.createUser(payload);
      }
      await reloadUsers(editingUser ? page : 1);
      startCreate();
    } catch (err) {
      setFormError(err?.message || 'Could not save this staff account.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (staffUser) => {
    if (!window.confirm(`Delete the staff account for ${staffUser.name}?`)) return;

    setError('');
    try {
      await userApi.deleteUser(staffUser._id);
      const remaining = users.filter((entry) => entry._id !== staffUser._id);
      setUsers(remaining);
      setMeta((current) => current ? { ...current, total: Math.max(0, current.total - 1) } : current);
      if (remaining.length === 0 && page > 1) setPage((current) => current - 1);
      if (editingUser?._id === staffUser._id) startCreate();
    } catch (err) {
      setError(err?.message || 'Could not delete this staff account.');
    }
  };

  const roleOptions = canAssignSuperAdmin
    ? ROLE_OPTIONS
    : ROLE_OPTIONS.filter((role) => role !== 'SUPER_ADMIN');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-savanna)]">
            Administration
          </p>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
            Staff accounts
          </h1>
          <p className="mt-1 text-sm text-gray-500">Create, update, activate, or remove newsroom accounts.</p>
        </div>
        <Button type="button" variant="savanna" onClick={startCreate}>
          <Plus size={16} className="mr-2" /> Add staff member
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xs" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_20rem] gap-6 items-start">
        <section className="bg-white border border-gray-200 rounded-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-[var(--color-ink)]">Team</h2>
            <span className="text-xs text-gray-500">{loading ? 'Loading…' : `${(meta?.total ?? users.length).toLocaleString()} accounts`}</span>
          </div>
          {loading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded bg-gray-100" />)}
            </div>
          ) : users.length === 0 ? (
            <p className="p-8 text-sm text-center text-gray-500">No staff accounts found.</p>
          ) : (
            <table className="w-full min-w-[42rem] text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Staff member</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((staffUser) => {
                  const isSelf = staffUser._id === currentUser?._id;
                  const isProtectedAccount =
                    staffUser.role === 'SUPER_ADMIN' && currentUser?.role !== 'SUPER_ADMIN';

                  return (
                    <tr key={staffUser._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--color-ink)]">{staffUser.name}</p>
                        <p className="text-xs text-gray-500">{staffUser.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                          {staffUser.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={staffUser.isActive
                          ? 'text-xs font-medium text-green-700'
                          : 'text-xs font-medium text-gray-500'}>
                          {staffUser.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            disabled={isProtectedAccount}
                            onClick={() => startEdit(staffUser)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-savanna)] hover:underline disabled:opacity-40"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || isProtectedAccount}
                            onClick={() => handleDelete(staffUser)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline disabled:opacity-40"
                            aria-label={`Delete ${staffUser.name}`}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {!loading && meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
              <p className="text-xs text-gray-500">Page {meta.page} of {meta.totalPages}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => Math.max(1, current - 1));
                  }}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current + 1);
                  }}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </section>

        <aside className="bg-white border border-gray-200 rounded-sm p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <UserRound size={18} className="text-[var(--color-savanna)]" />
              <h2 className="font-semibold text-[var(--color-ink)]">
                {editingUser ? 'Edit account' : 'Add staff member'}
              </h2>
            </div>
            {editingUser && (
              <button
                type="button"
                aria-label="Close account form"
                onClick={startCreate}
                className="p-1 text-gray-400 hover:text-gray-700"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              id="staff-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />
            <Input
              label="Email"
              id="staff-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
            <Input
              label={editingUser ? 'New password (optional)' : 'Temporary password'}
              id="staff-password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required={!editingUser}
              minLength={8}
              autoComplete="new-password"
            />
            <div>
              <label htmlFor="staff-role" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                id="staff-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                disabled={editingUser?._id === currentUser?._id}
                className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-hidden focus:border-[var(--color-savanna)] disabled:bg-gray-100"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>{role.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            {editingUser && (
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  disabled={editingUser?._id === currentUser?._id}
                  className="accent-[var(--color-savanna)]"
                />
                Account is active
              </label>
            )}

            {formError && <p className="text-sm text-red-600" role="alert">{formError}</p>}
            <Button type="submit" variant="savanna" disabled={saving} className="w-full">
              {saving ? 'Saving…' : editingUser ? 'Save changes' : 'Create account'}
            </Button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            Super-admin accounts are reserved for the highest-risk access and can only be managed by a super admin.
          </p>
        </aside>
      </div>
    </div>
  );
}
