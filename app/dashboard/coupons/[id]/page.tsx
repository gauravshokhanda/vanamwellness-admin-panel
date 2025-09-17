'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Copy, 
  Calendar,
  Percent,
  DollarSign,
  Users,
  ShoppingCart,
  Tag,
  TrendingUp,
  Eye,
  UserCheck,
  UserX
} from 'lucide-react';
import Link from 'next/link';

interface Coupon {
  _id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  validFrom: Date;
  validUntil: Date;
  applicableProducts: {
    _id: string;
    name: string;
  }[];
  applicableCategories: {
    _id: string;
    name: string;
  }[];
  userRestrictions: {
    firstTimeOnly: boolean;
    maxUsagePerUser: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface CouponUsage {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  order: {
    _id: string;
    orderNumber: string;
    total: number;
  };
  discountAmount: number;
  usedAt: Date;
}

interface CouponStats {
  totalUsage: number;
  totalSavings: number;
  averageOrderValue: number;
  conversionRate: number;
  topUsers: {
    user: {
      _id: string;
      name: string;
      email: string;
    };
    usageCount: number;
    totalSavings: number;
  }[];
}

export default function CouponViewPage() {
  const { token } = useAuth();
  const params = useParams();
  const router = useRouter();
  const couponId = params.id as string;
  
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [usage, setUsage] = useState<CouponUsage[]>([]);
  const [stats, setStats] = useState<CouponStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    if (couponId) {
      fetchCoupon();
      fetchCouponUsage();
      fetchCouponStats();
    }
  }, [couponId]);

