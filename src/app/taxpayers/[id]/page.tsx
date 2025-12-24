'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { taxpayersApi } from '@/lib/api';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

export default function TaxpayerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [mounted, setMounted] = useState(false);
  const [taxpayer, setTaxpayer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [linkageStep, setLinkageStep] = useState<'idle' | 'otp-sent' | 'linked'>('idle');
  const [linkageOtp, setLinkageOtp] = useState('');
  const [linkageLoading, setLinkageLoading] = useState(false);
  const [prefillAy, setPrefillAy] = useState('2024-25');
  const [prefillOtp, setPrefillOtp] = useState('');
  const [prefillStep, setPrefillStep] = useState<'idle' | 'otp-sent' | 'fetched'>('idle');
  const [prefillLoading, setPrefillLoading] = useState(false);
  const [prefillData, setPrefillData] = useState<any>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    loadTaxpayer();
  }, [mounted, id, router]);

  const loadTaxpayer = async () => {
    try {
      setLoading(true);
      const response = await taxpayersApi.getById(id);
      const data = response.data.data || response.data;
      setTaxpayer(data);
      
      if (data.isLinked) {
        setLinkageStep('linked');
      }
    } catch (error: any) {
      console.error('Failed to load taxpayer:', error);
      setMessage('Failed to load taxpayer details');
    } finally {
      setLoading(false);
    }
  };

  const handleStartLinkage = async () => {
    setLinkageLoading(true);
    setMessage('');
    try {
      await taxpayersApi.startLinkage(id);
      setLinkageStep('otp-sent');
      setMessage('OTP sent to registered mobile (Mock: Use any 6-digit OTP like 123456)');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to start linkage');
    } finally {
      setLinkageLoading(false);
    }
  };

  const handleVerifyLinkage = async () => {
    setLinkageLoading(true);
    setMessage('');
    try {
      await taxpayersApi.verifyLinkage(id, linkageOtp);
      setLinkageStep('linked');
      setMessage('Taxpayer linked successfully!');
      loadTaxpayer();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to verify OTP');
    } finally {
      setLinkageLoading(false);
    }
  };

  const handleStartPrefill = async () => {
    setPrefillLoading(true);
    setMessage('');
    try {
      await taxpayersApi.startPrefill(id, prefillAy);
      setPrefillStep('otp-sent');
      setMessage('Prefill OTP sent (Mock: Use any 6-digit OTP)');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to start prefill');
    } finally {
      setPrefillLoading(false);
    }
  };

  const handleFetchPrefill = async () => {
    setPrefillLoading(true);
    setMessage('');
    try {
      const response = await taxpayersApi.fetchPrefill(id, prefillAy, prefillOtp);
      setPrefillData(response.data.data);
      setPrefillStep('fetched');
      setMessage('Prefill data fetched successfully!');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to fetch prefill');
    } finally {
      setPrefillLoading(false);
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

  if (!taxpayer) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Taxpayer not found</p>
          <Button onClick={() => router.push('/taxpayers')}>
            Back to Taxpayers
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
            <h1 className="text-3xl font-bold text-gray-900">
              {taxpayer.firstName} {taxpayer.lastName}
            </h1>
            <p className="text-gray-600 mt-2">Taxpayer Details</p>
          </div>
        </div>

        {message && (
          <Card className="p-4 bg-blue-50 border-blue-200">
            <p className="text-blue-700 text-sm">{message}</p>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Information */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">PAN</p>
                <p className="font-mono font-medium">{taxpayer.pan || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Date of Birth</p>
                <p className="font-medium">{taxpayer.dob ? formatDate(taxpayer.dob) : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{taxpayer.email || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mobile</p>
                <p className="font-medium">{taxpayer.mobile || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Linkage Status</p>
                {taxpayer.isLinked ? (
                  <Badge className="bg-green-100 text-green-800 mt-1">Linked</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800 mt-1">Not Linked</Badge>
                )}
              </div>
            </div>
          </Card>

          {/* ITD Linkage */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">ITD Linkage</h2>
            <div className="space-y-4">
              {linkageStep === 'idle' && (
                <Button
                  onClick={handleStartLinkage}
                  disabled={linkageLoading || taxpayer.isLinked}
                  className="w-full"
                >
                  {taxpayer.isLinked ? '✓ Already Linked' : '🔗 Start Linkage'}
                </Button>
              )}

              {linkageStep === 'otp-sent' && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Enter OTP sent to registered mobile
                  </p>
                  <Input
                    value={linkageOtp}
                    onChange={(e) => setLinkageOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                  />
                  <Button
                    onClick={handleVerifyLinkage}
                    disabled={linkageLoading || linkageOtp.length !== 6}
                    className="w-full"
                  >
                    Verify OTP
                  </Button>
                </div>
              )}

              {linkageStep === 'linked' && (
                <div className="text-center py-4">
                  <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2">
                    ✓ Linked Successfully
                  </Badge>
                  {taxpayer.linkedAt && (
                    <p className="text-sm text-gray-600 mt-2">
                      Linked on {formatDate(taxpayer.linkedAt)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Prefill Data */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Prefill Data</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assessment Year
                </label>
                <Input
                  value={prefillAy}
                  onChange={(e) => setPrefillAy(e.target.value)}
                  placeholder="2024-25"
                />
              </div>

              {prefillStep === 'idle' && (
                <Button
                  onClick={handleStartPrefill}
                  disabled={prefillLoading || !taxpayer.isLinked}
                  className="w-full"
                >
                  📥 Request Prefill
                </Button>
              )}

              {prefillStep === 'otp-sent' && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">Enter Prefill OTP</p>
                  <Input
                    value={prefillOtp}
                    onChange={(e) => setPrefillOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                  />
                  <Button
                    onClick={handleFetchPrefill}
                    disabled={prefillLoading || prefillOtp.length !== 6}
                    className="w-full"
                  >
                    Fetch Prefill Data
                  </Button>
                </div>
              )}

              {prefillStep === 'fetched' && prefillData && (
                <div className="space-y-2">
                  <Badge className="bg-green-100 text-green-800 text-sm px-3 py-1">
                    ✓ Prefill Fetched
                  </Badge>
                  <div className="text-xs space-y-1 mt-3">
                    <p className="text-gray-600">Prefill data available for return filing</p>
                  </div>
                </div>
              )}

              {!taxpayer.isLinked && (
                <p className="text-sm text-amber-600">
                  ⚠️ Link taxpayer first to fetch prefill data
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}