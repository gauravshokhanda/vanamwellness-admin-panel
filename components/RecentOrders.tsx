'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface Order {
  _id: string;
  orderNumber: string;
  user: {
    name: {
      first: string;
      last: string;
    };
    email: string;
  };
  pricing: {
    total: number;
  };
  status: string;
  createdAt: string;
}

interface RecentOrdersProps {
  orders: Order[];
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-purple-100 text-purple-800';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-sm text-muted-foreground">No recent orders</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.slice(0, 5).map((order) => (
        <div key={order._id} className="flex items-center space-x-4">
          <Avatar className="h-9 w-9">
            <AvatarImage src="" alt={order.user.name.first} />
            <AvatarFallback>
              {getInitials(order.user.name.first, order.user.name.last)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium leading-none">
                {order.user.name.first} {order.user.name.last}
              </p>
              <Badge className={getStatusColor(order.status)}>
                {order.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                #{order.orderNumber}
              </p>
              <p className="text-sm font-medium">
                ₹{order.pricing.total.toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}