import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'FoodTour Admin Dashboard',
    description: 'Admin dashboard for managing crowdsourced food suggestions',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="vi">
            <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
                {children}
            </body>
        </html>
    );
}
