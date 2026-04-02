'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    BarChart3,
    LogOut,
} from 'lucide-react';

const navItems = [
    { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { href: '/dashboard/suggestions', label: 'Chờ duyệt', icon: Clock },
    { href: '/dashboard/approved', label: 'Đã duyệt', icon: CheckCircle },
    { href: '/dashboard/rejected', label: 'Đã từ chối', icon: XCircle },
    { href: '/dashboard/missing', label: 'Thiếu dữ liệu', icon: AlertTriangle },
    { href: '/dashboard/analytics', label: 'Thống kê', icon: BarChart3 },
];

export default function Sidebar() {
    const pathname = usePathname();

    const handleLogout = () => {
        document.cookie = 'admin_auth=; path=/; max-age=0';
        window.location.href = '/login';
    };

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
            <div className="p-6 border-b border-gray-200">
                <h1 className="text-xl font-bold text-orange-600">🍜 FoodTour Admin</h1>
                <p className="text-xs text-gray-500 mt-1">Quản lý dữ liệu crowdsourced</p>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                isActive
                                    ? 'bg-orange-50 text-orange-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors w-full"
                >
                    <LogOut className="w-5 h-5" />
                    Đăng xuất
                </button>
            </div>
        </aside>
    );
}
