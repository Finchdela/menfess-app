import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Menfess & Confess Board — Anonim',
  description:
    'Kirim pesan rahasia, mention seseorang, atau curhat secara anonim.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
