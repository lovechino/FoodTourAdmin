'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

const COLORS = ['#f97316', '#22c55e', '#ef4444', '#3b82f6', '#a855f7'];

export default function AnalyticsPage() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
                    fetch('/api/admin/suggestions?status=pending&page=1&limit=1'),
                    fetch('/api/admin/suggestions?status=approved&page=1&limit=1'),
                    fetch('/api/admin/suggestions?status=rejected&page=1&limit=1'),
                ]);

                const pData = await pendingRes.json();
                const aData = await approvedRes.json();
                const rData = await rejectedRes.json();

                setStats({
                    pending: pData.pagination?.total || 0,
                    approved: aData.pagination?.total || 0,
                    rejected: rData.pagination?.total || 0,
                });
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const total = stats.pending + stats.approved + stats.rejected;
    const approvalRate = total > 0 ? ((stats.approved / total) * 100).toFixed(1) : '0';

    const pieData = [
        { name: 'Chờ duyệt', value: stats.pending, color: '#f59e0b' },
        { name: 'Đã duyệt', value: stats.approved, color: '#22c55e' },
        { name: 'Đã từ chối', value: stats.rejected, color: '#ef4444' },
    ];

    const mockDailyData = Array.from({ length: 14 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - 13 + i);
        return {
            date: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
            submissions: Math.floor(Math.random() * 10) + 1,
            approved: Math.floor(Math.random() * 8),
        };
    });

    const mockCityData = [
        { city: 'Hà Nội', count: Math.floor(stats.total * 0.4) },
        { city: 'Đà Nẵng', count: Math.floor(stats.total * 0.3) },
        { city: 'Hải Phòng', count: Math.floor(stats.total * 0.15) },
        { city: 'Hạ Long', count: Math.floor(stats.total * 0.1) },
        { city: 'Khác', count: Math.floor(stats.total * 0.05) },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Thống kê</h2>
                <p className="text-gray-500 mt-1">Phân tích chi tiết về dữ liệu crowdsourced</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4">Tỷ lệ duyệt</h3>
                    <div className="flex items-center justify-center">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="text-center mt-2">
                        <p className="text-3xl font-bold text-green-600">{approvalRate}%</p>
                        <p className="text-sm text-gray-500">Tỷ lệ duyệt thành công</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4">Submissions theo ngày (14 ngày)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={mockDailyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="submissions" stroke="#f97316" strokeWidth={2} name="Submissions" />
                            <Line type="monotone" dataKey="approved" stroke="#22c55e" strokeWidth={2} name="Đã duyệt" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4">Submissions theo thành phố</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={mockCityData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="city" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4">Tổng kết</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                            <span className="text-amber-700 font-medium">Chờ duyệt</span>
                            <span className="text-2xl font-bold text-amber-600">{stats.pending}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <span className="text-green-700 font-medium">Đã duyệt</span>
                            <span className="text-2xl font-bold text-green-600">{stats.approved}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                            <span className="text-red-700 font-medium">Đã từ chối</span>
                            <span className="text-2xl font-bold text-red-600">{stats.rejected}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                            <span className="text-blue-700 font-medium">Tổng cộng</span>
                            <span className="text-2xl font-bold text-blue-600">{total}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
