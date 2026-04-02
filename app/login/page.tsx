'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';

export default function LoginPage() {
    const [key, setKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/admin/suggestions?status=pending&page=1&limit=1', {
                headers: { 'x-admin-secret': key },
            });

            if (res.ok) {
                document.cookie = `admin_auth=${key}; path=/; max-age=86400; SameSite=Strict`;
                router.push('/dashboard');
            } else {
                setError('Admin key không đúng. Vui lòng thử lại.');
            }
        } catch {
            setError('Không thể kết nối đến server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 p-4">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                            <Lock className="w-8 h-8 text-orange-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">FoodTour Admin</h1>
                        <p className="text-gray-500 mt-1">Nhập Admin Secret Key để tiếp tục</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <input
                                type="password"
                                value={key}
                                onChange={(e) => setKey(e.target.value)}
                                placeholder="ADMIN_SECRET_KEY"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                                autoFocus
                            />
                        </div>

                        {error && (
                            <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-lg">{error}</p>
                        )}

                        <button
                            type="submit"
                            disabled={loading || !key.trim()}
                            className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition-colors"
                        >
                            {loading ? 'Đang xác thực...' : 'Đăng nhập'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
