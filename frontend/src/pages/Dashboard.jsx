import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import {
    LayoutDashboard,
    Package,
    Tag,
    FolderTree,
    FileText,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
    const { user, logout } = useAuthStore();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const menuItems = [
        { path: '/', icon: LayoutDashboard, label: 'داشبورد' },
        { path: '/products', icon: Package, label: 'محصولات' },
        { path: '/brands', icon: Tag, label: 'برندها' },
        { path: '/categories', icon: FolderTree, label: 'دسته‌بندی‌ها' },
        { path: '/pdf', icon: FileText, label: 'تولید PDF' },
    ];

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="bg-card border-b border-border sticky top-0 z-50">
                <div className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </Button>
                        <img src="/logo.png" alt="MJD" className="h-10" />
                        <h1 className="text-xl font-bold">سیستم مدیریت محصولات</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">
                            {user?.username}
                        </span>
                        <Button variant="ghost" size="icon" onClick={logout}>
                            <LogOut size={20} />
                        </Button>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <motion.aside
                            initial={{ x: -300 }}
                            animate={{ x: 0 }}
                            exit={{ x: -300 }}
                            transition={{ type: 'spring', damping: 20 }}
                            className="w-64 bg-card border-l border-border min-h-[calc(100vh-73px)] sticky top-[73px]"
                        >
                            <nav className="p-4 space-y-2">
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = location.pathname === item.path;
                                    return (
                                        <Link key={item.path} to={item.path}>
                                            <div
                                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'hover:bg-accent hover:text-accent-foreground'
                                                    }`}
                                            >
                                                <Icon size={20} />
                                                <span className="font-medium">{item.label}</span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Main Content */}
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
