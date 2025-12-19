import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandsAPI } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Brands() {
    const [showForm, setShowForm] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [formData, setFormData] = useState({ name: '', is_active: true });
    const queryClient = useQueryClient();

    // Fetch brands
    const { data: brands, isLoading } = useQuery({
        queryKey: ['brands'],
        queryFn: async () => {
            const response = await brandsAPI.list();
            return response.data.results || response.data;
        },
    });

    // Create/Update mutation
    const saveMutation = useMutation({
        mutationFn: (data) => {
            if (editingBrand) {
                return brandsAPI.update(editingBrand.id, data);
            }
            return brandsAPI.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['brands']);
            setShowForm(false);
            setEditingBrand(null);
            setFormData({ name: '', is_active: true });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id) => brandsAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['brands']);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    const handleEdit = (brand) => {
        setEditingBrand(brand);
        setFormData({ name: brand.name, is_active: brand.is_active });
        setShowForm(true);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">مدیریت برندها</h2>
                <Button onClick={() => setShowForm(!showForm)}>
                    <Plus size={20} className="ml-2" />
                    افزودن برند
                </Button>
            </div>

            {/* Form */}
            {showForm && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>{editingBrand ? 'ویرایش برند' : 'افزودن برند جدید'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">نام برند</label>
                                    <Input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="مثال: Green Lion"
                                        required
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="w-4 h-4"
                                    />
                                    <label htmlFor="is_active" className="text-sm">فعال</label>
                                </div>
                                <div className="flex gap-2">
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? 'در حال ذخیره...' : 'ذخیره'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowForm(false);
                                            setEditingBrand(null);
                                            setFormData({ name: '', is_active: true });
                                        }}
                                    >
                                        انصراف
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Brands Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {isLoading ? (
                    <div className="col-span-full text-center py-8">در حال بارگذاری...</div>
                ) : brands?.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                        برندی یافت نشد
                    </div>
                ) : (
                    brands?.map((brand) => (
                        <motion.div
                            key={brand.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                        >
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                                <Tag className="text-primary" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">{brand.name}</h3>
                                                <span className={`text-xs ${brand.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                                    {brand.is_active ? 'فعال' : 'غیرفعال'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => handleEdit(brand)}
                                            >
                                                <Edit size={16} />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => {
                                                    if (confirm('آیا مطمئن هستید؟')) {
                                                        deleteMutation.mutate(brand.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} className="text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
