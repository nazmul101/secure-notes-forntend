'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useRequireAuth } from '../../lib/useRequireAuth';
import Button from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Field';
import Alert from '../../components/ui/Alert';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

export default function NotesPage() {
  const { ready } = useRequireAuth();
  const [notes, setNotes] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', content: '' });
  const [creating, setCreating] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', content: '' });
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    if (!ready) return;
    loadNotes(page);
  }, [ready, page]);

  async function loadNotes(p) {
    setLoading(true);
    setError('');
    try {
      const result = await apiFetch(`/api/notes?page=${p}&limit=10`);
      setNotes(result.notes);
      setMeta(result.meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      await apiFetch('/api/notes', { method: 'POST', body: JSON.stringify(form) });
      setForm({ title: '', content: '' });
      setPage(1);
      await loadNotes(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  function startEdit(note) {
    setEditId(note.id);
    setEditForm({ title: note.title, content: note.content });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setError('');
    try {
      await apiFetch(`/api/notes/${editId}`, { method: 'PATCH', body: JSON.stringify(editForm) });
      setEditId(null);
      await loadNotes(page);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    const id = deleteId;
    setDeleteId(null);
    setError('');
    try {
      await apiFetch(`/api/notes/${id}`, { method: 'DELETE' });
      await loadNotes(page);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!ready) return <Spinner label="Checking session..." />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Your notes</h1>

      <Card>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <Textarea
            placeholder="Content"
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            required
          />
          <Button type="submit" disabled={creating} className="self-start">
            {creating ? 'Adding...' : 'Add note'}
          </Button>
        </form>
      </Card>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : notes.length === 0 ? (
        <EmptyState>No notes yet. Add your first one above.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id}>
              <Card interactive={editId !== note.id}>
                {editId === note.id ? (
                  <form onSubmit={handleUpdate} className="flex flex-col gap-3">
                    <Input
                      value={editForm.title}
                      onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                      required
                    />
                    <Textarea
                      value={editForm.content}
                      onChange={(e) => setEditForm((f) => ({ ...f, content: e.target.value }))}
                      required
                    />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm">
                        Save
                      </Button>
                      <Button type="button" variant="secondary" size="sm" onClick={() => setEditId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h3 className="font-semibold text-slate-900">{note.title}</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{note.content}</p>
                    <div className="mt-3 flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => startEdit(note)}>
                        Edit
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteId(note.id)}>
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} setPage={setPage} meta={meta} />

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete this note?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
