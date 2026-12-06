import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Proofr — Cold Outreach for Indian Startups',
  description: 'Find the right startup founders, craft personalised cold emails, and track your outreach.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface antialiased">{children}</body>
    </html>
  );
}
