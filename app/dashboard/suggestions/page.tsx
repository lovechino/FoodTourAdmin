'use client';

import { useEffect, useState, useCallback } from 'react';
import { Check, X, Eye, Loader2 } from 'lucide-react';
import { formatRelativeDate } from '@/lib/utils';
import type { FoodSuggestion } from '@/types';

export default function SuggestionsPage() {
    const [suggestions, setSuggestions] = useState<FoodSuggestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [actionLoading, setActionLoading] = useState(false);
    const [detailItem, setDetailItem] = useState<FoodSuggestion | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectTarget, setRejectTarget] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/suggestions?status=pending&page=${page}&limit=20`);
            const data = await res.json();
            setSuggestions(data.data || []);
            setTotalPages(data.pagination?.total_pages || 1);
        } catch (e) {
            console.error('Failed to load suggestions:', e);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => { loadData(); }, [loadData]);

    const toggleSelect = (id: string) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleSelectAll = () => {
        if (selected.size === suggestions.length) {
            setSelected(new Set());
        } else {
            setSelected(new Set(suggestions.map(s => s.id)));
        }
    };

    const handleBulkApprove = async () => {
        if (selected.size === 0) return;
        setActionLoading(true);
        try {
            const res = await fetch('/api/admin/suggestions/approve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ suggestion_ids: Array.from(selected) }),
            });
            if (res.ok) {
                setSelected(new Set());
                loadData();
            }
        } catch (e) {
            console.error('Bulk approve failed:', e);
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!rejectTarget) return;
        setActionLoading(true);
        try {
            const res = await fetch(`/api/admin/suggestions/${rejectTarget}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: rejectReason || 'Không đạt yêu cầu' }),
            });
            if (res.ok) {
                setShowRejectModal(false);
                setRejectTarget(null);
                setRejectReason('');
                loadData();
            }
        } catch (e) {
            console.error('Reject failed:', e);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Chờ duyệt</h2>
                    <p className="text-gray-500 mt-1">{suggestions.length} items trên trang này</p>
                </div>
                {selected.size > 0 && (
                    <div className="flex gap-2">
                        <button
                            onClick={handleBulkApprove}
                            disabled={actionLoading}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                            <Check className="w-4 h-4" />
                            Duyệt {selected.size} items
                        </button>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selected.size === suggestions.length && suggestions.length > 0}
                                        onChange={toggleSelectAll}
                                        className="rounded border-gray-300"
                                    />
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Quán</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Món</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Địa chỉ</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Thành phố</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">User</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Ngày</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {suggestions.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <input
                                            type="checkbox"
                                            checked={selected.has(item.id)}
                                            onChange={() => toggleSelect(item.id)}
                                            className="rounded border-gray-300"
                                        />
                                    </td>
                                    <td className="px-4 py-3 font-medium">{item.ten_quan}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.ten_mon || '—'}</td>
                                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{item.dia_chi}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.thanh_pho}</td>
                                    <td className="px-4 py-3 text-gray-600">{item.user_name || item.source_user_id.slice(0, 8)}</td>
                                    <td className="px-4 py-3 text-sm text-gray-500">{formatRelativeDate(item.server_received_at)}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => setDetailItem(item)}
                                                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                title="Xem chi tiết"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    setActionLoading(true);
                                                    try {
                                                        await fetch('/api/admin/suggestions/approve', {
                                                            method: 'POST',
                                                            headers: { 'Content-Type': 'application/json' },
                                                            body: JSON.stringify({ suggestion_ids: [item.id] }),
                                                        });
                                                        loadData();
                                                    } catch (e) {
                                                        console.error(e);
                                                    } finally {
                                                        setActionLoading(false);
                                                    }
                                                }}
                                                disabled={actionLoading}
                                                className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded"
                                                title="Duyệt"
                                            >
                                                <Check className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => { setRejectTarget(item.id); setShowRejectModal(true); }}
                                                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                                                title="Từ chối"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {suggestions.length === 0 && (
                    <div className="p-8 text-center text-gray-500">Không có submission nào chờ duyệt 🎉</div>
                )}

                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                        <p className="text-sm text-gray-500">Trang {page} / {totalPages}</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                            >
                                Trước
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                            >
                                Sau
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {detailItem && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailItem(null)}>
                    <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-xl font-bold">{detailItem.ten_quan}</h3>
                            {detailItem.ten_mon && <p className="text-gray-500 mt-1">{detailItem.ten_mon}</p>}
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Địa chỉ</p>
                                <p>{detailItem.dia_chi}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Thành phố</p>
                                    <p>{detailItem.thanh_pho}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">User</p>
                                    <p>{detailItem.user_name || detailItem.source_user_id}</p>
                                </div>
                            </div>
                            {detailItem.latitude && detailItem.longitude && (
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Tọa độ</p>
                                    <p>{detailItem.latitude}, {detailItem.longitude}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-gray-500">Ngày gửi</p>
                                <p>{new Date(detailItem.server_received_at).toLocaleString('vi-VN')}</p>
                            </div>
                            {detailItem.raw_ai_data && (
                                <div>
                                    <p className="text-sm font-medium text-gray-500 mb-2">Raw AI Data</p>
                                    <pre className="bg-gray-50 p-3 rounded-lg text-xs overflow-auto max-h-40">
                                        {JSON.stringify(JSON.parse(detailItem.raw_ai_data), null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                        <div className="p-6 border-t border-gray-200 flex gap-2 justify-end">
                            <button
                                onClick={() => { setRejectTarget(detailItem.id); setDetailItem(null); setShowRejectModal(true); }}
                                className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                            >
                                Từ chối
                            </button>
                            <button
                                onClick={async () => {
                                    await fetch('/api/admin/suggestions/approve', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ suggestion_ids: [detailItem.id] }),
                                    });
                                    setDetailItem(null);
                                    loadData();
                                }}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                Duyệt
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => { setShowRejectModal(false); setRejectTarget(null); setRejectReason(''); }}>
                    <div className="bg-white rounded-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
                        <div className="p-6">
                            <h3 className="text-lg font-bold mb-4">Từ chối submission</h3>
                            <textarea
                                value={rejectReason}
                                onChange={e => setRejectReason(e.target.value)}
                                placeholder="Lý do từ chối..."
                                className="w-full border border-gray-300 rounded-lg p-3 h-24 resize-none"
                            />
                        </div>
                        <div className="p-6 border-t border-gray-200 flex gap-2 justify-end">
                            <button
                                onClick={() => { setShowRejectModal(false); setRejectTarget(null); setRejectReason(''); }}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={actionLoading}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                            >
                                Xác nhận từ chối
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
