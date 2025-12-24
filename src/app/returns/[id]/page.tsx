'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { returnsApi } from '@/lib/api';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import { getStatusColor } from '@/lib/utils';

export default function ReturnDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [mounted, setMounted] = useState(false);
  const [returnDoc, setReturnDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [evcOtp, setEvcOtp] = useState('');
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    loadReturn();
  }, [mounted, id, router]);

  const loadReturn = async () => {
    try {
      setLoading(true);
      const response = await returnsApi.getById(id);
      const data = response.data.data || response.data;
      setReturnDoc(data);
    } catch (error: any) {
      console.error('Failed to load return:', error);
      setMessage('Failed to load return details');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: string, fn: () => Promise<any>) => {
    setActionLoading(true);
    setMessage('');
    try {
      const response = await fn();
      setMessage(response.data.message || `${action} successful`);
      loadReturn();
    } catch (error: any) {
      setMessage(error.response?.data?.message || `${action} failed`);
    } finally {
      setActionLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (!returnDoc) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Return not found</p>
          <Button onClick={() => router.push('/returns')}>
            Back to Returns
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Return Details</h1>
            <p className="text-gray-600 mt-2">
              {returnDoc.taxpayerId?.firstName} {returnDoc.taxpayerId?.lastName} - {returnDoc.assessmentYear}
            </p>
          </div>
        </div>

        {message && (
          <Card className="p-4 bg-blue-50 border-blue-200">
            <p className="text-blue-700 text-sm whitespace-pre-line">{message}</p>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Return Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <Badge className={`mt-1 ${getStatusColor(returnDoc.status)}`}>
                  {returnDoc.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600">Return Type</p>
                <p className="font-medium">{returnDoc.returnType}</p>
              </div>
              {returnDoc.arnNumber && (
                <div>
                  <p className="text-sm text-gray-600">ARN Number</p>
                  <p className="font-mono font-medium">{returnDoc.arnNumber}</p>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Actions</h2>
            <div className="space-y-3">
              {returnDoc.status === 'DRAFT' && (
                <>
                  <Button
                    onClick={() => handleAction('Validate', () => returnsApi.validate(id))}
                    disabled={actionLoading}
                    className="w-full"
                  >
                    ✓ Validate Return
                  </Button>
                </>
              )}
              {returnDoc.status === 'VALIDATED' && (
                <Button
                  onClick={() => handleAction('Submit', () => returnsApi.submit(id))}
                  disabled={actionLoading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  📤 Submit to ITD
                </Button>
              )}
              {returnDoc.status === 'SUBMITTED' && (
                <Button
                  onClick={() => handleAction('Generate EVC', () => returnsApi.generateEvc(id, 'AADHAAR_OTP'))}
                  disabled={actionLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  🔐 Generate EVC
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">e-Verification</h2>
            <div className="space-y-4">
              {returnDoc.status === 'SUBMITTED' && (
                <div className="space-y-3">
                  <Input
                    value={evcOtp}
                    onChange={(e) => setEvcOtp(e.target.value)}
                    placeholder="Enter 6-digit EVC OTP"
                    maxLength={6}
                  />
                  <Button
                    onClick={() => handleAction('Verify EVC', () => returnsApi.verifyEvc(id, evcOtp))}
                    disabled={actionLoading || evcOtp.length !== 6}
                    className="w-full"
                  >
                    Verify EVC
                  </Button>
                </div>
              )}
              {returnDoc.status === 'VERIFIED' && (
                <>
                  <Badge className="bg-green-100 text-green-800">✓ Verified</Badge>
                  <Button
                    onClick={() => handleAction('Download Ack', () => returnsApi.downloadAck(id))}
                    disabled={actionLoading}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    📥 Download Acknowledgement
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}