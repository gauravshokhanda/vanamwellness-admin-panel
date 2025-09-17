'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  Calendar,
  Tag,
  Ruler,
  Weight,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDate, formatCurrency } from '@/lib/utils';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  category: string;
  subcategory: string;
  inventory: {
    quantity: number;
    lowStockThreshold: number;
    status: 'in_stock' | 'low_stock' | 'out_of_stock';
  };
  images: string[];
  status: 'active' | 'inactive' | 'draft';
  tags?: string[];
  specifications?: { key: string; value: string }[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  createdAt: string;
  updatedAt: string;
}

export default function ProductViewPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/products/${productId}`);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch product details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await axios.delete(`/products/${productId}`);
      toast({
        title: 'Success',
        description: 'Product deleted successfully',
      });
      router.push('/dashboard/products');
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete product',
        variant: 'destructive',
      });
    }
  };

  const getStockStatus = (product: Product) => {
    const { quantity, lowStockThreshold } = product.inventory;
    if (quantity === 0) return { status: 'out_of_stock', label: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (quantity <= lowStockThreshold) return { status: 'low_stock', label: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' };
    return { status: 'in_stock', label: 'In Stock', color: 'bg-green-100 text-green-800' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Package className="h-8 w-8 animate-pulse mx-auto mb-2" />
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Product not found</h3>
        <p className="text-muted-foreground mb-4">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Button onClick={() => router.push('/dashboard/products')}>
          Back to Products
        </Button>
      </div>
    );
  }

  const stockStatus = getStockStatus(product);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="text-muted-foreground">
              Product ID: {product._id}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={() => router.push(`/dashboard/products/${productId}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stock Alert */}
      {stockStatus.status !== 'in_stock' && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Inventory Alert:</strong> This product is {stockStatus.label.toLowerCase()}.
            {stockStatus.status === 'out_of_stock' 
              ? ' Please restock immediately.' 
              : ` Only ${product.inventory.quantity} units remaining.`}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent>
            {product.images.length > 0 ? (
              <div className="space-y-4">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`aspect-square bg-gray-100 rounded-md overflow-hidden border-2 ${
                          selectedImage === index ? 'border-primary' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <Package className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Details */}
        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Status:</span>
                <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                  {product.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Stock Status:</span>
                <Badge className={stockStatus.color}>
                  {stockStatus.label}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Category:</span>
                <span>{product.category}</span>
              </div>
              {product.subcategory && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">Subcategory:</span>
                  <span>{product.subcategory}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="font-medium">Created:</span>
                <span>{formatDate(product.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Updated:</span>
                <span>{formatDate(product.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Price:</span>
                <span className={product.discountedPrice ? 'line-through text-muted-foreground' : 'text-2xl font-bold'}>
                  {formatCurrency(product.price)}
                </span>
              </div>
              {product.discountedPrice && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">Discounted Price:</span>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(product.discountedPrice)}
                  </span>
                </div>
              )}
              {product.discountedPrice && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">Discount:</span>
                  <Badge variant="secondary">
                    {Math.round(((product.price - product.discountedPrice) / product.price) * 100)}% OFF
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventory */}
          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Current Stock:</span>
                <span className="text-2xl font-bold">{product.inventory.quantity}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Low Stock Threshold:</span>
                <span>{product.inventory.lowStockThreshold}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {product.description || 'No description available.'}
          </p>
        </CardContent>
      </Card>

      {/* Tags */}
      {product.tags && product.tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Tag className="mr-2 h-4 w-4" />
              Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag, index) => (
                <Badge key={index} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Specifications */}
      {product.specifications && product.specifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Specifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {product.specifications.map((spec, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <span className="font-medium">{spec.key}:</span>
                  <span>{spec.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Physical Properties */}
      {(product.weight || product.dimensions) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Ruler className="mr-2 h-4 w-4" />
              Physical Properties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {product.weight && (
              <div className="flex items-center justify-between">
                <span className="font-medium flex items-center">
                  <Weight className="mr-2 h-4 w-4" />
                  Weight:
                </span>
                <span>{product.weight} kg</span>
              </div>
            )}
            {product.dimensions && (
              <div className="flex items-center justify-between">
                <span className="font-medium">Dimensions (L×W×H):</span>
                <span>
                  {product.dimensions.length} × {product.dimensions.width} × {product.dimensions.height} cm
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}