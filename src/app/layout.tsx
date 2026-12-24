import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Luvantaz Solutions · Trainee Portal',
  description: 'Trainee management, leads, placements, and HR email campaigns.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
