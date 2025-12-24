'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setToken, setUser, isAuthenticated } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function LoginPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('admin@demo.com');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
    
    // If already logged in, redirect to dashboard
    if (isAuthenticated()) {
      console.log('Already authenticated, redirecting to dashboard');
      router.push('/dashboard');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting login...', { email });
      const response = await authApi.login(email, password);
      
      console.log('Login response:', response.data);
      
      if (response.data.success === false) {
        setError(response.data.message || 'Login failed');
        setLoading(false);
        return;
      }

      const { token, user } = response.data.data || response.data;

      if (!token || !user) {
        setError('Invalid response from server');
        setLoading(false);
        return;
      }

      console.log('Saving token and user to localStorage');
      setToken(token);
      setUser(user);

      console.log('Login successful, redirecting to dashboard...');
      
      // Small delay to ensure localStorage is written
      setTimeout(() => {
        router.push('/dashboard');
      }, 100);
      
    } catch (err: any) {
      console.error('Login error:', err);
      
      if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Make sure backend is running on port 4000.');
      } else if (err.response?.status === 401) {
        setError('Invalid email or password');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Network error. Please check if backend is running.');
      }
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">ERI Tax Portal</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@demo.com"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-md text-sm">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p className="text-gray-600">Admin: admin@demo.com / Admin@123</p>
          <p className="text-gray-600">Preparer: preparer@demo.com / Preparer@123</p>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-md text-xs text-blue-700">
          <p className="font-semibold mb-1">🔧 Backend Status Check:</p>
          <p>Backend should be running on: http://localhost:4000</p>
          <p>Test: Open http://localhost:4000/health in browser</p>
        </div>
      </Card>
    </div>
  );
}