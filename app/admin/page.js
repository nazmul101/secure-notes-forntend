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
import ConfirmDialog from '../../components/ui/ConfirmDialog';

function usePaginated(buildPath, extraDeps = [], enabled = true) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;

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
  }, [page, reloadKey, enabled, ...extraDeps]);

  function reload() {
    setReloadKey((k) => k + 1);
  }

  return { page, setPage, data, loading, error, reload };
}

function SectionHeading({ children }) {
  return <h2 className="text-lg font-semibold text-slate-900">{children}</h2>;
}

function UserNotesPanel({ userId }) {
  const { page, setPage, data, loading, error } = usePaginated(
    (p) => `/api/admin/users/${userId}/notes?page=${p}&limit=5`,
    [userId],
    Boolean(userId)
  );

  return (
    <div className="mt-4 border-t border-slate-200 pt-4">
      <Alert>{error}</Alert>
      {loading ? (
        <Spinner />
      ) : !data || data.notes.length === 0 ? (
        <EmptyState>This user has no notes.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.notes.map((note) => (
            <li key={note.id} className="rounded-md bg-slate-50 p-3">
              <p className="text-sm font-medium text-slate-900">{note.title}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{note.content}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} setPage={setPage} meta={data?.meta} />
    </div>
  );
}

function UserCard({ user, isEditing, editForm, onEditFormChange, onStartEdit, onCancelEdit, onSubmitEdit, onDelete, expanded, onToggleNotes }) {
  return (
    <Card interactive={!isEditing}>
      {isEditing ? (
        <form onSubmit={onSubmitEdit} className="flex flex-wrap items-center gap-2">
          <Input className="w-40" value={editForm.name} onChange={(e) => onEditFormChange((f) => ({ ...f, name: e.target.value }))} required />
          <Select className="w-28" value={editForm.role} onChange={(e) => onEditFormChange((f) => ({ ...f, role: e.target.value }))}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </Select>
          <Input className="w-48" value={editForm.interests} onChange={(e) => onEditFormChange((f) => ({ ...f, interests: e.target.value }))} />
          <Button type="submit" size="sm">Save</Button>
          <Button type="button" variant="secondary" size="sm" onClick={onCancelEdit}>Cancel</Button>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-medium text-slate-900">{user.name}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
            <Badge tone={user.role === 'admin' ? 'indigo' : 'slate'}>{user.role}</Badge>
          </div>
          <p className="mt-2 text-sm text-slate-600">{user.interests.join(', ') || '—'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={onStartEdit}>Edit</Button>
            <Button variant="danger" size="sm" onClick={onDelete}>Delete</Button>
            <Button variant="secondary" size="sm" onClick={onToggleNotes}>
              {expanded ? 'Hide notes' : 'View notes'}
            </Button>
          </div>
          {expanded && <UserNotesPanel userId={user.id} />}
        </>
      )}
    </Card>
  );
}

function UsersSection() {
  const { page, setPage, data, loading, error, reload } = usePaginated((p) => `/api/admin/users?page=${p}&limit=10`);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', interests: '' });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', role: 'user', interests: '' });
  const [actionError, setActionError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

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
    setActionError('');
    try {
      const interests = editForm.interests.split(',').map((s) => s.trim()).filter(Boolean);
      await apiFetch(`/api/admin/users/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editForm.name, role: editForm.role, interests }),
      });
      setEditId(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDelete() {
    const id = deleteId;
    setDeleteId(null);
    setActionError('');
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  function toggleNotes(userId) {
    setExpandedId((current) => (current === userId ? null : userId));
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
      <Alert>{actionError}</Alert>
      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : !data || data.users.length === 0 ? (
        <EmptyState>No users found.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.users.map((user) => (
            <li key={user.id}>
              <UserCard
                user={user}
                isEditing={editId === user.id}
                editForm={editForm}
                onEditFormChange={setEditForm}
                onStartEdit={() => startEdit(user)}
                onCancelEdit={() => setEditId(null)}
                onSubmitEdit={handleUpdate}
                onDelete={() => setDeleteId(user.id)}
                expanded={expandedId === user.id}
                onToggleNotes={() => toggleNotes(user.id)}
              />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} setPage={setPage} meta={data?.meta} />

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete this user?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Card>
  );
}

function AllNotesSection() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const { page, setPage, data, loading, error, reload } = usePaginated(
    (p) => `/api/admin/notes?page=${p}&limit=10${query ? `&q=${encodeURIComponent(query)}` : ''}`,
    [query]
  );
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', content: '' });
  const [actionError, setActionError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    setQuery(search.trim());
  }

  function startEdit(note) {
    setEditId(note.id);
    setEditForm({ title: note.title, content: note.content });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setActionError('');
    try {
      await apiFetch(`/api/admin/notes/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditId(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDelete() {
    const id = deleteId;
    setDeleteId(null);
    setActionError('');
    try {
      await apiFetch(`/api/admin/notes/${id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>All notes</SectionHeading>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          placeholder="Search notes by title or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" variant="secondary">Search</Button>
        {query && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setSearch('');
              setQuery('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
      </form>

      <Alert>{actionError}</Alert>
      <Alert>{error}</Alert>
      {loading ? (
        <Spinner />
      ) : !data || data.notes.length === 0 ? (
        <EmptyState>{query ? `No notes match "${query}".` : 'No notes found.'}</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.notes.map((note) => (
            <li
              key={note.id}
              className="rounded-md border border-slate-200 p-3 transition-shadow hover:shadow-sm"
            >
              {editId === note.id ? (
                <form onSubmit={handleUpdate} className="flex flex-col gap-2">
                  <Input
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                  <textarea
                    className="block w-full rounded-md border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                    rows={3}
                    value={editForm.content}
                    onChange={(e) => setEditForm((f) => ({ ...f, content: e.target.value }))}
                    required
                  />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm">Save</Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setEditId(null)}>Cancel</Button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-sm font-medium text-slate-900">
                    {note.title} <span className="font-normal text-slate-400">— owner {note.ownerId}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{note.content}</p>
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => startEdit(note)}>Edit</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteId(note.id)}>Delete</Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} setPage={setPage} meta={data?.meta} />

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete this note?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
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
            <li key={group.interest} className="rounded-md border border-slate-200 p-3 transition-shadow hover:shadow-sm">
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

export default function AdminPage() {
  const { ready } = useRequireAuth({ role: 'admin' });

  if (!ready) return <Spinner label="Checking session..." />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin</h1>
      <UsersSection />
      <AllNotesSection />
      <InterestsSection />
    </div>
  );
}
