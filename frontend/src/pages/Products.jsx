import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsAPI, brandsAPI, categoriesAPI } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Search, Plus, Edit, Trash2, Image as ImageIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatPrice } from '@/lib/utils';

const INITIAL_FORM_DATA = {
    name: '',
    brand: '',
    category: '',
    barcode: '',
    price_aed_under_10: '',
    price_aed_over_10: '',
    status: 'available',
    compatible: 'Universal',
    credit_markup_percent: 5.0,
    retail_markup_percent: 5.0,
};

export default function Products() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const queryClient = useQueryClient();

    // Fetch products
    const { data: products, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: async () => {
            const response = await productsAPI.list();
            return response.data.results || response.data;
        },
    });

    // Fetch brands for dropdown
    const { data: brands } = useQuery({
        queryKey: ['brands'],
        queryFn: async () => {
            const response = await brandsAPI.list({ all: true });
            return response.data.results || response.data;
        },
    });

    // Fetch categories for dropdown
    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await categoriesAPI.list({ all: true });
            return response.data.results || response.data;
        },
    });

    // Search products
    const { data: searchResults } = useQuery({
        queryKey: ['products-search', searchQuery],
        queryFn: async () => {
            if (!searchQuery) return null;
            const response = await productsAPI.search(searchQuery);
            return response.data.results;
        },
        enabled: searchQuery.length > 2,
    });

    // Create/Update mutation
    const saveMutation = useMutation({
        mutationFn: (data) => {
            if (editingProduct) {
                return productsAPI.update(editingProduct.id, data);
            }
            return productsAPI.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['products']);
            handleCloseForm();
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id) => productsAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['products']);
            setSelectedProduct(null);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            brand: product.brand,
            category: product.category,
            barcode: product.barcode,
            price_aed_under_10: product.price_aed_under_10,
            price_aed_over_10: product.price_aed_over_10,
            status: product.status,
            compatible: product.compatible,
            credit_markup_percent: product.credit_markup_percent,
            retail_markup_percent: product.retail_markup_percent,
        });
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingProduct(null);
        setFormData(INITIAL_FORM_DATA);
    };

    const displayProducts = searchResults || products || [];

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">مدیریت محصولات</h2>
                <Button onClick={() => setShowForm(true)}>
                    <Plus size={20} className="ml-2" />
                    افزودن محصول
                </Button>
            </div>

            {/* Product Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mb-8"
                    >
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>{editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}</CardTitle>
                                <Button variant="ghost" size="icon" onClick={handleCloseForm}>
                                    <X size={20} />
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">نام محصول</label>
                                        <Input
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="نام محصول را وارد کنید"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">برند</label>
                                        <select
                                            required
                                            className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                            value={formData.brand}
                                            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                        >
                                            <option value="">انتخاب برند</option>
                                            {brands?.map(brand => (
                                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">دسته‌بندی</label>
                                        <select
                                            required
                                            className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            <option value="">انتخاب دسته‌بندی</option>
                                            {categories?.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.full_path}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">بارکد</label>
                                        <Input
                                            required
                                            value={formData.barcode}
                                            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                            placeholder="بارکد محصول"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">قیمت زیر 10 (درهم)</label>
                                        <Input
                                            required
                                            type="number"
                                            step="0.01"
                                            value={formData.price_aed_under_10}
                                            onChange={(e) => setFormData({ ...formData, price_aed_under_10: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">قیمت بالای 10 (درهم)</label>
                                        <Input
                                            required
                                            type="number"
                                            step="0.01"
                                            value={formData.price_aed_over_10}
                                            onChange={(e) => setFormData({ ...formData, price_aed_over_10: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">وضعیت</label>
                                        <select
                                            className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <option value="available">موجود</option>
                                            <option value="unavailable">ناموجود</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">سازگاری</label>
                                        <Input
                                            value={formData.compatible}
                                            onChange={(e) => setFormData({ ...formData, compatible: e.target.value })}
                                        />
                                    </div>

                                    <div className="col-span-full flex gap-4 pt-4 border-t">
                                        <Button type="submit" disabled={saveMutation.isPending}>
                                            {saveMutation.isPending ? 'در حال ذخیره...' : 'ذخیره محصول'}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={handleCloseForm}>
                                            انصراف
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search Bar */}
            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <Input
                        type="text"
                        placeholder="جستجو بر اساس نام، بارکد یا مشخصات..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pr-10"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Product List */}
                <div className="lg:col-span-2 space-y-4">
                    {isLoading ? (
                        <div className="text-center py-8">در حال بارگذاری...</div>
                    ) : displayProducts.length === 0 ? (
                        <Card>
                            <CardContent className="py-8 text-center text-muted-foreground">
                                محصولی یافت نشد
                            </CardContent>
                        </Card>
                    ) : (
                        displayProducts.map((product) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                whileHover={{ scale: 1.02 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Card
                                    className={`cursor-pointer transition-all ${selectedProduct?.id === product.id
                                            ? 'ring-2 ring-primary'
                                            : ''
                                        }`}
                                    onClick={() => setSelectedProduct(product)}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center">
                                                {product.primary_image ? (
                                                    <img
                                                        src={product.primary_image}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <ImageIcon className="text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{product.name}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {product.brand_name} • {product.barcode}
                                                </p>
                                                <div className="flex gap-4 mt-2">
                                                    <span className="text-sm">
                                                        زیر 10: {formatPrice(product.price_toman_under_10)}
                                                    </span>
                                                    <span className="text-sm">
                                                        بالای 10: {formatPrice(product.price_toman_over_10)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={`px-3 py-1 rounded-full text-xs ${product.status === 'available'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                }`}>
                                                {product.status === 'available' ? 'موجود' : 'ناموجود'}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Product Detail Panel */}
                <div className="lg:col-span-1">
                    <AnimatePresence>
                        {selectedProduct ? (
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 50 }}
                            >
                                <Card className="sticky top-24">
                                    <CardHeader>
                                        <CardTitle>جزئیات محصول</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <h4 className="font-semibold mb-2">{selectedProduct.name}</h4>
                                            <p className="text-sm text-muted-foreground">
                                                برند: {selectedProduct.brand_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                دسته‌بندی: {selectedProduct.category_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                بارکد: {selectedProduct.barcode}
                                            </p>
                                        </div>

                                        <div className="border-t pt-4">
                                            <h5 className="font-medium mb-2">قیمت‌ها (تومان)</h5>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span>زیر 10 عدد:</span>
                                                    <span className="font-semibold">
                                                        {formatPrice(selectedProduct.price_toman_under_10)}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>بالای 10 عدد:</span>
                                                    <span className="font-semibold">
                                                        {formatPrice(selectedProduct.price_toman_over_10)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 pt-4">
                                            <Button
                                                variant="outline"
                                                className="flex-1"
                                                onClick={() => handleEdit(selectedProduct)}
                                            >
                                                <Edit size={16} className="ml-2" />
                                                ویرایش
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                className="flex-1"
                                                onClick={() => {
                                                    if (confirm('آیا مطمئن هستید؟')) {
                                                        deleteMutation.mutate(selectedProduct.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} className="ml-2" />
                                                حذف
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ) : (
                            <Card>
                                <CardContent className="py-12 text-center text-muted-foreground">
                                    یک محصول را انتخاب کنید
                                </CardContent>
                            </Card>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

