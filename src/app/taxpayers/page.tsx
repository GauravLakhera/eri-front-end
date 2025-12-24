'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { taxpayersApi } from '@/lib/api';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { Plus, Eye } from 'lucide-react';

export default function TaxpayersPage() {
  const router = useRouter();
  const [taxpayers, setTaxpayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    loadTaxpayers();
  }, [router, pagination.page]);

  const loadTaxpayers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await taxpayersApi.getAll(pagination.page, pagination.pageSize);
      
      console.log('Taxpayers API response:', response.data);
      
      // Handle different response structures
      const data = response.data.data || response.data;
      
      setTaxpayers(Array.isArray(data) ? data : (data.data || []));
      
      if (data.page) {
        setPagination({
          page: data.page,
          pageSize: data.pageSize,
          total: data.total,
          totalPages: data.totalPages,
        });
      }
    } catch (error: any) {
      console.error('Failed to load taxpayers:', error);
      setError(error.response?.data?.message || 'Failed to load taxpayers');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading taxpayers...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Taxpayers</h1>
            <p className="text-gray-600 mt-2">Manage taxpayer profiles</p>
          </div>
          <Button onClick={() => router.push('/taxpayers/create')}>
            <Plus className="w-4 h-4 mr-2" />
            Add Taxpayer
          </Button>
        </div>

        {error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <p className="text-red-600">{error}</p>
          </Card>
        )}

        {!loading && !error && taxpayers.length === 0 ? (
          <Card className="p-12">
            <div className="text-center">
              <p className="text-gray-500 mb-4">No taxpayers found</p>
              <Button onClick={() => router.push('/taxpayers/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Taxpayer
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      PAN
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {taxpayers.map((taxpayer) => (
                    <tr key={taxpayer._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {taxpayer.firstName} {taxpayer.lastName}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm">
                        {taxpayer.pan || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {taxpayer.email || '-'}
                      </td>
                      <td className="px-6 py-4">
                        {taxpayer.isLinked ? (
                          <Badge className="bg-green-100 text-green-800">
                            Linked
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">
                            Not Linked
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {taxpayer.createdAt ? formatDate(taxpayer.createdAt) : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/taxpayers/${taxpayer._id}`)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-t flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {(pagination.page - 1) * pagination.pageSize + 1} to{' '}
                  {Math.min(pagination.page * pagination.pageSize, pagination.total)} of{' '}
                  {pagination.total} taxpayers
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === pagination.totalPages}
                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </MainLayout>
  );
}