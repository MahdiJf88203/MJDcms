import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesAPI } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Plus, Edit, Trash2, FolderTree, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Categories() {
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({ name: '', parent: null, description: '' });
    const queryClient = useQueryClient();

    // Fetch categories
    const { data: categories, isLoading } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await categoriesAPI.list({ all: true });
            return response.data.results || response.data;
        },
    });

    // Create/Update mutation
    const saveMutation = useMutation({
        mutationFn: (data) => {
            if (editingCategory) {
                return categoriesAPI.update(editingCategory.id, data);
            }
            return categoriesAPI.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['categories']);
            setShowForm(false);
            setEditingCategory(null);
            setFormData({ name: '', parent: null, description: '' });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id) => categoriesAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['categories']);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            parent: category.parent,
            description: category.description || '',
        });
        setShowForm(true);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">مدیریت دسته‌بندی‌ها</h2>
                <Button onClick={() => setShowForm(!showForm)}>
                    <Plus size={20} className="ml-2" />
                    افزودن دسته‌بندی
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
                            <CardTitle>
                                {editingCategory ? 'ویرایش دسته‌بندی' : 'افزودن دسته‌بندی جدید'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">نام دسته‌بندی</label>
                                    <Input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="مثال: پاوربانک"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">دسته‌بندی والد (اختیاری)</label>
                                    <select
                                        value={formData.parent || ''}
                                        onChange={(e) => setFormData({ ...formData, parent: e.target.value || null })}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    >
                                        <option value="">بدون والد (دسته اصلی)</option>
                                        {categories?.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.full_path}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">توضیحات</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full min-h-20 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="توضیحات دسته‌بندی..."
                                    />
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
                                            setEditingCategory(null);
                                            setFormData({ name: '', parent: null, description: '' });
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

            {/* Categories List */}
            <div className="space-y-3">
                {isLoading ? (
                    <div className="text-center py-8">در حال بارگذاری...</div>
                ) : categories?.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            دسته‌بندی یافت نشد
                        </CardContent>
                    </Card>
                ) : (
                    categories?.map((category) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <FolderTree className="text-primary" size={24} />
                                            <div>
                                                <h3 className="font-semibold">{category.full_path}</h3>
                                                {category.description && (
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {category.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => handleEdit(category)}
                                            >
                                                <Edit size={16} />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => {
                                                    if (confirm('آیا مطمئن هستید؟')) {
                                                        deleteMutation.mutate(category.id);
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
