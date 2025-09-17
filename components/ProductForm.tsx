"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save, Upload, X, Plus, Minus, Package, ImageIcon, Move } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";

interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  sku: string;
  category: string;
  subcategory: string;
  brand: string;
  basePrice: number;
  costPrice: number;
  salePrice?: number;
  usage: string;
  weight: number;
  inventory: {
    stock: number;
    lowStockThreshold: number;
    reserved: number;
    sold: number;
    trackQuantity: boolean;
  };
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  images: {
    url: string;
    alt: string;
    isPrimary: boolean;
    order: number;
  }[];
  status: "active" | "inactive" | "draft";
  tags: string[];
  specifications: { name: string; value: string }[];
}

interface ProductFormProps {
  productId?: string;
  onSave?: (product: any) => void;
  onCancel?: () => void;
}

const categories = [
  "Ayurvedic Medicines",
  "Herbal Supplements",
  "Personal Care",
  "Health & Wellness",
  "Beauty Products",
  "Organic Foods",
  "Essential Oils",
  "Traditional Remedies",
];

const subcategories: Record<string, string[]> = {
  "Ayurvedic Medicines": ["Tablets", "Capsules", "Syrups", "Powders", "Oils"],
  "Herbal Supplements": [
    "Immunity Boosters",
    "Digestive Health",
    "Joint Care",
    "Heart Health",
  ],
  "Personal Care": ["Skincare", "Haircare", "Oral Care", "Body Care"],
  "Health & Wellness": [
    "Vitamins",
    "Minerals",
    "Protein Supplements",
    "Weight Management",
  ],
  "Beauty Products": ["Face Care", "Body Care", "Hair Care", "Makeup"],
  "Organic Foods": ["Grains", "Spices", "Teas", "Honey", "Ghee"],
  "Essential Oils": ["Single Oils", "Blends", "Carrier Oils", "Aromatherapy"],
  "Traditional Remedies": ["Churnas", "Rishtas", "Bhasmas", "Lehyams"],
};

