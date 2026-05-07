'use client';

import { API_URL } from '@/lib/config';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, CreditCard, LayoutDashboard, LogOut } from 'lucide-react';

export function Sidebar() {
  const router = useRouter();
  return (
    <div className="h-screen w-64 bg-gray-900 text-white flex flex-col">
      <div className="p-6 text-2xl font-bold border-b border-gray-800">
        Admin Panel
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <Link href="/" className="flex items-center gap-3 p-3 rounded hover:bg-gray-800 transition">
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link href="/users" className="flex items-center gap-3 p-3 rounded hover:bg-gray-800 transition">
          <Users size={20} />
          Users
        </Link>
        <Link href="/customers" className="flex items-center gap-3 p-3 rounded hover:bg-gray-800 transition">
          <CreditCard size={20} />
          Customers
        </Link>
        <Link href="/transactions" className="flex items-center gap-3 p-3 rounded hover:bg-gray-800 transition">
          <CreditCard size={20} />
          Transactions
        </Link>
      </nav>
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={async () => {
            await fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' });
            router.push('/login');
          }}
          className="flex items-center gap-3 p-3 w-full rounded hover:bg-red-900/50 text-red-400 transition"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
}
