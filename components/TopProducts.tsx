'use client';

import { Badge } from '@/components/ui/badge';
import { TrendingUp, Package } from 'lucide-react';

interface TopProduct {
  _id: string;
  name: string;
  totalSold: number;
  revenue: number;
}

interface TopProductsProps {
  products: TopProduct[];
}

export function TopProducts({ products }: TopProductsProps) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Package className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No product data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {products.slice(0, 5).map((product, index) => (
        <div key={product._id} className="flex items-center justify-between space-x-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <span className="text-sm font-medium text-primary">#{index + 1}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{product.name}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {product.totalSold} sold
                </Badge>
                <span className="text-xs text-muted-foreground">
                  ₹{product.revenue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center text-green-600">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
      ))}
      
      {products.length > 5 && (
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground text-center">
            +{products.length - 5} more products
          </p>
        </div>
      )}
    </div>
  );
}