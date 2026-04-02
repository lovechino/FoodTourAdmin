'use client';

import { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';

interface MissingItem {
    query_text: string;
    count: number;
    district: string | null;
}

export default function MissingPage() {
    const [items, setItems] = useState<MissingItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(7);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const res = await fetch(`/api/admin/stats/missing?days=${days}`);
                const data = await res.json();
                setItems(data.data || []);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [days]);

    const maxCount = Math.max(...items.map(i => i.count), 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Thiếu dữ liệu</h2>
                    <p className="text-gray-500 mt-1">Các query phổ biến không trả về kết quả</p>
                </div>
                <select
                    value={days}
                    onChange={e => setDays(Number(e.target.value))}
                    className="border border-gray-300 rounded-lg px-3 py-2"
                >
                    <option value={7}>7 ngày</option>
                    <option value={14}>14 ngày</option>
                    <option value={30}>30 ngày</option>
                </select>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    {items.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">Không có query nào thiếu dữ liệu</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {items.map((item, idx) => (
                                <div key={idx} className="px-6 py-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <Search className="w-4 h-4 text-gray-400" />
                                            <span className="font-medium">{item.query_text}</span>
                                        </div>
                                        <span className="text-sm font-semibold text-orange-600">{item.count} lần</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="bg-orange-500 h-2 rounded-full transition-all"
                                            style={{ width: `${(item.count / maxCount) * 100}%` }}
                                        />
                                    </div>
                                    {item.district && (
                                        <p className="text-sm text-gray-500 mt-1">Khu vực: {item.district}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
