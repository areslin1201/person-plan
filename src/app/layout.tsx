import type { Metadata } from 'next';
import './globals.css';

import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'AI Task Manager',
  description: 'AI-assisted task management tool',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body className="layout-body">
        <Header />
        {children}
      </body>
    </html>
  );
}
