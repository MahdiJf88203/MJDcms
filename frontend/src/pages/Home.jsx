import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Package, Tag, FolderTree, TrendingUp } from 'lucide-react';

export default function Home() {
    const stats = [
        { icon: Package, label: 'محصولات', value: '0', color: 'text-blue-500' },
        { icon: Tag, label: 'برندها', value: '9', color: 'text-green-500' },
        { icon: FolderTree, label: 'دسته‌بندی‌ها', value: '0', color: 'text-purple-500' },
        { icon: TrendingUp, label: 'فروش امروز', value: '0', color: 'text-orange-500' },
    ];

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">داشبورد</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={stat.label}>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                        <p className="text-3xl font-bold mt-2">{stat.value}</p>
                                    </div>
                                    <Icon className={`${stat.color}`} size={40} />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>خوش آمدید!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">
                        از منوی سمت راست می‌توانید به بخش‌های مختلف سیستم دسترسی داشته باشید.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
