'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '../../lib/api';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import Alert from '../../components/ui/Alert';
import Card from '../../components/ui/Card';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', interests: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const interests = form.interests
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          interests,
        }),
      });

      router.push('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">Create an account</h1>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Name" value={form.name} onChange={update('name')} required />
          <Input label="Email" type="email" value={form.email} onChange={update('email')} required />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={update('password')}
            required
            minLength={8}
          />
          <Input
            label="Interests (comma-separated, optional)"
            value={form.interests}
            onChange={update('interests')}
            placeholder="reading, hiking"
          />
          <Alert>{error}</Alert>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
          Login
        </Link>
      </p>
    </div>
  );
}
