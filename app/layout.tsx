import type { Metadata } from 'next';
import { Syne, Outfit, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/components/providers/AuthProvider';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
  weight: ['700', '800'],
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500', '700'],
});

export const metadata: Metadata = {
  title: 'StrideX — Track, Share, Compete',
  description:
    'StrideX is the ultimate fitness tracking platform for runners, cyclists, and hikers. Record GPS routes, analyze performance, compete on segments, and connect with your community.',
  keywords: ['fitness', 'running', 'cycling', 'GPS', 'tracking', 'segments', 'leaderboard'],
  authors: [{ name: 'StrideX' }],
  openGraph: {
    title: 'StrideX — Track, Share, Compete',
    description: 'Record. Analyze. Compete. The ultimate fitness tracking platform.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body
        className={`${syne.variable} ${outfit.variable} ${jetbrains.variable} antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
