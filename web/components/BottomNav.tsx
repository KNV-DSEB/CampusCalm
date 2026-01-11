'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    { href: '/dashboard', icon: '🏠', label: 'Home' },
    { href: '/chat', icon: '💬', label: 'Chat' },
    { href: '/mood', icon: '📊', label: 'Mood' },
    { href: '/content', icon: '🧘', label: 'Relax' },
    { href: '/profile', icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="bottom-nav">
            {navItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${pathname.startsWith(item.href) ? 'active' : ''}`}
                >
                    <span className="icon">{item.icon}</span>
                    <span>{item.label}</span>
                </Link>
            ))}
        </nav>
    );
}
