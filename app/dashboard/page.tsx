'use client';

import { useEffect, useState } from 'react';
import { Clock, CheckCircle, XCircle, Users } from 'lucide-react';

interface Stats {
    pending: number;
    approved: number;
    rejected: number;
    total: number;
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats>({ pending: 0, approved: 0, rejected: 0, total: 0 });
    const [recent, setRecent] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
                    fetch('/api/admin/suggestions?status=pending&page=1&limit=1'),
                    fetch('/api/admin/suggestions?status=approved&page=1&limit=1'),
                    fetch('/api/admin/suggestions?status=rejected&page=1&limit=1'),
                ]);

                const pendingData = await pendingRes.json();
                const approvedData = await approvedRes.json();
                const rejectedData = await rejectedRes.json();

                setStats({
                    pending: pendingData.pagination?.total || 0,
                    approved: approvedData.pagination?.total || 0,
                    rejected: rejectedData.pagination?.total || 0,
                    total: (pendingData.pagination?.total || 0) + (approvedData.pagination?.total || 0) + (rejectedData.pagination?.total || 0),
                });

                const recentRes = await fetch('/api/admin/suggestions?status=pending&page=1&limit=5');
                const recentData = await recentRes.json();
                setRecent(recentData.data || []);
            } catch (e) {
                console.error('Failed to load dashboard data:', e);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const statCards = [
        { label: 'Tổng submissions', value: stats.total, icon: Users, color: 'bg-blue-500', bg: 'bg-blue-50' },
        { label: 'Chờ duyệt', value: stats.pending, icon: Clock, color: 'bg-amber-500', bg: 'bg-amber-50' },
        { label: 'Đã duyệt', value: stats.approved, icon: CheckCircle, color: 'bg-green-500', bg: 'bg-green-50' },
        { label: 'Đã từ chối', value: stats.rejected, icon: XCircle, color: 'bg-red-500', bg: 'bg-red-50' },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Đang tải...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Tổng quan</h2>
                <p className="text-gray-500 mt-1">Thống kê nhanh về dữ liệu crowdsourced</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => (
                    <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className="text-3xl font-bold mt-1">{card.value}</p>
                            </div>
                            <div className={`w-12 h-12 ${card.bg} rounded-lg flex items-center justify-center`}>
                                <card.icon className={`w-6 h-6 ${card.color.replace('bg-', 'text-')}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-xl border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold">Submissions gần đây</h3>
                </div>
                {recent.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">Chưa có submission nào</div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {recent.map((item) => (
                            <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                                <div>
                                    <p className="font-medium">{item.ten_quan}</p>
                                    <p className="text-sm text-gray-500">{item.dia_chi}</p>
                                </div>
                                <span className="text-sm text-gray-400">
                                    {new Date(item.server_received_at).toLocaleDateString('vi-VN')}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
