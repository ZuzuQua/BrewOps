import type { Metadata } from 'next';
import './globals.css';
import { BrewOpsProvider } from '@/context/BrewOpsContext';
import { ToastContainer } from '@/components/layout/ToastContainer';

export const metadata: Metadata = {
  title: 'BrewOps | Canlı Sipariş ve Stok Takip Paneli',
  description:
    'Kafe ve restoranlar için QR Menü arka mutfak, canlı sipariş akışı, masa adisyon ve gerçek zamanlı stok yönetim paneli.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
        <BrewOpsProvider>
          {children}
          <ToastContainer />
        </BrewOpsProvider>
      </body>
    </html>
  );
}
