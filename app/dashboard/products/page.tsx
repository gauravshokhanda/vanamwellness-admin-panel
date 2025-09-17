"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";

/* ---------- Interfaces ---------- */
interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
  order: number;
  _id: string;
}

interface ProductInventory {
  trackQuantity: boolean;
  stock: number;
  lowStockThreshold: number;
  reserved: number;
  sold?: number;
  _id: string;
}

interface ProductSpecification {
  name: string;
  value: string;
  order: number;
  _id: string;
}

interface ProductDimension {
  length: number;
  width: number;
  height: number;
  unit: string;
  _id: string;
}

interface ProductReview {
  averageRating: number;
  totalReviews: number;
  items: any[];
}

interface ProductAnalytics {
  views: number;
  purchases: number;
  addToCarts: number;
  wishlistAdds: number;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  sku: string;
  category: string;
  subcategory: string;
  brand?: string;
  images: ProductImage[];
  basePrice: number;
  costPrice: number;
  currency: string;
  inventory: ProductInventory;
  specifications?: ProductSpecification[];
  benefits?: string[];
  usage?: string;
  warnings?: string[];
  certifications?: string[];
  status: "active" | "inactive" | "draft";
  featured: boolean;
  tags?: string[];
  weight?: number;
  dimensions?: ProductDimension;
  shippingClass?: string;
  taxClass?: string;
  reviews?: ProductReview;
  analytics?: ProductAnalytics;
  variants?: any[];
  ingredients?: any[];
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/* ---------- Component ---------- */
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const { toast } = useToast();
  const router = useRouter();
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/v1/products`);
      const products = response.data.data.products.map((p: any) => ({
        ...p,
        images: p.images.map((img: any) => {
          const finalUrl = img.url.startsWith("http")
            ? img.url
            : `${API_BASE}${img.url}`;
          return { ...img, url: finalUrl };
        }),
      }));
      setProducts(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`${API_BASE}/api/v1/products/${productId}`);
      setProducts(products.filter((p) => p._id !== productId));
      toast({
        title: "Success",
        description: "Product deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  const getStockStatus = (product: Product) => {
    const { stock, lowStockThreshold } = product.inventory;
    if (stock === 0)
      return {
        status: "out_of_stock",
        label: "Out of Stock",
        color: "bg-red-100 text-red-800",
      };
    if (stock <= lowStockThreshold)
      return {
        status: "low_stock",
        label: "Low Stock",
        color: "bg-yellow-100 text-yellow-800",
      };
    return {
      status: "in_stock",
      label: "In Stock",
      color: "bg-green-100 text-green-800",
    };
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;
    const stockStatus = getStockStatus(product).status;
    const matchesStock = stockFilter === "all" || stockStatus === stockFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  const categories = [...new Set(products.map((p) => p.category))];
  const lowStockCount = products.filter(
    (p) => getStockStatus(p).status === "low_stock"
  ).length;
  const outOfStockCount = products.filter(
    (p) => getStockStatus(p).status === "out_of_stock"
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Package className="h-8 w-8 animate-pulse mx-auto mb-2" />
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">
            Manage your product inventory and catalog
          </p>
        </div>
        <Button
          onClick={() => router.push("/dashboard/products/add")}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Stock Alerts */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Inventory Alert:</strong> {outOfStockCount} products are out
            of stock
            {lowStockCount > 0 &&
              `, ${lowStockCount} products are low in stock`}
            .
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const stockStatus = getStockStatus(product);
          return (
            <Card key={product._id} className="overflow-hidden">
              <div className="aspect-square bg-gray-100 relative">
                {product.images.length > 0 ? (
                  <img
                    src={product.images[0].url}
                    alt={product.images[0]?.alt || product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Package className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2 space-y-1">
                  <Badge className={`${stockStatus.color} text-xs`}>
                    {stockStatus.label}
                  </Badge>
                  <Badge
                    variant={
                      product.status === "active" ? "default" : "secondary"
                    }
                    className="text-xs block"
                  >
                    {product.status}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <h3 className="font-semibold line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">₹{product.basePrice}</p>
                      {product.costPrice && (
                        <p className="text-sm text-muted-foreground line-through">
                          ₹{product.costPrice}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        Stock: {product.inventory.stock}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          (window.location.href = `/dashboard/products/${product._id}`)
                        }
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          (window.location.href = `/dashboard/products/${product._id}/edit`)
                        }
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteProduct(product._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm ||
              categoryFilter !== "all" ||
              statusFilter !== "all" ||
              stockFilter !== "all"
                ? "Try adjusting your filters to see more products."
                : "Get started by adding your first product."}
            </p>
            <Button
              onClick={() => router.push("/dashboard/products/add")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
