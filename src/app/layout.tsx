import type {Metadata} from 'next';
import './globals.css';
import {Toaster} from '@/components/ui/toaster';
import {cn} from '@/lib/utils';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Consultant',
  description:
    'Your personal AI-powered relationship and business consultant.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          'font-sans antialiased min-h-screen flex flex-col bg-background',
          inter.className,
        )}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