  const fetchCoupon = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch coupon');
      }

      const data = await response.json();
      setCoupon(data.coupon);
    } catch (err) {
      setError('Failed to load coupon');
      console.error('Error fetching coupon:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCouponUsage = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}/usage`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsage(data.usage || []);
      }
    } catch (err) {
      console.error('Error fetching coupon usage:', err);
    }
  };

  const fetchCouponStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching coupon stats:', err);
    }
  };

  const deleteCoupon = async () => {
    if (!confirm('Are you sure you want to delete this coupon? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleteLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete coupon');
      }

      router.push('/dashboard/coupons');
    } catch (err) {
      setError('Failed to delete coupon');
      console.error('Error deleting coupon:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const toggleCouponStatus = async () => {
    if (!coupon) return;

    try {
      setToggleLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update coupon status');
      }

      setCoupon({ ...coupon, isActive: !coupon.isActive });
    } catch (err) {
      setError('Failed to update coupon status');
      console.error('Error updating coupon status:', err);
    } finally {
      setToggleLoading(false);
    }
  };

  const copyCouponCode = async () => {
    if (!coupon) return;
    
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy coupon code:', err);
    }
  };

  const getStatusColor = (coupon: Coupon) => {
    if (!coupon.isActive) return 'bg-gray-100 text-gray-800';
    if (new Date(coupon.validUntil) < new Date()) return 'bg-red-100 text-red-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (coupon: Coupon) => {
    if (!coupon.isActive) return 'Inactive';
    if (new Date(coupon.validUntil) < new Date()) return 'Expired';
    return 'Active';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDiscount = (coupon: Coupon) => {
    if (coupon.type === 'percentage') {
      return `${coupon.value}% off`;
    } else {
      return `${formatCurrency(coupon.value)} off`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error || !coupon) {
    return (
      <div className="p-6">
        <Alert className="border-red-200 bg-red-50">
          <AlertDescription className="text-red-800">
            {error || 'Coupon not found'}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Link href="/dashboard/coupons">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Coupons
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/coupons">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <code className="bg-gray-100 px-3 py-1 rounded text-lg font-mono font-bold">
                {coupon.code}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyCouponCode}
                className="h-8 w-8 p-0"
              >
                <Copy className="w-4 h-4" />
              </Button>
              {copySuccess && (
                <span className="text-sm text-green-600">Copied!</span>
              )}
              <Badge className={getStatusColor(coupon)}>
                {getStatusText(coupon)}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{formatDiscount(coupon)}</h1>
            <p className="text-gray-600 mt-1">{coupon.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={toggleCouponStatus}
            disabled={toggleLoading}
            className={coupon.isActive ? 'text-red-600 hover:text-red-700 hover:bg-red-50' : 'text-green-600 hover:text-green-700 hover:bg-green-50'}
          >
            {toggleLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
            ) : coupon.isActive ? (
              <UserX className="w-4 h-4 mr-2" />
            ) : (
              <UserCheck className="w-4 h-4 mr-2" />
            )}
            {coupon.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Link href={`/dashboard/coupons/${coupon._id}/edit`}>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={deleteCoupon}
            disabled={deleteLoading}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            {deleteLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
            ) : (
              <Trash2 className="w-4 h-4 mr-2" />
            )}
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Coupon Details */}
          <Card>
            <CardHeader>
              <CardTitle>Coupon Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  {coupon.type === 'percentage' ? (
                    <Percent className="w-5 h-5 text-green-500" />
                  ) : (
                    <DollarSign className="w-5 h-5 text-green-500" />
                  )}
                  <div>
                    <div className="font-medium">{formatDiscount(coupon)}</div>
                    <div className="text-sm text-gray-500">Discount Value</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-5 h-5 text-blue-500" />
                  <div>
                    <div className="font-medium">{formatCurrency(coupon.minOrderAmount)}</div>
                    <div className="text-sm text-gray-500">Minimum Order</div>
                  </div>
                </div>
                
                {coupon.maxDiscount && (
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-orange-500" />
                    <div>
                      <div className="font-medium">{formatCurrency(coupon.maxDiscount)}</div>
                      <div className="text-sm text-gray-500">Maximum Discount</div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-purple-500" />
                  <div>
                    <div className="font-medium">
                      {coupon.usedCount} / {coupon.usageLimit === -1 ? '∞' : coupon.usageLimit}
                    </div>
                    <div className="text-sm text-gray-500">Usage Count</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Validity Period */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Validity Period
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="font-medium">{formatDate(coupon.validFrom)}</div>
                  <div className="text-sm text-gray-500">Valid From</div>
                </div>
                <div>
                  <div className="font-medium">{formatDate(coupon.validUntil)}</div>
                  <div className="text-sm text-gray-500">Valid Until</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Restrictions */}
          {(coupon.userRestrictions.firstTimeOnly || coupon.userRestrictions.maxUsagePerUser !== -1) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  User Restrictions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {coupon.userRestrictions.firstTimeOnly && (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-100 text-blue-800">First-time customers only</Badge>
                  </div>
                )}
                {coupon.userRestrictions.maxUsagePerUser !== -1 && (
                  <div className="text-sm">
                    <span className="font-medium">Max usage per user:</span> {coupon.userRestrictions.maxUsagePerUser}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Applicable Products & Categories */}
          {(coupon.applicableProducts.length > 0 || coupon.applicableCategories.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Applicable Items
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {coupon.applicableProducts.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Products:</h4>
                    <div className="flex flex-wrap gap-2">
                      {coupon.applicableProducts.map((product) => (
                        <Badge key={product._id} variant="outline">
                          {product.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {coupon.applicableCategories.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Categories:</h4>
                    <div className="flex flex-wrap gap-2">
                      {coupon.applicableCategories.map((category) => (
                        <Badge key={category._id} variant="outline">
                          {category.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recent Usage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Recent Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              {usage.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No usage history found
                </div>
              ) : (
                <div className="space-y-4">
                  {usage.slice(0, 10).map((use) => (
                    <div key={use._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium">{use.user.name}</div>
                          <div className="text-sm text-gray-500">{use.user.email}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-green-600">
                            -{formatCurrency(use.discountAmount)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatDate(use.usedAt)}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        Order #{use.order.orderNumber} • {formatCurrency(use.order.total)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Statistics */}
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-500" />
                  <div>
                    <div className="font-semibold">{stats.totalUsage}</div>
                    <div className="text-sm text-gray-500">Total Uses</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-green-500" />
                  <div>
                    <div className="font-semibold">{formatCurrency(stats.totalSavings)}</div>
                    <div className="text-sm text-gray-500">Total Savings</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-5 h-5 text-purple-500" />
                  <div>
                    <div className="font-semibold">{formatCurrency(stats.averageOrderValue)}</div>
                    <div className="text-sm text-gray-500">Avg Order Value</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  <div>
                    <div className="font-semibold">{stats.conversionRate.toFixed(1)}%</div>
                    <div className="text-sm text-gray-500">Conversion Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top Users */}
          {stats && stats.topUsers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Top Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.topUsers.map((topUser, index) => (
                    <div key={topUser.user._id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{topUser.user.name}</div>
                          <div className="text-xs text-gray-500">{topUser.usageCount} uses</div>
                        </div>
                      </div>
                      <div className="text-sm font-medium text-green-600">
                        {formatCurrency(topUser.totalSavings)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Coupon Info */}
          <Card>
            <CardHeader>
              <CardTitle>Coupon Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <div className="font-medium">{formatDate(coupon.createdAt)}</div>
                  <div className="text-sm text-gray-500">Created</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-orange-500" />
                <div>
                  <div className="font-medium">{formatDate(coupon.updatedAt)}</div>
                  <div className="text-sm text-gray-500">Last Updated</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}