'use client';

import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Package } from 'lucide-react';

interface LowStockProduct {
  _id: string;
  name: string;
  inventory: {
    quantity: number;
    lowStockThreshold: number;
  };
}

interface LowStockAlertProps {
  products: LowStockProduct[];
}

export function LowStockAlert({ products }: LowStockAlertProps) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Package className="h-8 w-8 text-green-600 mb-2" />
        <p className="text-sm text-muted-foreground">All products are well stocked</p>
      </div>
    );
  }

  const getStockStatus = (quantity: number, threshold: number) => {
    if (quantity === 0) return { label: 'Out of Stock', variant: 'destructive' as const, color: 'text-red-600' };
    if (quantity <= threshold) return { label: 'Low Stock', variant: 'secondary' as const, color: 'text-orange-600' };
    return { label: 'In Stock', variant: 'default' as const, color: 'text-green-600' };
  };

  return (
    <div className="space-y-4">
      {products.slice(0, 5).map((product) => {
        const status = getStockStatus(product.inventory.quantity, product.inventory.lowStockThreshold);
        
        return (
          <div key={product._id} className="flex items-center justify-between space-x-4">
            <div className="flex items-center space-x-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100">
                <AlertTriangle className={`h-4 w-4 ${status.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant={status.variant} className="text-xs">
                    {status.label}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {product.inventory.quantity} left
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{product.inventory.quantity}</p>
              <p className="text-xs text-muted-foreground">
                Threshold: {product.inventory.lowStockThreshold}
              </p>
            </div>
          </div>
        );
      })}
      
      {products.length > 5 && (
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground text-center">
            +{products.length - 5} more products need attention
          </p>
        </div>
      )}
    </div>
  );
}