export default function ProductForm({
  productId,
  onSave,
  onCancel,
}: ProductFormProps) {
  const { toast } = useToast();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    sku: "",
    category: "",
    subcategory: "",
    brand: "",
    basePrice: 0,
    costPrice: 0,
    salePrice: undefined,
    usage: "",
    weight: 0,
    inventory: {
      stock: 0,
      lowStockThreshold: 10,
      reserved: 0,
      sold: 0,
      trackQuantity: true,
    },
    dimensions: {
      length: 0,
      width: 0,
      height: 0,
    },
    images: [],
    status: "active",
    tags: [],
    specifications: [],
  });

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:5000/api/v1/products/${productId}`,
        {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );
      const product = response.data.data;

      setFormData({
        name: product.name || "",
        slug: product.slug || "",
        description: product.description || "",
        shortDescription: product.shortDescription || "",
        sku: product.sku || "",
        category: product.category || "",
        subcategory: product.subcategory || "",
        brand: product.brand || "",
        basePrice: product.basePrice || 0,
        costPrice: product.costPrice || 0,
        salePrice: product.salePrice,
        usage: product.usage || "",
        weight: product.weight || 0,
        inventory: {
          stock: product.inventory?.stock || 0,
          lowStockThreshold: product.inventory?.lowStockThreshold || 10,
          reserved: product.inventory?.reserved || 0,
          sold: product.inventory?.sold || 0,
          trackQuantity: product.inventory?.trackQuantity ?? true,
        },
        dimensions: {
          length: product.dimensions?.length || 0,
          width: product.dimensions?.width || 0,
          height: product.dimensions?.height || 0,
        },
        images: product.images || [],
        status: product.status || "active",
        tags: product.tags || [],
        specifications: product.specifications || [],
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      toast({
        title: "Error",
        description: "Failed to fetch product details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Comprehensive validation to match backend requirements
    if (
      !formData.name ||
      !formData.slug ||
      !formData.description ||
      !formData.shortDescription ||
      !formData.sku ||
      !formData.category ||
      !formData.brand ||
      !formData.usage ||
      formData.basePrice <= 0 ||
      formData.costPrice <= 0 ||
      formData.weight <= 0 ||
      formData.dimensions.length <= 0 ||
      formData.dimensions.width <= 0 ||
      formData.dimensions.height <= 0 ||
      formData.inventory.stock < 0 ||
      formData.images.length === 0
    ) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields with valid values. At least one image is required.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      const productData = {
        ...formData,
        images: formData.images.map((img, index) => ({
          url: img.url,
          alt: img.alt || formData.name,
          isPrimary: index === 0,
          order: index,
        })),
      };

      let response;
      if (productId) {
        response = await axios.put(
          `http://localhost:5000/api/v1/products/${productId}`,
          productData,
          {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }
        );
      } else {
        response = await axios.post(
          "http://localhost:5000/api/v1/products",
          productData,
          {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }
        );
      }

      toast({
        title: "Success",
        description: `Product ${
          productId ? "updated" : "created"
        } successfully`,
      });

      if (onSave) {
        onSave(response.data.data);
      }
    } catch (error: any) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          `Failed to ${productId ? "update" : "create"} product`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploading(true);
      
      // Use the multiple images endpoint for batch upload
      const formDataObj = new FormData();
      Array.from(files).forEach((file) => {
        formDataObj.append("images", file);
      });

      const response = await axios.post(
        "http://localhost:5000/api/v1/upload/images",
        formDataObj,
        {
          headers: { 
            "Content-Type": "multipart/form-data",
            "Authorization": `Bearer ${token}`
          },
        }
      );

      // Handle response - backend returns data array with objects containing url property
      const uploadedImages = response.data.data || [];
      const newImages = uploadedImages.map((imageData: any, idx: number) => ({
        url: imageData.url,
        alt: formData.name || `Product image ${formData.images.length + idx + 1}`,
        isPrimary: formData.images.length === 0 && idx === 0, // First image is primary if no images exist
        order: formData.images.length + idx,
      }));

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages],
      }));

      toast({
        title: "Success",
        description: `${newImages.length} image(s) uploaded successfully`,
      });
      
      // Clear the file input
      e.target.value = '';
    } catch (error: any) {
      console.error("Error uploading images:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to upload images",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index).map((img, idx) => ({
        ...img,
        isPrimary: idx === 0, // First remaining image becomes primary
        order: idx,
      })),
    }));
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    setFormData((prev) => {
      const newImages = [...prev.images];
      const [movedImage] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, movedImage);
      
      // Update order and primary status
      return {
        ...prev,
        images: newImages.map((img, idx) => ({
          ...img,
          isPrimary: idx === 0,
          order: idx,
        })),
      };
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (files.length === 0) return;
    
    // Create a synthetic event to reuse the existing upload logic
    const syntheticEvent = {
      target: { files, value: '' }
    } as unknown as React.ChangeEvent<HTMLInputElement>;
    
    await handleImageUpload(syntheticEvent);
  };

  const addTag = () => {
    setFormData((prev) => ({
      ...prev,
      tags: [...prev.tags, ""],
    }));
  };

  const updateTag = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.map((tag, i) => (i === index ? value : tag)),
    }));
  };

  const removeTag = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const addSpecification = () => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { name: "", value: "" }],
    }));
  };

  const updateSpecification = (
    index: number,
    field: "name" | "value",
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      specifications: prev.specifications.map((spec, i) =>
        i === index ? { ...spec, [field]: value } : spec
      ),
    }));
  };

  const removeSpecification = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  if (loading && productId) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Package className="mx-auto h-8 w-8 animate-spin" />
          <p className="mt-2 text-sm text-muted-foreground">
            Loading product...
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Enter the basic details of your product
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter product name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, slug: e.target.value }))
                }
                placeholder="product-slug"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortDescription">Short Description *</Label>
            <Textarea
              id="shortDescription"
              value={formData.shortDescription}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  shortDescription: e.target.value,
                }))
              }
              placeholder="Brief description of the product"
              rows={2}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Detailed description of the product"
              rows={4}
              required
            />
          </div>
        </CardContent>
      </Card>

      {/* Product Details */}
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, sku: e.target.value }))
                }
                placeholder="Product SKU"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Brand *</Label>
              <Input
                id="brand"
                value={formData.brand}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, brand: e.target.value }))
                }
                placeholder="Brand name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="usage">Usage *</Label>
              <Input
                id="usage"
                value={formData.usage}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, usage: e.target.value }))
                }
                placeholder="How to use this product"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    category: value,
                    subcategory: "",
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Select
                value={formData.subcategory}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, subcategory: value }))
                }
                disabled={!formData.category}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subcategory" />
                </SelectTrigger>
                <SelectContent>
                  {formData.category &&
                    subcategories[formData.category]?.map((subcategory) => (
                      <SelectItem key={subcategory} value={subcategory}>
                        {subcategory}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="costPrice">Cost Price *</Label>
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.costPrice}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    costPrice: parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="basePrice">Base Price *</Label>
              <Input
                id="basePrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.basePrice}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    basePrice: parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salePrice">Sale Price</Label>
              <Input
                id="salePrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.salePrice || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    salePrice: parseFloat(e.target.value) || undefined,
                  }))
                }
                placeholder="0.00"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Physical Properties */}
      <Card>
        <CardHeader>
          <CardTitle>Physical Properties</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (g) *</Label>
              <Input
                id="weight"
                type="number"
                min="0"
                value={formData.weight}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    weight: parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="length">Length (cm) *</Label>
              <Input
                id="length"
                type="number"
                min="0"
                value={formData.dimensions.length}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    dimensions: {
                      ...prev.dimensions,
                      length: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="width">Width (cm) *</Label>
              <Input
                id="width"
                type="number"
                min="0"
                value={formData.dimensions.width}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    dimensions: {
                      ...prev.dimensions,
                      width: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (cm) *</Label>
              <Input
                id="height"
                type="number"
                min="0"
                value={formData.dimensions.height}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    dimensions: {
                      ...prev.dimensions,
                      height: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={formData.inventory.stock}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    inventory: {
                      ...prev.inventory,
                      stock: parseInt(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reserved">Reserved</Label>
              <Input
                id="reserved"
                type="number"
                min="0"
                value={formData.inventory.reserved}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    inventory: {
                      ...prev.inventory,
                      reserved: parseInt(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sold">Sold</Label>
              <Input
                id="sold"
                type="number"
                min="0"
                value={formData.inventory.sold}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    inventory: {
                      ...prev.inventory,
                      sold: parseInt(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
              <Input
                id="lowStockThreshold"
                type="number"
                min="0"
                value={formData.inventory.lowStockThreshold}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    inventory: {
                      ...prev.inventory,
                      lowStockThreshold: parseInt(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Product Images</CardTitle>
          <CardDescription>
            Upload multiple images for your product. Drag and drop files or click to browse. First image will be used as the main image.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Area */}
          <div 
            className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
              dragOver 
                ? 'border-primary bg-primary/5' 
                : 'border-gray-300 hover:border-gray-400'
            } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="text-center">
              <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="flex items-center justify-center gap-4">
                <Input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="flex-1 max-w-xs"
                />
                <Button type="button" disabled={uploading} size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload"}
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Drag and drop images here, or click to browse
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Supports: JPG, PNG, GIF (Max 10MB each)
              </p>
            </div>
          </div>

          {/* Image Preview Grid */}
          {formData.images.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Uploaded Images ({formData.images.length})</h4>
                <p className="text-xs text-gray-500">Drag images to reorder</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.images.map((image, index) => (
                  <div 
                    key={`${image.url}-${index}`} 
                    className="relative group cursor-move"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', index.toString());
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                      if (fromIndex !== index) {
                        moveImage(fromIndex, index);
                      }
                    }}
                  >
                    <div className="relative overflow-hidden rounded-lg border-2 border-gray-200 hover:border-primary transition-colors">
                      <img
                        src={image.url.startsWith('http') ? image.url : `http://localhost:5000${image.url}`}
                        alt={image.alt || `Product ${index + 1}`}
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/placeholder-image.png'; // Fallback image
                        }}
                      />
                      
                      {/* Move Handle */}
                      <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-black/50 rounded p-1">
                          <Move className="h-3 w-3 text-white" />
                        </div>
                      </div>
                      
                      {/* Remove Button */}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      
                      {/* Primary Badge */}
                      {index === 0 && (
                        <Badge
                          className="absolute bottom-2 left-2 text-xs"
                          variant="default"
                        >
                          Main
                        </Badge>
                      )}
                      
                      {/* Image Order */}
                      <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                        {index + 1}
                      </div>
                    </div>
                    
                    {/* Image Info */}
                    <div className="mt-2 text-xs text-gray-500 truncate">
                      {image.alt || `Image ${index + 1}`}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Upload More Button */}
              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
                  disabled={uploading}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add More Images
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags */}
      <Card>
        <CardHeader>
          <CardTitle>Tags</CardTitle>
          <CardDescription>
            Add tags to help customers find your product
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Button type="button" onClick={addTag} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Tag
            </Button>
          </div>

          {formData.tags.length > 0 && (
            <div className="space-y-2">
              {formData.tags.map((tag, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={tag}
                    onChange={(e) => updateTag(index, e.target.value)}
                    placeholder="Enter tag"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeTag(index)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Specifications */}
      <Card>
        <CardHeader>
          <CardTitle>Specifications</CardTitle>
          <CardDescription>
            Add detailed specifications for your product
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Button type="button" onClick={addSpecification} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Specification
            </Button>
          </div>

          {formData.specifications.length > 0 && (
            <div className="space-y-2">
              {formData.specifications.map((spec, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={spec.name}
                    onChange={(e) =>
                      updateSpecification(index, "name", e.target.value)
                    }
                    placeholder="Specification name"
                    className="flex-1"
                  />
                  <Input
                    value={spec.value}
                    onChange={(e) =>
                      updateSpecification(index, "value", e.target.value)
                    }
                    placeholder="Specification value"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeSpecification(index)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status */}
      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="status">Product Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: "active" | "inactive" | "draft") =>
                setFormData((prev) => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading
            ? "Saving..."
            : productId
            ? "Update Product"
            : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
