'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { taxpayersApi, returnsApi } from '@/lib/api';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default function CreateReturnPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [taxpayers, setTaxpayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedTaxpayer, setSelectedTaxpayer] = useState('');
  const [assessmentYear, setAssessmentYear] = useState('2024-25');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    loadTaxpayers();
  }, [mounted, router]);

  const loadTaxpayers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await taxpayersApi.getAll(1, 1000);
      
      const data = response.data.data || response.data;
      const allTaxpayers = Array.isArray(data) ? data : (data.data || []);
      
      // Filter only linked taxpayers
      const linkedTaxpayers = allTaxpayers.filter((t: any) => t.isLinked);
      setTaxpayers(linkedTaxpayers);

      console.log('Loaded taxpayers:', linkedTaxpayers.length);
    } catch (error: any) {
      console.error('Failed to load taxpayers:', error);
      setError(error.response?.data?.message || 'Failed to load taxpayers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTaxpayer) {
      setError('Please select a taxpayer');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const response = await returnsApi.create({
        taxpayerId: selectedTaxpayer,
        assessmentYear,
        returnType: 'ITR-2',
      });

      console.log('Return created:', response.data);
      router.push('/returns');
    } catch (err: any) {
      console.error('Failed to create return:', err);
      setError(err.response?.data?.message || 'Failed to create return');
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create New Return</h1>
            <p className="text-gray-600 mt-2">Start a new ITR filing</p>
          </div>
        </div>

        <Card className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading taxpayers...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              {taxpayers.length === 0 ? (
                <div className="p-6 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-amber-800 font-medium mb-2">
                    ⚠️ No linked taxpayers found
                  </p>
                  <p className="text-amber-700 text-sm mb-4">
                    You need to create and link a taxpayer before filing a return.
                  </p>
                  <Button
                    type="button"
                    onClick={() => router.push('/taxpayers/create')}
                    variant="outline"
                  >
                    Create Taxpayer
                  </Button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Taxpayer *
                    </label>
                    <select
                      value={selectedTaxpayer}
                      onChange={(e) => setSelectedTaxpayer(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                      disabled={submitting}
                    >
                      <option value="">-- Select Taxpayer --</option>
                      {taxpayers.map((taxpayer) => (
                        <option key={taxpayer._id} value={taxpayer._id}>
                          {taxpayer.firstName} {taxpayer.lastName} ({taxpayer.pan || 'N/A'})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Only linked taxpayers are shown
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assessment Year *
                    </label>
                    <Input
                      value={assessmentYear}
                      onChange={(e) => setAssessmentYear(e.target.value)}
                      placeholder="2024-25"
                      required
                      disabled={submitting}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Format: YYYY-YY (e.g., 2024-25)
                    </p>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <span className="font-semibold">Return Type:</span> ITR-2
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      For individuals with capital gains, multiple properties, or foreign income
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      disabled={submitting || !selectedTaxpayer}
                    >
                      {submitting ? 'Creating...' : 'Create Return'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.back()}
                      className="flex-1"
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              )}
            </form>
          )}
        </Card>
      </div>
    </MainLayout>
  );
}