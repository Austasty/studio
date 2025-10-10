'use client';

import { Home, PlusSquare, MessageSquare, Bell, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Icons } from './icons';

const navItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/post', icon: PlusSquare, label: 'Post' },
  { href: '/chat', icon: MessageSquare, label: 'Chat' },
  { href: '/notifications', icon: Bell, label: 'Notifications' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 bg-card border-b z-50 shadow-sm">
      <div className="container mx-auto max-w-2xl px-2">
        <div className="flex items-center justify-between h-14">
            <Link href="/home" className='flex items-center gap-2'>
                <Icons.logo className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold text-primary">TrustMart</h1>
            </Link>
            <nav className="flex items-center h-full">
            {navItems.map((item) => (
                <Link
                key={item.href}
                href={item.href}
                className={cn(
                    'flex items-center justify-center h-full px-4 text-sm font-medium',
                    pathname === item.href
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-primary'
                )}
                >
                <item.icon className="h-6 w-6" />
                </Link>
            ))}
            </nav>
        </div>
      </div>
    </header>
  );
}
