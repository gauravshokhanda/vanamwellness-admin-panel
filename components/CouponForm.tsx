'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Save, 
  Percent, 
  DollarSign, 
  Calendar, 
  Users, 
  ShoppingCart,
  Tag,
  Settings,
  Info
} from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  category: string;
}

interface Category {
  _id: string;
  name: string;
}

interface CouponFormProps {
  couponId?: string;
  onSave?: () => void;
  onCancel?: () => void;
}

interface CouponData {
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  isActive: boolean;
  validFrom: string;
  validUntil: string;
  applicableProducts: string[];
  applicableCategories: string[];
  userRestrictions: {
    firstTimeOnly: boolean;
    maxUsagePerUser: number;
  };
}

export default function CouponForm({ couponId, onSave, onCancel }: CouponFormProps) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [formData, setFormData] = useState<CouponData>({
    code: '',
    description: '',
    type: 'percentage',
    value: 0,
    minOrderAmount: 0,
    maxDiscount: undefined,
    usageLimit: -1,
    isActive: true,
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    applicableProducts: [],
    applicableCategories: [],
    userRestrictions: {
      firstTimeOnly: false,
      maxUsagePerUser: -1
    }
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    if (couponId) {
      fetchCoupon();
    }
  }, [couponId]);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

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
      const coupon = data.coupon;
      
      setFormData({
        code: coupon.code,
        description: coupon.description,
        type: coupon.type,
        value: coupon.value,
        minOrderAmount: coupon.minOrderAmount,
        maxDiscount: coupon.maxDiscount,
        usageLimit: coupon.usageLimit,
        isActive: coupon.isActive,
        validFrom: new Date(coupon.validFrom).toISOString().split('T')[0],
        validUntil: new Date(coupon.validUntil).toISOString().split('T')[0],
        applicableProducts: coupon.applicableProducts || [],
        applicableCategories: coupon.applicableCategories || [],
        userRestrictions: coupon.userRestrictions || {
          firstTimeOnly: false,
          maxUsagePerUser: -1
        }
      });
    } catch (err) {
      setError('Failed to load coupon');
      console.error('Error fetching coupon:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CouponData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUserRestrictionsChange = (field: keyof CouponData['userRestrictions'], value: any) => {
    setFormData(prev => ({
      ...prev,
      userRestrictions: {
        ...prev.userRestrictions,
        [field]: value
      }
    }));
  };

  const generateCouponCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    handleInputChange('code', result);
  };

  const handleProductSelection = (productId: string, checked: boolean) => {
    if (checked) {
      handleInputChange('applicableProducts', [...formData.applicableProducts, productId]);
    } else {
      handleInputChange('applicableProducts', formData.applicableProducts.filter(id => id !== productId));
    }
  };

  const handleCategorySelection = (categoryId: string, checked: boolean) => {
    if (checked) {
      handleInputChange('applicableCategories', [...formData.applicableCategories, categoryId]);
    } else {
      handleInputChange('applicableCategories', formData.applicableCategories.filter(id => id !== categoryId));
    }
  };

  const validateForm = () => {
    if (!formData.code.trim()) {
      setError('Coupon code is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (formData.value <= 0) {
      setError('Discount value must be greater than 0');
      return false;
    }
    if (formData.type === 'percentage' && formData.value > 100) {
      setError('Percentage discount cannot exceed 100%');
      return false;
    }
    if (formData.minOrderAmount < 0) {
      setError('Minimum order amount cannot be negative');
      return false;
    }
    if (new Date(formData.validFrom) >= new Date(formData.validUntil)) {
      setError('Valid until date must be after valid from date');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const url = couponId 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/coupons/${couponId}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/coupons`;
      
      const method = couponId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          validFrom: new Date(formData.validFrom),
          validUntil: new Date(formData.validUntil)
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save coupon');
      }

      setSuccess(couponId ? 'Coupon updated successfully!' : 'Coupon created successfully!');
      
      if (onSave) {
        setTimeout(() => {
          onSave();
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save coupon');
      console.error('Error saving coupon:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (loading && couponId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code">Coupon Code *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="font-mono"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={generateCouponCode}
                    >
                      Generate
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="type">Discount Type *</Label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => handleInputChange('type', e.target.value as 'percentage' | 'fixed')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe this coupon..."
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Discount Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {formData.type === 'percentage' ? (
                  <Percent className="w-4 h-4" />
                ) : (
                  <DollarSign className="w-4 h-4" />
                )}
                Discount Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="value">
                    Discount Value * {formData.type === 'percentage' ? '(%)' : '(₹)'}
                  </Label>
                  <Input
                    id="value"
                    type="number"
                    value={formData.value}
                    onChange={(e) => handleInputChange('value', parseFloat(e.target.value) || 0)}
                    placeholder={formData.type === 'percentage' ? '10' : '100'}
                    min="0"
                    max={formData.type === 'percentage' ? '100' : undefined}
                    step={formData.type === 'percentage' ? '0.1' : '1'}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="minOrderAmount">Minimum Order Amount (₹)</Label>
                  <Input
                    id="minOrderAmount"
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => handleInputChange('minOrderAmount', parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
                
                {formData.type === 'percentage' && (
                  <div>
                    <Label htmlFor="maxDiscount">Maximum Discount (₹)</Label>
                    <Input
                      id="maxDiscount"
                      type="number"
                      value={formData.maxDiscount || ''}
                      onChange={(e) => handleInputChange('maxDiscount', parseFloat(e.target.value) || undefined)}
                      placeholder="No limit"
                      min="0"
                      step="1"
                    />
                  </div>
                )}
              </div>
              
              {/* Preview */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Discount Preview:</h4>
                <div className="text-sm text-gray-600">
                  {formData.type === 'percentage' ? (
                    <span>
                      {formData.value}% off
                      {formData.maxDiscount && ` (max ${formatCurrency(formData.maxDiscount)})`}
                    </span>
                  ) : (
                    <span>{formatCurrency(formData.value)} off</span>
                  )}
                  {formData.minOrderAmount > 0 && (
                    <span> on orders above {formatCurrency(formData.minOrderAmount)}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Limits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Usage Limits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="usageLimit">Total Usage Limit</Label>
                  <Input
                    id="usageLimit"
                    type="number"
                    value={formData.usageLimit === -1 ? '' : formData.usageLimit}
                    onChange={(e) => handleInputChange('usageLimit', e.target.value === '' ? -1 : parseInt(e.target.value) || 0)}
                    placeholder="Unlimited"
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Leave empty for unlimited usage</p>
                </div>
                
                <div>
                  <Label htmlFor="maxUsagePerUser">Max Usage Per User</Label>
                  <Input
                    id="maxUsagePerUser"
                    type="number"
                    value={formData.userRestrictions.maxUsagePerUser === -1 ? '' : formData.userRestrictions.maxUsagePerUser}
                    onChange={(e) => handleUserRestrictionsChange('maxUsagePerUser', e.target.value === '' ? -1 : parseInt(e.target.value) || 0)}
                    placeholder="Unlimited"
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Leave empty for unlimited per user</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="firstTimeOnly"
                  checked={formData.userRestrictions.firstTimeOnly}
                  onChange={(e) => handleUserRestrictionsChange('firstTimeOnly', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <Label htmlFor="firstTimeOnly" className="text-sm">
                  First-time customers only
                </Label>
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
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="validFrom">Valid From *</Label>
                  <Input
                    id="validFrom"
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => handleInputChange('validFrom', e.target.value)}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="validUntil">Valid Until *</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => handleInputChange('validUntil', e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <Label htmlFor="isActive">
                  Active
                </Label>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Inactive coupons cannot be used by customers
              </p>
            </CardContent>
          </Card>

          {/* Applicable Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Applicable Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {products.length === 0 ? (
                  <p className="text-sm text-gray-500">No products available</p>
                ) : (
                  products.map((product) => (
                    <div key={product._id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`product-${product._id}`}
                        checked={formData.applicableProducts.includes(product._id)}
                        onChange={(e) => handleProductSelection(product._id, e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <Label htmlFor={`product-${product._id}`} className="text-sm">
                        {product.name}
                      </Label>
                    </div>
                  ))
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Leave empty to apply to all products
              </p>
            </CardContent>
          </Card>

          {/* Applicable Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Applicable Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {categories.length === 0 ? (
                  <p className="text-sm text-gray-500">No categories available</p>
                ) : (
                  categories.map((category) => (
                    <div key={category._id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`category-${category._id}`}
                        checked={formData.applicableCategories.includes(category._id)}
                        onChange={(e) => handleCategorySelection(category._id, e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <Label htmlFor={`category-${category._id}`} className="text-sm">
                        {category.name}
                      </Label>
                    </div>
                  ))
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Leave empty to apply to all categories
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {couponId ? 'Update Coupon' : 'Create Coupon'}
                </Button>
                
                {onCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    className="w-full"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}