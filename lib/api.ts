const API_BASE_URL = process.env.API_BASE_URL || 'https://cloudflare-backend.yunguni777.workers.dev';
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || '';

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${path}`;

    const res = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'x-admin-secret': ADMIN_SECRET_KEY,
            ...options.headers,
        },
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error((err as any).error || `Request failed (${res.status})`);
    }

    return res.json();
}

export const api = {
    getSuggestions: (status = 'pending', city?: string, page = 1, limit = 20) => {
        const params = new URLSearchParams({ status, page: String(page), limit: String(limit) });
        if (city) params.set('city', city);
        return adminFetch(`/api/v1/admin/suggestions?${params}`);
    },

    approveSuggestions: (ids: string[]) => {
        return adminFetch('/api/v1/admin/suggestions/approve', {
            method: 'POST',
            body: JSON.stringify({ suggestion_ids: ids }),
        });
    },

    rejectSuggestion: (id: string, reason?: string, note?: string) => {
        return adminFetch(`/api/v1/admin/suggestions/${id}`, {
            method: 'DELETE',
            body: JSON.stringify({ reason, note }),
        });
    },

    getMissingData: (days = 7) => {
        return adminFetch(`/api/v1/admin/stats/missing?days=${days}`);
    },
};
