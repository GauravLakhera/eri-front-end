'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, getUser } from '@/lib/auth';
import { returnsApi, taxpayersApi } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { FileText, Users, CheckCircle, Clock } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState({
    totalTaxpayers: 0,
    linkedTaxpayers: 0,
    totalReturns: 0,
    submittedReturns: 0,
    verifiedReturns: 0,
    draftReturns: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated()) {
      console.log('Not authenticated, redirecting to login');
      router.push('/login');
      return;
    }

    console.log('User is authenticated, loading dashboard data');
    loadDashboardData();
  }, [mounted, router]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [taxpayersRes, returnsRes] = await Promise.all([
        taxpayersApi.getAll(1, 1000).catch((err) => {
          console.error('Taxpayers API error:', err);
          return { data: { data: [] } };
        }),
        returnsApi.getAll(1, 1000).catch((err) => {
          console.error('Returns API error:', err);
          return { data: { data: [] } };
        }),
      ]);

      const taxpayersData = taxpayersRes.data.data || taxpayersRes.data;
      const returnsData = returnsRes.data.data || returnsRes.data;
      
      const taxpayers = Array.isArray(taxpayersData) ? taxpayersData : (taxpayersData.data || []);
      const returns = Array.isArray(returnsData) ? returnsData : (returnsData.data || []);

      console.log('Dashboard data loaded:', { taxpayers: taxpayers.length, returns: returns.length });

      setStats({
        totalTaxpayers: taxpayers.length,
        linkedTaxpayers: taxpayers.filter((t: any) => t.isLinked).length,
        totalReturns: returns.length,
        submittedReturns: returns.filter((r: any) =>
          ['SUBMITTED', 'VERIFYING', 'VERIFIED', 'ACKNOWLEDGED'].includes(r.status)
        ).length,
        verifiedReturns: returns.filter((r: any) =>
          ['VERIFIED', 'ACKNOWLEDGED'].includes(r.status)
        ).length,
        draftReturns: returns.filter((r: any) => r.status === 'DRAFT').length,
      });
    } catch (error: any) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null; // Prevent flash of content
  }

  const user = getUser();

  if (!user) {
    return null; // Will redirect via useEffect
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading dashboard...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.firstName} {user?.lastName}
          </p>
        </div>

        {error && (
          <Card className="p-4 bg-yellow-50 border-yellow-200">
            <p className="text-yellow-800">{error}</p>
            <p className="text-sm text-yellow-600 mt-2">Don't worry, you can still create taxpayers and returns.</p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Taxpayers</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.totalTaxpayers}
                </p>
                <p className="text-sm text-green-600 mt-1">
                  {stats.linkedTaxpayers} linked
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Returns</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.totalReturns}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.draftReturns} drafts
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Submitted</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.submittedReturns}
                </p>
                <p className="text-sm text-green-600 mt-1">Filed with ITD</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Verified</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.verifiedReturns}
                </p>
                <p className="text-sm text-green-600 mt-1">Completed</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => router.push('/taxpayers/create')}
              >
                <Users className="w-4 h-4 mr-2" />
                Add New Taxpayer
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => router.push('/returns/create')}
              >
                <FileText className="w-4 h-4 mr-2" />
                Create New Return
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => router.push('/audit')}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                View Audit Logs
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">System Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Backend API</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                  Connected
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Database</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                  Online
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">ERI Mock Mode</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                  Active
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}