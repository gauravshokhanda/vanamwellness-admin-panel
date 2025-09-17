'use client';

import { useParams, useRouter } from 'next/navigation';
import CouponForm from '@/components/CouponForm';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function EditCouponPage() {
  const params = useParams();
  const router = useRouter();
  const couponId = params.id as string;

  const handleSave = () => {
    router.push('/dashboard/coupons');
  };

  const handleCancel = () => {
    router.push('/dashboard/coupons');
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard/coupons">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Coupon</h1>
          <p className="text-gray-600 mt-1">Update coupon details and settings</p>
        </div>
      </div>

      {/* Form */}
      <CouponForm couponId={couponId} onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
}