import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.API_BASE_URL || 'https://cloudflare-backend.yunguni777.workers.dev';

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    const secret = request.headers.get('x-admin-secret');
    const searchParams = request.nextUrl.searchParams.toString();
    const url = `${API_BASE_URL}/api/v1/admin/${path.join('/')}${searchParams ? `?${searchParams}` : ''}`;

    const res = await fetch(url, {
        headers: {
            'x-admin-secret': secret || process.env.ADMIN_SECRET_KEY || '',
            'Content-Type': 'application/json',
        },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    const secret = request.headers.get('x-admin-secret');
    const body = await request.json();
    const url = `${API_BASE_URL}/api/v1/admin/${path.join('/')}`;

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'x-admin-secret': secret || process.env.ADMIN_SECRET_KEY || '',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    const secret = request.headers.get('x-admin-secret');
    const body = await request.json().catch(() => ({}));
    const url = `${API_BASE_URL}/api/v1/admin/${path.join('/')}`;

    const res = await fetch(url, {
        method: 'DELETE',
        headers: {
            'x-admin-secret': secret || process.env.ADMIN_SECRET_KEY || '',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
}
