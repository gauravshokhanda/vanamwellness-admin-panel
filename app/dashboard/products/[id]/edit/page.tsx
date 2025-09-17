'use client';

import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const handleSave = (product: any) => {
    // Redirect to products page after successful update
    router.push('/dashboard/products');
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Product</h1>
          <p className="text-muted-foreground">
            Update product information and inventory
          </p>
        </div>
      </div>

      <ProductForm 
        productId={productId} 
        onSave={handleSave} 
        onCancel={handleCancel} 
      />
    </div>
  );
}