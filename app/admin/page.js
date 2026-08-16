'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useRequireAuth } from '../../lib/useRequireAuth';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import Alert from '../../components/ui/Alert';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';

function usePaginated(buildPath, extraDeps = []) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    function load() {
      setLoading(true);
      setError('');
      apiFetch(buildPath(page))
        .then((res) => {
          if (active) setData(res);
        })
        .catch((err) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    load();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, reloadKey, ...extraDeps]);

  function reload() {
    setReloadKey((k) => k + 1);
  }

  return { page, setPage, data, loading, error, reload };
}

function SectionHeading({ children }) {
  return <h2 className="text-lg font-semibold text-slate-900">{children}</h2>;
}

function Th({ children }) {
  return <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{children}</th>;
}

function Td({ children, className = '' }) {
  return <td className={`px-3 py-2 text-sm text-slate-700 ${className}`}>{children}</td>;
}

function UsersSection({ onViewPosts }) {
  const { page, setPage, data, loading, error, reload } = usePaginated((p) => `/api/admin/users?page=${p}&limit=10`);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', interests: '' });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', role: 'user', interests: '' });

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      const interests = form.interests.split(',').map((s) => s.trim()).filter(Boolean);
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ ...form, interests }),
      });
      setForm({ name: '', email: '', password: '', role: 'user', interests: '' });
      reload();
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  }

  function startEdit(user) {
    setEditId(user.id);
    setEditForm({ name: user.name, role: user.role, interests: user.interests.join(', ') });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    try {
      const interests = editForm.interests.split(',').map((s) => s.trim()).filter(Boolean);
      await apiFetch(`/api/admin/users/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editForm.name, role: editForm.role, interests }),
      });
      setEditId(null);
      reload();
    } catch (err) {
      window.alert(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this user?')) return;
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      window.alert(err.message);
    }
  }

  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>Users</SectionHeading>

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <Input placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
        <Input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required minLength={8} />
        <Select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </Select>
        <Input placeholder="Interests (comma-separated)" value={form.interests} onChange={(e) => setForm((f) => ({ ...f, interests: e.target.value }))} />
        <Button type="submit" disabled={creating} className="lg:col-span-5 lg:justify-self-start">
          {creating ? 'Creating...' : 'Create user'}
        </Button>
      </form>
      <Alert>{createError}</Alert>
      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : !data || data.users.length === 0 ? (
        <EmptyState>No users found.</EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Interests</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((user) => (
                <tr key={user.id}>
                  {editId === user.id ? (
                    <Td className="py-3" colSpan={5}>
                      <form onSubmit={handleUpdate} className="flex flex-wrap items-center gap-2">
                        <Input className="w-40" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} required />
                        <Select className="w-28" value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}>
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </Select>
                        <Input className="w-48" value={editForm.interests} onChange={(e) => setEditForm((f) => ({ ...f, interests: e.target.value }))} />
                        <Button type="submit" size="sm">Save</Button>
                        <Button type="button" variant="secondary" size="sm" onClick={() => setEditId(null)}>Cancel</Button>
                      </form>
                    </Td>
                  ) : (
                    <>
                      <Td className="font-medium text-slate-900">{user.name}</Td>
                      <Td>{user.email}</Td>
                      <Td>
                        <Badge tone={user.role === 'admin' ? 'indigo' : 'slate'}>{user.role}</Badge>
                      </Td>
                      <Td>{user.interests.join(', ') || '—'}</Td>
                      <Td>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="secondary" size="sm" onClick={() => startEdit(user)}>Edit</Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(user.id)}>Delete</Button>
                          <Button variant="secondary" size="sm" onClick={() => onViewPosts(user.id)}>View posts</Button>
                        </div>
                      </Td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} setPage={setPage} meta={data?.meta} />
    </Card>
  );
}

function NotesSection() {
  const { page, setPage, data, loading, error } = usePaginated((p) => `/api/admin/notes?page=${p}&limit=10`);
  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>All notes</SectionHeading>
      <Alert>{error}</Alert>
      {loading ? (
        <Spinner />
      ) : !data || data.notes.length === 0 ? (
        <EmptyState>No notes found.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.notes.map((note) => (
            <li key={note.id} className="rounded-md border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-900">
                {note.title} <span className="font-normal text-slate-400">— owner {note.ownerId}</span>
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{note.content}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} setPage={setPage} meta={data?.meta} />
    </Card>
  );
}

function InterestsSection() {
  const { page, setPage, data, loading, error } = usePaginated((p) => `/api/admin/users/by-interest?page=${p}&limit=10`);
  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>Users by interest</SectionHeading>
      <Alert>{error}</Alert>
      {loading ? (
        <Spinner />
      ) : !data || data.groups.length === 0 ? (
        <EmptyState>No interests recorded yet.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.groups.map((group) => (
            <li key={group.interest} className="rounded-md border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-900">
                {group.interest} <span className="font-normal text-slate-400">({group.count})</span>
              </p>
              <ul className="mt-1 text-sm text-slate-600">
                {group.users.map((u) => (
                  <li key={u.id}>
                    {u.name} — {u.email}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} setPage={setPage} meta={data?.meta} />
    </Card>
  );
}

function UserPostsSection({ userId }) {
  const { page, setPage, data, loading, error } = usePaginated(
    (p) => `/api/users/${userId}/posts?page=${p}&limit=10`,
    [userId]
  );

  if (!userId) {
    return (
      <Card className="flex flex-col gap-4">
        <SectionHeading>Selected user&apos;s posts</SectionHeading>
        <EmptyState>Click &quot;View posts&quot; next to a user above.</EmptyState>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>Posts by {data?.user?.name || userId}</SectionHeading>
      <Alert>{error}</Alert>
      {loading ? (
        <Spinner />
      ) : !data || data.posts.length === 0 ? (
        <EmptyState>This user has no posts.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.posts.map((post) => (
            <li key={post.id} className="rounded-md border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-900">{post.title}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{post.content}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} setPage={setPage} meta={data?.meta} />
    </Card>
  );
}

export default function AdminPage() {
  const { ready } = useRequireAuth({ role: 'admin' });
  const [selectedUserId, setSelectedUserId] = useState(null);

  if (!ready) return <Spinner label="Checking session..." />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin</h1>
      <UsersSection onViewPosts={setSelectedUserId} />
      <NotesSection />
      <InterestsSection />
      <UserPostsSection userId={selectedUserId} />
    </div>
  );
}
