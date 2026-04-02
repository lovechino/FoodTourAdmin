import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

async function verifyAdmin() {
    const cookieStore = await cookies();
    const adminKey = cookieStore.get('admin_auth')?.value;

    if (!adminKey) return false;

    try {
        const res = await fetch(
            `${process.env.API_BASE_URL || 'https://cloudflare-backend.yunguni777.workers.dev'}/api/v1/admin/suggestions?status=pending&page=1&limit=1`,
            {
                headers: { 'x-admin-secret': adminKey },
                cache: 'no-store',
            }
        );
        return res.ok;
    } catch {
        return false;
    }
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const isValid = await verifyAdmin();

    if (!isValid) {
        redirect('/login');
    }

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 p-6 overflow-auto">{children}</main>
        </div>
    );
}
