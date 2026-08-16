'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '../../lib/api';
import { useAuthToken } from '../../lib/useAuthState';
import Button from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Field';
import Alert from '../../components/ui/Alert';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';

export default function PostsPage() {
  const token = useAuthToken();
  const loggedIn = !!token;
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', content: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadPosts(page);
  }, [page]);

  async function loadPosts(p) {
    setLoading(true);
    setError('');
    try {
      const result = await apiFetch(`/api/posts?page=${p}&limit=10`);
      setPosts(result.posts);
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
      await apiFetch('/api/posts', { method: 'POST', body: JSON.stringify(form) });
      setForm({ title: '', content: '' });
      setPage(1);
      await loadPosts(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Public posts</h1>

      {loggedIn ? (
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
              {creating ? 'Posting...' : 'Post'}
            </Button>
          </form>
        </Card>
      ) : (
        <p className="text-sm text-slate-600">
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
            Login
          </Link>{' '}
          to create a post.
        </p>
      )}

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : posts.length === 0 ? (
        <EmptyState>No posts yet.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Card interactive>
                <h3 className="font-semibold text-slate-900">{post.title}</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{post.content}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} setPage={setPage} meta={meta} />
    </div>
  );
}
