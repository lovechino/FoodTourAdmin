'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { formatRelativeDate } from '@/lib/utils';
import type { FoodSuggestion } from '@/types';

export default function ApprovedPage() {
    const [items, setItems] = useState<FoodSuggestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const res = await fetch(`/api/admin/suggestions?status=approved&page=${page}&limit=20`);
                const data = await res.json();
                setItems(data.data || []);
                setTotalPages(data.pagination?.total_pages || 1);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [page]);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Đã duyệt</h2>
                <p className="text-gray-500 mt-1">Lịch sử submissions đã được merge vào DB</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Quán</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Món</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Địa chỉ</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">User</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Duyệt bởi</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Ngày duyệt</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map(item => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">{item.ten_quan}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.ten_mon || '—'}</td>
                                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{item.dia_chi}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.user_name || '—'}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.reviewed_by || '—'}</td>
                                    <td className="px-4 py-3 text-sm text-gray-500">{item.approved_at ? formatRelativeDate(item.approved_at) : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <div className="p-8 text-center text-gray-500">Chưa có submission nào được duyệt</div>
                    )}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <p className="text-sm text-gray-500">Trang {page} / {totalPages}</p>
                            <div className="flex gap-2">
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Trước</button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Sau</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
