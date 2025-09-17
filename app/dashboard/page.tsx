'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Overview } from '@/components/Overview';
import { RecentOrders } from '@/components/RecentOrders';
import { TopProducts } from '@/components/TopProducts';
import { LowStockAlert } from '@/components/LowStockAlert';
import { Users, ShoppingCart, Package, TrendingUp, DollarSign, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';

interface DashboardData {
  overview: {
    totalUsers: number;
    totalProducts: number;
    totalOrders: number;
    totalBlogs: number;
    totalCoupons: number;
    newUsers: number;
  };
  sales: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
  };
  charts: {
    salesByDate: Array<{ date: string; revenue: number; orders: number }>;
    orderStatusStats: Array<{ status: string; count: number }>;
  };
  topProducts: Array<{
    _id: string;
    name: string;
    totalSold: number;
    revenue: number;
  }>;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    user: { name: { first: string; last: string }; email: string };
    pricing: { total: number };
    status: string;
    createdAt: string;
  }>;
  lowStockProducts: Array<{
    _id: string;
    name: string;
    inventory: { quantity: number; lowStockThreshold: number };
  }>;
  couponStats: {
    totalCoupons: number;
    activeCoupons: number;
    totalUsage: number;
    totalDiscount: number;
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const { toast } = useToast();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/dashboard?period=${period}`);
      setData(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gray-200 rounded w-20 animate-pulse" />
                <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 animate-pulse mb-2" />
                <div className="h-3 bg-gray-200 rounded w-24 animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="1y">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{data.sales.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              From {data.sales.totalOrders} orders
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              +{data.overview.newUsers} new users
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              Avg: ₹{data.sales.averageOrderValue.toFixed(0)}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              {data.lowStockProducts.length} low stock
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>
              Revenue and orders for the selected period
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <Overview data={data.charts.salesByDate} />
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              Latest orders from customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentOrders orders={data.recentOrders} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
            <CardDescription>
              Best selling products this period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TopProducts products={data.topProducts} />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alert</CardTitle>
            <CardDescription>
              Products running low on inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LowStockAlert products={data.lowStockProducts} />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Coupon Performance</CardTitle>
            <CardDescription>
              Coupon usage statistics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Coupons</span>
              <span className="font-medium">{data.couponStats.totalCoupons}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Active</span>
              <span className="font-medium">{data.couponStats.activeCoupons}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Usage</span>
              <span className="font-medium">{data.couponStats.totalUsage}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Discount</span>
              <span className="font-medium">₹{data.couponStats.totalDiscount.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}