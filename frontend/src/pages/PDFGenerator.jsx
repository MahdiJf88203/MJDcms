import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { brandsAPI, categoriesAPI, pdfAPI } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { FileText, Download } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PDFGenerator() {
    const [outputType, setOutputType] = useState('brand');
    const [selectedId, setSelectedId] = useState('');
    const [currencyType, setCurrencyType] = useState('toman');
    const [isGenerating, setIsGenerating] = useState(false);

    // Fetch brands
    const { data: brands } = useQuery({
        queryKey: ['brands'],
        queryFn: async () => {
            const response = await brandsAPI.list();
            return response.data.results || response.data;
        },
    });

    // Fetch categories
    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await categoriesAPI.list({ all: true });
            return response.data.results || response.data;
        },
    });

    const handleGenerate = async () => {
        if (!selectedId) {
            alert('لطفاً یک مورد را انتخاب کنید');
            return;
        }

        setIsGenerating(true);
        try {
            const response = await pdfAPI.generate({
                type: outputType,
                id: selectedId,
                currency: currencyType,
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `price_list_${Date.now()}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            alert('خطا در تولید PDF: ' + (error.response?.data?.error || error.message));
        } finally {
            setIsGenerating(false);
        }
    };

    const items = outputType === 'brand' ? brands : categories;

    return (
        <div>
            <div className="flex items-center gap-3 mb-6">
                <FileText size={32} className="text-primary" />
                <h2 className="text-3xl font-bold">تولید لیست قیمت PDF</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Configuration Panel */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>تنظیمات خروجی</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Output Type */}
                            <div>
                                <label className="block text-sm font-medium mb-3">نوع خروجی</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => {
                                            setOutputType('brand');
                                            setSelectedId('');
                                        }}
                                        className={`p-4 rounded-lg border-2 transition-all ${outputType === 'brand'
                                                ? 'border-primary bg-primary/10'
                                                : 'border-border hover:border-primary/50'
                                            }`}
                                    >
                                        <div className="font-semibold">بر اساس برند</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            تمام محصولات یک برند
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setOutputType('category');
                                            setSelectedId('');
                                        }}
                                        className={`p-4 rounded-lg border-2 transition-all ${outputType === 'category'
                                                ? 'border-primary bg-primary/10'
                                                : 'border-border hover:border-primary/50'
                                            }`}
                                    >
                                        <div className="font-semibold">بر اساس دسته‌بندی</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            تمام محصولات یک دسته
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Selection */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    انتخاب {outputType === 'brand' ? 'برند' : 'دسته‌بندی'}
                                </label>
                                <select
                                    value={selectedId}
                                    onChange={(e) => setSelectedId(e.target.value)}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">انتخاب کنید...</option>
                                    {items?.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.full_path || item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Currency Type */}
                            <div>
                                <label className="block text-sm font-medium mb-3">نوع قیمت</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { value: 'aed', label: 'درهم (AED)', desc: 'قیمت به درهم' },
                                        { value: 'toman', label: 'تومان', desc: 'قیمت به تومان' },
                                        { value: 'credit', label: 'قرضی', desc: 'با افزایش قرضی' },
                                        { value: 'retail', label: 'تک‌فروشی', desc: 'با افزایش تک‌فروشی' },
                                    ].map((type) => (
                                        <button
                                            key={type.value}
                                            onClick={() => setCurrencyType(type.value)}
                                            className={`p-3 rounded-lg border-2 transition-all text-right ${currencyType === type.value
                                                    ? 'border-primary bg-primary/10'
                                                    : 'border-border hover:border-primary/50'
                                                }`}
                                        >
                                            <div className="font-semibold text-sm">{type.label}</div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {type.desc}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Generate Button */}
                            <Button
                                onClick={handleGenerate}
                                disabled={!selectedId || isGenerating}
                                className="w-full"
                                size="lg"
                            >
                                <Download size={20} className="ml-2" />
                                {isGenerating ? 'در حال تولید PDF...' : 'تولید و دانلود PDF'}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Preview/Info Panel */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>اطلاعات خروجی</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="bg-secondary/50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">ویژگی‌های PDF:</h4>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li>✓ فرمت A4 استاندارد</li>
                                    <li>✓ راست‌چین و فارسی</li>
                                    <li>✓ شامل لوگوی بازرگانی درویشی</li>
                                    <li>✓ تاریخ شمسی روز</li>
                                    <li>✓ جدول مرتب با تصاویر محصولات</li>
                                    <li>✓ فقط محصولات موجود</li>
                                </ul>
                            </div>

                            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                                    نکات مهم:
                                </h4>
                                <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
                                    <li>• قیمت‌های تومانی به نزدیک‌ترین 1000 تومان گرد شده‌اند</li>
                                    <li>• قیمت قرضی و تک‌فروشی با درصد افزایش محاسبه می‌شود</li>
                                    <li>• محصولات ناموجود در PDF نمایش داده نمی‌شوند</li>
                                </ul>
                            </div>

                            {selectedId && (
                                <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                                        آماده تولید:
                                    </h4>
                                    <p className="text-sm text-green-800 dark:text-green-200">
                                        {outputType === 'brand' ? 'برند' : 'دسته‌بندی'}:{' '}
                                        <span className="font-semibold">
                                            {items?.find((i) => i.id === parseInt(selectedId))?.name ||
                                                items?.find((i) => i.id === parseInt(selectedId))?.full_path}
                                        </span>
                                    </p>
                                    <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                                        نوع قیمت:{' '}
                                        <span className="font-semibold">
                                            {currencyType === 'aed' && 'درهم'}
                                            {currencyType === 'toman' && 'تومان'}
                                            {currencyType === 'credit' && 'قرضی'}
                                            {currencyType === 'retail' && 'تک‌فروشی'}
                                        </span>
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
